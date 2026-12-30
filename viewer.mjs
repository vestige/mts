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
  let skyMode = false, updateSky
  function switchView(sky) {
    skyMode = sky
    el('sky').hidden = !sky
    el('earthPane').hidden = sky
    el('globe').setAttribute('aria-current',!sky)
    el('dome').setAttribute('aria-current',sky)
    el('focus').textContent = sky?'通過の先頭へ':'ISSを中央に'
    if(sky) updateSky ??= createSky(el('sky'),at,passes(at,start,endTime,0))
    else { viewer.resize(); center() }
    render()
  }
  const endTime = start+86400000
  el('globe').onclick = ()=>switchView(false)
  el('dome').onclick = ()=>switchView(true)
  el('fine').oninput = e=>select(Number(e.target.value)*1000)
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
    if(skyMode) {
      const crossing = updateSky(time,p,mask,windows)
      if(crossing) {
        const fine = el('fine')
        fine.min = Math.max(start/1000, Math.floor(crossing.aos/1000)-60)
        fine.max = Math.min(endTime/1000, Math.ceil(crossing.los/1000)+60)
        fine.value = time/1000
      }
    }
    if(!skyMode) {
      iss.position = cart(p)
      link.show = visible
      link.polyline.positions = [ground,cart(p)]
      if(bucket!==Math.floor(time/30000)) {
        bucket = Math.floor(time/30000)
        drawPath()
      }
    }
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
    el('play').textContent = '▶ 再生 ×30'
  }
  function select(t) {
    pause()
    time = Math.max(start,Math.min(start+86400000,t))
    if(!skyMode) center()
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
      btn.onclick = ()=>select((aos+los)/2)
      el('list').append(btn)
    })
    if(first && windows.length) el('list').firstChild.click()
    else select(time)
  }
  el('mask').onchange = ()=>calculate(false)
  el('range').oninput = e=>select(start+Number(e.target.value)*1000)
  el('focus').onclick = ()=>skyMode?select(Number(el('fine').min)*1000):center()
  el('play').onclick = ()=>{
    if(playing) return pause()
    if(time>=start+86400000) select(start)
    playing = true
    el('play').textContent = 'Ⅱ 停止'
  }
  let last = performance.now()
  setInterval(()=>{
    const now = performance.now()
    if(playing) {
      time = Math.min(start+86400000,time+(now-last)*30)
      render()
      if(time>=start+86400000) pause()
    }
    last = now
  },100)
  calculate(true)
  if(location.hash==='#sky') {
    if(windows[1]) el('list').children[1].click()
    switchView(true)
  }
}
init().catch(error=>{
  el('utc').textContent = '表示できません'
  el('note').textContent = 'ネット接続とWebGLの設定を確認し、再読み込みしてください。'
  console.error(error)
})
