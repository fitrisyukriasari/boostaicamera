// applink.js — BOOST Move Hub 용 데이터 링크 (stdin 대신 Pybricks AppData)
//
// Move Hub 펌웨어에는 usys/uselect(stdin) 가 없어서, Pybricks 4.0 이상의 AppData 버퍼에
// "앱 데이터 쓰기" 명령(프로필 v1.4.0, 명령 7: [7, 오프셋 u16 LE, 데이터…])으로 값을 씁니다.
// 값 배치는 hublib/rm_link.py 의 _LAYOUT 과 같아야 합니다.
// 한 칸 = 부호 있는 16비트(리틀엔디언), 각 키 맨 앞 1칸 = 카운터 (1~32767 을 돌며 증가).

export const APP_LAYOUT = [['H', 5], ['P', 8], ['O', 16], ['T', 2], ['C', 4], ['K', 20], ['G', 8]];

const OFF = {};
let size = 0;
for (const [k, c] of APP_LAYOUT) {
  OFF[k] = [size, c];
  size += 2 * (1 + c);
}
export const APP_SIZE = size;

const counters = {};
const clamp = (v) => Math.max(-32768, Math.min(32767, Math.round(Number(v)) || 0));

/**
 * 'H:1,2,3\nP:...\n' 형식의 프레임을 [오프셋, 바이트] 쓰기 목록으로 바꿉니다.
 * 한 번에 못 보내는 큰 값은 쪼개고, 카운터는 값을 다 쓴 뒤 마지막에 씁니다.
 * @param {string} frame
 * @param {number} maxData 한 번에 쓸 수 있는 데이터 크기 (maxWrite - 3)
 */
export function encodeFrame(frame, maxData) {
  const ops = [];
  for (const line of frame.split('\n')) {
    if (line.length < 3 || line[1] !== ':') continue;
    const r = OFF[line[0]];
    if (!r) continue; // 이 허브에서 쓰지 않는 키 (M·E 등)
    const [off, count] = r;
    const vals = line.slice(2).split(',');
    const buf = new Uint8Array(2 * (1 + count));
    const dv = new DataView(buf.buffer);
    counters[line[0]] = ((counters[line[0]] || 0) % 32767) + 1;
    dv.setInt16(0, counters[line[0]], true);
    for (let i = 0; i < count; i++) dv.setInt16(2 + 2 * i, clamp(vals[i]), true);
    if (buf.length <= maxData) {
      ops.push([off, buf]);
    } else {
      for (let p = 2; p < buf.length; p += maxData) ops.push([off + p, buf.subarray(p, Math.min(buf.length, p + maxData))]);
      ops.push([off, buf.subarray(0, 2)]);
    }
  }
  return ops;
}
