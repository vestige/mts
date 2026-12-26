export const snapshot = {
  fetched: '2026-12-26T09:31:18Z',
  line1: '1 25544U 98067A   26359.70258256  .00006352  00000+0  11918-3 0  9998',
  line2: '2 25544  51.6324  72.1812 0006646 167.1757 192.9402 15.49996160601442'
}

export const station = { latitude: 35.68 * Math.PI / 180, longitude: 139.76 * Math.PI / 180, height: 0 }

export function model(s, data) {
  for (const [i, line] of [data.line1, data.line2].entries()) {
    const sum = [...line.slice(0, 68)].reduce((n, c) => n + (c === '-' ? 1 : Number(c) || 0), 0)
    if (!line.startsWith((i+1)+' 25544') || line.length !== 69 || String(sum%10) !== line[68]) throw Error('Invalid ISS TLE')
  }
  const record = s.twoline2satrec(data.line1, data.line2)
  const epoch = Math.round((record.jdsatepoch - 2440587.5)*86400000)
  function at(ms) {
    const date = new Date(ms)
    const position = s.propagate(record, date)?.position
    if (!Number.isFinite(position?.x)) throw Error('SGP4')
    const gst = s.gstime(date)
    const xyz = s.eciToEcf(position, gst)
    const look = s.ecfToLookAngles(station, xyz)
    const geo = s.eciToGeodetic(position, gst)
    return {xyz, az: s.radiansToDegrees(look.azimuth), el: s.radiansToDegrees(look.elevation),
      lat: s.degreesLat(geo.latitude), lon: s.degreesLong(geo.longitude), km: geo.height}
  }
  at(epoch)
  return {at, epoch}
}

// Search beyond the window so passes crossing its edges retain their true endpoints.
export function passes(at, start, end, mask, step = 10000) {
  const visible = t => at(t).el >= mask
  const result = []
  let aos, previous = false
  for (let t = start-1800000; t <= end+1800000; t += step) {
    const now = visible(t)
    if (now === previous) continue
    let lo = t-step, hi = t
    while (hi-lo > 1) {
      const mid = Math.floor((lo+hi)/2)
      if (visible(mid) === now) hi = mid
      else lo = mid
    }
    if (now) aos = hi
    else if (hi > start && aos < end) result.push({aos, los: hi})
    previous = now
  }
  return result
}
