import {bindVoice, respond} from './voice.mjs'
import {createSky} from './sky.mjs'
import {model, snapshot, passes, station} from './orbit.mjs'
const el = id => document.getElementById(id)
const stamp = t => new Date(t).toISOString().slice(0,19).replace('T',' ')
const short = t => stamp(Math.round(t/1000)*1000).slice(8)
const C = window.Cesium

async function init() {
  let data = snapshot, orbit = model(satellite,data)
  const notes = []
  try {
    const res = await fetch('iss.json',{cache:'no-cache',signal:AbortSignal.timeout(5000)})
    const candidate = await res.json()
    const next = model(satellite,candidate)
    if (!Number.isFinite(Date.parse(candidate.fetched)) || Math.abs(Date.parse(candidate.fetched)-next.epoch)>7*86400000) throw Error()
    data = candidate
    orbit = next
  } catch {
    notes.push('TLEを読み込めないため保存済みデータを再生します。')
  }
  const {at,epoch} = orbit
  const start = Date.parse(data.fetched)
  if (Date.now()-epoch>7*86400000) notes.push('古いTLEです。取得当時の軌道を再生します。')
  el('note').textContent = notes.join(' ')
  el('source').textContent = '取得 '+stamp(start)+' UTC / TLE epoch '+stamp(epoch)+' UTC'
  const imagery = await C.TileMapServiceImageryProvider.fromUrl(C.buildModuleUrl('Assets/Textures/NaturalEarthII'))
  const viewer = new C.Viewer('earth',{
    baseLayer:new C.ImageryLayer(imagery),baseLayerPicker:false,geocoder:false,homeButton:false,
    navigationHelpButton:false,sceneModePicker:false,animation:false,timeline:false,
    fullscreenButton:false,infoBox:false,selectionIndicator:false,requestRenderMode:true,
    maximumRenderTimeChange:Infinity
  })
  const add = options => viewer.entities.add(options)
  const mint = C.Color.fromCssColorString('#55e4bc')
  const ground = C.Cartesian3.fromRadians(station.longitude,station.latitude)
  const point = color => ({pixelSize:12,color,outlineColor:C.Color.BLACK,outlineWidth:2})
  add({position:ground,point:point(C.Color.GOLD)})
  const iss = add({point:point(C.Color.WHITE)})
  const line = (positions,material,width)=>add({polyline:{positions,material,width,arcType:C.ArcType.NONE}})
  const link = line([],mint,2)
  const cart = ({xyz})=>new C.Cartesian3(xyz.x*1000,xyz.y*1000,xyz.z*1000)
  let time = start, mask, windows, paths = [], bucket, playing = false
  let view = 'globe', updateSky, speed = 30
  const endTime = start+86400000
  const horizons = passes(at,start,endTime,0)
  const modes = ['globe','dome','both']
  function switchView(mode) {
    if(!modes.includes(mode)) return
    view = mode
    el('sky').hidden = mode === 'globe'
    el('earthPane').hidden = mode === 'dome'
    el('views').classList.toggle('dual',mode === 'both')
    for(const id of modes) el(id).setAttribute('aria-current',mode === id)
    el('focus').textContent = mode === 'dome'?'通過の先頭へ':'ISSを中央に'
    if(mode !== 'globe') updateSky ??= createSky(el('sky'),at,horizons)
    if(mode !== 'dome') { viewer.resize(); center() }
    render()
  }
  function center() {
    const p = at(time)
    viewer.camera.setView({destination:C.Cartesian3.fromDegrees(p.lon,p.lat,16500000)})
  }
  function drawPath() {
    paths.forEach(p=>viewer.entities.remove(p))
    paths = []
    const left = time-2760000, right = time+2760000
    function segment(a,b,visible) {
      if (a>=b) return
      const points = []
      for(let t=a;t<b;t+=15000) points.push(cart(at(t)))
      points.push(cart(at(b)))
      paths.push(line(points,visible?mint:C.Color.SKYBLUE,visible?6:2))
    }
    let cursor = left
    for(const {aos,los} of passes(at,left,right,mask)) {
      if(los<=left || aos>=right) continue
      segment(cursor,aos,false)
      segment(Math.max(left,aos),Math.min(right,los),true)
      cursor = los
    }
    segment(cursor,right,false)
  }
  function render() {
    const p = at(time), visible = p.el>=mask
    if(view !== 'globe') {
      const crossing = updateSky(time,p,mask,windows)
      if(crossing) {
        const fine = el('fine')
        fine.min = Math.max(start/1000, Math.floor(crossing.aos/1000)-60)
        fine.max = Math.min(endTime/1000, Math.ceil(crossing.los/1000)+60)
        fine.value = time/1000
      }
    }
    if(view !== 'dome') {
      iss.position = cart(p)
      link.show = visible
      link.polyline.positions = [ground,cart(p)]
      if(bucket!==Math.floor(time/30000)) {
        bucket = Math.floor(time/30000)
        drawPath()
      }
    }
    el('next').disabled = !windows.some(w=>w.aos>time)
    el('range').value = (time-start)/1000
    el('utc').textContent = stamp(time)
    el('jst').textContent = stamp(time+32400000)+' JST'
    el('state').textContent = visible?'見通しあり':'見通し圏外'
    el('position').textContent = '緯度 '+p.lat.toFixed(2)+'°　経度 '+p.lon.toFixed(2)+'°'
    el('angles').textContent = '方位角 '+p.az.toFixed(1)+'°　仰角 '+p.el.toFixed(1)+'°'
    windows.forEach(({aos,los},i)=>el('list').children[i].setAttribute('aria-current',time>=aos && time<los))
    viewer.scene.requestRender()
  }
  function pause() {
    playing = false
    el('play').textContent = '▶ 再生'
  }
  function select(t) {
    pause()
    time = Math.max(start,Math.min(start+86400000,t))
    if(view !== 'dome') center()
    render()
  }
  function calculate(first) {
    mask = parseInt(el('mask').value)
    windows = passes(at,start,start+86400000,mask)
    bucket = null
    el('list').replaceChildren()
    if(!windows.length) el('list').textContent = '該当するパスはありません'
    windows.forEach(({aos,los})=>{
      const btn = document.createElement('button')
      const duration = Math.round((los-aos)/1000)
      btn.textContent = short(aos)+' → '+short(los)+' / '+Math.floor(duration/60)+'分'+duration%60+'秒'
      btn.onclick = ()=>command('seek',(aos+los)/2)
      el('list').append(btn)
    })
    if(first && windows.length) el('list').firstChild.click()
    else select(time)
  }
  let last = performance.now()
  function tick() {
    const now = performance.now()
    if(playing) {
      time = Math.min(endTime,time+(now-last)*speed)
      render()
      if(time>=endTime) pause()
    }
    last = now
  }

  // Both screen controls and voice commands use this single clock.
  function command(action,value) {
    switch(action) {
      case 'view': return switchView(value)
      case 'seek': if(Number.isFinite(value)) select(value); return
      case 'next': {
        const next = windows.find(w=>w.aos>time)
        if(next) select((next.aos+next.los)/2)
        return
      }
      case 'mask':
        if(![5,10,20,30,60].includes(value)) return
        el('mask').value = value+'°'
        return calculate(false)
      case 'speed':
        if(![1,10,30,60].includes(value)) return
        tick()
        speed = value
        el('speed').value = speed
        return
      case 'pause': tick(); return pause()
      case 'play':
        if(playing) return
        if(time>=endTime) select(start)
        last = performance.now()
        playing = true
        el('play').textContent = 'Ⅱ 停止'
    }
  }
  for(const id of modes) el(id).onclick = ()=>command('view',id)
  el('mask').onchange = e=>command('mask',parseInt(e.target.value))
  el('speed').onchange = e=>command('speed',Number(e.target.value))
  el('fine').oninput = e=>command('seek',Number(e.target.value)*1000)
  el('range').oninput = e=>command('seek',start+Number(e.target.value)*1000)
  el('focus').onclick = ()=>view === 'dome'?command('seek',Number(el('fine').min)*1000):center()
  el('play').onclick = ()=>command(playing?'pause':'play')
  el('next').onclick = ()=>command('next')
  setInterval(tick,100)
  calculate(true)
  bindVoice(text=>respond(text,{time,at,horizons,windows,command}))
  if(['#sky','#both'].includes(location.hash)) {
    if(windows[1]) el('list').children[1].click()
    command('view',location.hash==='#both'?'both':'dome')
  }
}
init().catch(error=>{
  el('utc').textContent = '表示できません'
  el('note').textContent = 'ネット接続とWebGLの設定を確認し、再読み込みしてください。'
  console.error(error)
})
