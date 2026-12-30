import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {model, snapshot, passes} from './orbit.mjs'
const s = createRequire(import.meta.url)('satellite.js')
assert.throws(()=>model(s,{...snapshot,line2:snapshot.line2.slice(0,-1)+'0'}))
const {at,epoch} = model(s,snapshot)
console.log(new Date(epoch))
const start = Date.parse(snapshot.fetched)
for (const [t,lat,lon,km] of [[start,-51.378102,110.810105,435.600],[start+60000,-50.706003,116.594282,435.626]]) {
  const p = at(t)
  console.log(p.lat,p.lon,p.km)
  assert(Math.abs(p.lat-lat)<0.01 && Math.abs(p.lon-lon)<0.01 && Math.abs(p.km-km)<1)
}
const day = (mask,step)=>passes(at,start,start+86400000,mask,step)
const list = day(10), fine = day(10,1000)
assert(list.length && list.length === fine.length)
for (const [i,{aos,los}] of list.entries()) {
  console.log(new Date(aos),new Date(los))
  assert(at(aos-1000).el<10 && at((aos+los)/2).el>10 && at(los+1000).el<10)
  for (const key of ['aos','los']) {
    assert(Math.abs(at(list[i][key]).el-10)<0.001)
    assert(Math.abs(list[i][key]-fine[i][key])<=1)
  }
}
const high = day(30)
assert(high.length && high.every(h=>list.some(p=>p.aos<h.aos && p.los>h.los)))

import {project, azimuthSpan, describePass, phase} from './sky.mjs'
assert.deepEqual(project({az:0,el:0}),[280,60])
assert.deepEqual(project({az:90,el:0}),[490,270])
assert.equal(azimuthSpan([{az:5},{az:359},{az:350}]),15)
const horizon = day(0).find(h=>h.aos<=list[1].aos && h.los>=list[1].los)
const sky = describePass(at,horizon,list)
assert.equal(sky.window.los-sky.window.aos,303819)
assert.equal(sky.span.toFixed(1),'97.9')
assert.equal(sky.peak.el.toFixed(2),'19.44')
assert.equal(phase(sky.window,sky.window.aos-1000),'開始まで 0分01秒')
assert.equal(phase(sky.window,sky.window.aos),'残り 5分04秒')
assert.equal(phase(sky.window,sky.window.los),'通過終了')
assert.equal(describePass(at,horizon,high).window,undefined)
