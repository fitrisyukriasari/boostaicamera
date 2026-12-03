// shake.js — 허브 라이브러리(.py)에서 프로그램이 쓰는 함수만 남깁니다 (RAM 이 작은 Move Hub 용).
// rm_aicam 처럼 함수가 많은 모듈은 통째로 올리면 메모리가 모자랍니다.
//
// 최상위 def / class / 'NAME = …' 한 덩어리를 하나의 조각으로 보고,
//  · import 같은 나머지 최상위 줄은 항상 남기고
//  · 메인 프로그램이 `모듈.이름` 으로 부른 조각과, 남긴 조각이 쓰는 조각만 남깁니다.
// 주석은 어차피 컴파일되지 않으므로 지웁니다.

export function shakeModule(libSrc, mainSrc, modName) {
  const chunks = [];
  let cur = null;
  for (const line of libSrc.split('\n')) {
    if (/^\s*#/.test(line)) continue;
    if (/^\s*$/.test(line)) {
      if (cur) cur.lines.push(line);
      continue;
    }
    if (/^\s/.test(line)) {
      if (cur) cur.lines.push(line);
      else chunks.push((cur = { names: [], lines: [line] }));
      continue;
    }
    const m = /^(?:async\s+def|def|class)\s+(\w+)/.exec(line);
    const a = !m && /^([A-Za-z_]\w*(?:\s*,\s*[A-Za-z_]\w*)*)\s*=(?!=)/.exec(line); // NAME = … 또는 A, B = …
    cur = { names: m ? [m[1]] : a ? a[1].split(',').map((x) => x.trim()) : [], lines: [line] };
    chunks.push(cur);
  }
  const named = chunks.filter((c) => c.names.length);
  const has = (c) => c.names.some((n) => keep.has(n));
  const keep = new Set();
  const re = new RegExp('\\b' + modName + '\\.(\\w+)', 'g');
  for (let m; (m = re.exec(mainSrc)); ) keep.add(m[1]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const c of named) {
      if (!has(c)) continue;
      const text = c.lines.join('\n');
      for (const o of named) {
        if (o === c || has(o)) continue;
        if (o.names.some((n) => new RegExp('\\b' + n + '\\b').test(text))) {
          o.names.forEach((n) => keep.add(n));
          grew = true;
        }
      }
    }
  }
  return chunks
    .filter((c) => !c.names.length || has(c))
    .map((c) => c.lines.join('\n').replace(/\s+$/, ''))
    .join('\n\n') + '\n';
}
