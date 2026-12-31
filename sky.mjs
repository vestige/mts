const rad = Math.PI/180
const degree = x => x.toFixed(1)+'°'
const clock = t => new Date(Math.round(t/1000)*1000).toISOString().slice(11,19)
const duration = ms => {
  const seconds = Math.round(ms/1000)
  return Math.floor(seconds/60)+'分'+String(seconds%60).padStart(2,'0')+'秒'
}

// Compass convention: north up, east right. Radius is zenith distance.
export function project({az,el}) {
  const r = 210*(1-el/90)
  return [280+r*Math.sin(az*rad),270-r*Math.cos(az*rad)]
}

export function azimuthSpan(points) {
  let angle = 0, min = 0, max = 0
  for(let i=1;i<points.length;i++) {
    angle += (points[i].az-points[i-1].az+540)%360-180
    min = Math.min(min,angle)
    max = Math.max(max,angle)
  }
  return max-min
}

export function describePass(at, horizon, windows) {
  const samples = []
  for(let t=horizon.aos;t<horizon.los;t+=1000) samples.push(at(t))
  samples.push(at(horizon.los))
  const peak = samples.reduce((a,b)=>a.el>b.el?a:b)
  const window = windows.find(w=>w.aos<horizon.los && w.los>horizon.aos)
  const green = []
  if(window) {
    for(let t=window.aos;t<window.los;t+=1000) green.push(at(t))
    green.push(at(window.los))
  }
  return {samples,peak,window,green,span:azimuthSpan(green)}
}

export function phase(window,time) {
  if(!window) return '最低仰角に届きません'
  if(time<window.aos) return '開始まで '+duration(window.aos-time)
  if(time>=window.los) return '通過終了'
  return '残り '+duration(window.los-time)
}

export function horizonAt(horizons,time) {
  return horizons.find(h=>time>=h.aos-60000 && time<=h.los+60000)
      || horizons.find(h=>h.aos>time) || horizons.at(-1)
}

export function createSky(root,at,horizons) {
  const get = id=>root.querySelector('#'+id)
  let current, threshold, pass
  function draw(mask) {
    const {samples,peak,window:w,green,span} = pass
    const circle = (radius,color,dash='')=>`<circle cx="280" cy="270" r="${radius}" fill="none" stroke="${color}" stroke-dasharray="${dash}"/>`
    const label = ([x,y],text,color='#97b3ce')=>`<text x="${x}" y="${y}" fill="${color}" text-anchor="middle" dominant-baseline="middle">${text}</text>`
    const path = (pts,color,width)=>`<polyline fill="none" stroke="${color}" stroke-width="${width}" points="${pts.map(project).join(' ')}"/>`
    const dot = (p,color,r)=>`<circle cx="${project(p)[0]}" cy="${project(p)[1]}" r="${r}" fill="${color}" stroke="#071221" stroke-width="2"/>`
    let svg = circle(210,'#7194b5')+circle(140,'#32506c')+circle(70,'#32506c')
    for(let az=0;az<360;az+=45) {
      const [x,y] = project({az,el:0})
      svg += `<path d="M280 270 L${x} ${y}" stroke="#284660"/>`
      svg += label(project({az,el:-11}),['北','北東','東','南東','南','南西','西','北西'][az/45])
    }
    svg += label([280,270],'天頂')+label([302,340],'60°')+label([302,410],'30°')
    svg += circle(210*(1-mask/90),'#ffd080','6 5')+path(samples,'#75bce7',3)
    if(w) svg += path(green,'#55e4bc',6)
    const k = Math.floor(samples.length*0.35)
    const [x,y] = project(samples[k]), [u,v] = project(samples[k+1])
    svg += `<path d="M10 0 L-8 -7 L-8 7 Z" fill="white" transform="translate(${x} ${y}) rotate(${Math.atan2(v-y,u-x)/rad})"/>`
    if(w) svg += dot(green[0],'#55e4bc',8)+dot(green.at(-1),'#ff998d',8)
    get('chart').innerHTML = svg+'<g id="sat"><circle r="14" fill="#ffffff33"/><circle r="7" fill="white" stroke="#09182a" stroke-width="2"/></g>'
    get('summary').innerHTML = [['見通し時間',w?duration(w.los-w.aos):'0秒'],['方位の幅',w?degree(span):'—'],['最大仰角',peak.el.toFixed(2)+'°']].map(([name,value])=>`<div>${name}<b>${value}</b></div>`).join('')
    get('ends').textContent = w ? new Date(w.aos).toISOString().slice(5,10)+' AOS '+clock(w.aos)+'　'+degree(green[0].az)+' → LOS '+clock(w.los)+'　'+degree(green.at(-1).az) : 'この通過に見通し区間はありません'
    get('threshold').textContent = '最低仰角 '+mask+'°'
  }
  return (time,p,mask,windows)=>{
    // Keep the same horizon crossing when the elevation filter excludes it.
    const next = horizonAt(horizons,time)
    if(!next) {
      get('crossing').textContent = '地平線を超える通過がありません'
      get('fine').disabled = true
      return
    }
    if(current!==next || mask!==threshold) {
      current = next
      threshold = mask
      pass = describePass(at,current,windows)
      draw(mask)
    }
    const [x,y] = project(p)
    get('sat').setAttribute('transform',p.el>=0?`translate(${x} ${y})`:'scale(0)')
    get('remaining').textContent = phase(pass.window,time)
    get('crossing').textContent = new Date(time).toISOString().slice(5,19).replace('T',' ')+' UTC'
    return next
  }
}
