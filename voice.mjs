import {describePass, horizonAt, phase} from './sky.mjs'

const views = {globe:'地球', dome:'空', both:'同時表示'}

export function parseCommand(text) {
  const s = text.normalize('NFKC').toLowerCase().replace(/[\s、。!?.,]/g,'')
    .replace(/ください$/,'').replace(/(?:して|する)$/,'')
    .replace(/六十|三十|二十|十|一(?=倍)|五/g,n=>({六十:60,三十:30,二十:20,十:10,一:1,五:5})[n])
  if (/^次の(?:issの?)?パス(?:を?表示|へ|に移動)?$/.test(s)) return ['next']
  if (/^(?:どの方向|方位角|方角|今どこ|方向)(?:は|ですか|を教えて)?$/.test(s)) return ['direction']
  // 「行革」は音声認識の同音変換。設定変更には適用しない。
  if (/^最大(?:仰角|ぎょうかく|行革|角度)(?:は(?:何度(?:ですか)?)?|を教えて)?$/.test(s)) return ['peak']
  if (/^(?:あと何分(?:見える|見えますか)?|残り時間は?|あとどれくらい)$/.test(s)) return ['remaining']
  if (/^(?:停止|ストップ|一時停止|止めて)$/.test(s)) return ['pause']
  if (/^(?:再生|再開|スタート)$/.test(s)) return ['play']
  const speed = s.match(/^(1|10|30|60)倍速?(?:で?再生|に)?$/)
  if (speed) return ['play',Number(speed[1])]
  const mask = s.match(/^(?:最低)?(?:仰角|ぎょうかく)を?(5|10|20|30|60)(?:度|°)(?:に|に変更)?$/)
  if (mask) return ['mask',Number(mask[1])]
  const view = s.match(/^(空|天球|skyview|スカイビュー|地球|earthview|アースビュー|同時表示|両方)(?:の?表示|を表示)?(?:に切り替え(?:て)?|に戻(?:って)?|に|へ)?$/)
  if (view) return ['view', /^(空|天球|sky|スカイ)/.test(s)?'dome':/^(両方|同時)/.test(s)?'both':'globe']
  return null
}

export function respond(text,{time,at,horizons,windows,command}) {
  const parsed = parseCommand(text)
  if (!parsed) return '認識できませんでした。コマンド例をお試しください。'
  const [action,value] = parsed
  if (action === 'direction') {
    const {az,el} = at(time)
    const dir = ['北','北東','東','南東','南','南西','西','北西'][Math.round(az/45)%8]
    return `東京から見て${dir}、方位角${az.toFixed(1)}度、仰角${el.toFixed(1)}度です。${el<0?'地平線の下です。':''}`
  }
  if (action === 'peak' || action === 'remaining') {
    const horizon = horizonAt(horizons,time)
    if (!horizon) return 'この期間に通過はありません。'
    const pass = describePass(at,horizon,windows)
    if(action === 'peak') return `最大仰角は${pass.peak.el.toFixed(2)}度です。`
    return phase(pass.window,time)
  }
  if(action === 'next' && !windows.some(w=>w.aos>time)) return 'この期間に次のパスはありません。'
  if(action === 'play' && value) command('speed',value)
  command(action,value)
  switch(action) {
    case 'view': return views[value]+'に切り替えました。'
    case 'next': return '次のパスの中央に移動しました。'
    case 'mask': return `最低仰角を${value}度にしました。`
    case 'play': return (value?value+'倍速で':'')+'再生します。'
    case 'pause': return '停止しました。'
  }
}

export function bindVoice(run) {
  const get = id=>document.getElementById(id)
  const form = get('voice'), mic = get('mic'), field = get('request')
  const status = get('voiceStatus'), read = get('read'), stop = get('stopSpeech')
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
  const synth = window.speechSynthesis
  let active, speaking
  function silence() {
    if(speaking) {
      speaking = null
      synth.cancel()
    }
    stop.hidden = true
  }
  function execute(text) {
    silence()
    const answer = run(text)
    status.textContent = answer
    if(!read.checked) return
    const utterance = new SpeechSynthesisUtterance(answer)
    utterance.lang = 'ja-JP'
    speaking = utterance
    stop.hidden = false
    utterance.onend = utterance.onerror = e=>{
      if(speaking!==utterance) return
      speaking = null
      stop.hidden = true
      if(e.type==='error') status.textContent += '（読み上げ不可）'
    }
    synth.speak(utterance)
  }
  function reset(message) {
    active = null
    mic.textContent = 'マイクで話す'
    mic.setAttribute('aria-pressed','false')
    field.disabled = get('send').disabled = false
    status.textContent = message
  }
  function cancel() {
    if(!active) return
    const session = active
    reset('音声入力を取り消しました。')
    session.abort()
  }
  mic.onclick = ()=>{
    if(active) return cancel()
    if(speaking) {
      silence()
      status.textContent = '読み上げを止めました。もう一度押すと話せます。'
      return
    }
    try {
      const session = new Recognition()
      active = session
      session.lang = 'ja-JP'
      session.continuous = false
      session.interimResults = false
      let result
      mic.textContent = 'キャンセル'
      mic.setAttribute('aria-pressed','true')
      field.disabled = get('send').disabled = true
      status.textContent = 'マイクの準備中…'
      session.onstart = ()=>{
        if(active===session) status.textContent = '聞き取り中… ひとこと話してください。'
      }
      session.onresult = e=>{
        if(active===session && e.results[0]?.isFinal) result = e.results[0][0]
      }
      session.onerror = e=>{
        if(active!==session) return
        reset(['not-allowed','service-not-allowed'].includes(e.error)
          ?'マイクが許可されていません。文字で入力できます。'
          :'聞き取れませんでした。文字でも入力できます。')
      }
      // Wait until the microphone has stopped before speaking the reply.
      session.onend = ()=>{
        if(active!==session) return
        reset('聞き取れませんでした。')
        if(!result?.transcript) return
        field.value = result.transcript
        if(result.confidence < 0.65) {
          status.textContent = '認識結果を確認し、正しければ「実行」を押してください。'
          return
        }
        execute(field.value)
      }
      session.start()
    } catch {
      reset('音声入力を開始できません。文字で入力できます。')
    }
  }
  form.onsubmit = e=>{
    e.preventDefault()
    if(!active) execute(field.value)
  }
  stop.onclick = silence
  read.onchange = silence
  window.addEventListener('pagehide',()=>{cancel();silence()})
  if(!Recognition || !window.isSecureContext) {
    mic.disabled = true
    status.textContent = 'この環境では音声入力が使えません。文字で入力できます。'
  }
  read.disabled = !synth || !window.SpeechSynthesisUtterance
  get('controls').disabled = false
}
