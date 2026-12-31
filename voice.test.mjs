import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {model,passes,snapshot} from './orbit.mjs'
import {parseCommand,respond} from './voice.mjs'

for(const [text,expected] of [
  ['最大 行革は',['peak']],['最大　行革は何度ですか？',['peak']],
  ['最大角度は？',['peak']],['最低行革を30度にして',null],['行革は？',null],
  ['次のISSのパス',['next']],['次のパスを表示して',['next']],
  ['空の表示に切り替えて',['view','dome']],['空の表示にして',['view','dome']],
  ['地球に戻して',['view','globe']],['同時表示',['view','both']],
  ['最低仰角を三十度にして',['mask',30]],['１０倍速で再生して。',['play',10]],
  ['停止して',['pause']],['再生しないで',null],['80倍速で再生',null],
  ['最低仰角を15度にして',null],['次のパスをキャンセル',null]
]) assert.deepEqual(parseCommand(text),expected,text)

const {at}=model(createRequire(import.meta.url)('satellite.js'),snapshot)
const start=Date.parse(snapshot.fetched)
const day=mask=>passes(at,start,start+86400000,mask)
const windows=day(10)
const actions=[]
const state={time:(windows[1].aos+windows[1].los)/2,at,horizons:day(0),windows,command:(...args)=>actions.push(args)}
assert.match(respond('最大仰角は？',state),/19.44度/)
assert.equal(respond('最大 行革は',state),respond('最大仰角は？',state))
assert.match(respond('どの方向？',state),/北西、方位角329.7度/)
assert.equal(respond('あと何分見える？',state),'残り 2分32秒')
assert.equal(respond('あと何分？',{...state,windows:day(30)}),'最低仰角に届きません')
assert.match(respond('次のパス',{...state,time:windows.at(-1).los}),/ありません/)
assert.deepEqual(actions,[])
respond('10倍速で再生',state)
assert.deepEqual(actions,[['speed',10],['play',10]])
