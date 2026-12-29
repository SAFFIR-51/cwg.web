// 행운의 정원 카드 글자 — 휴대폰에서 cover 로 잘려도 글자가 화면 안에 들어오게(12-27 실기기).
//
// 9:19.5 휴대폰에선 1080 폭 그림의 가운데 약 880 만 보인다. 긴 인사말(「당신의 내일을 응원해요」)은
// 기본 크기(86)로 1000 가까이 되어 양옆이 잘렸다 — 정해 둔 폭을 넘으면 그만큼만 줄인다.

/** 글자 폭을 글자 크기(em) 단위로 어림 — 한글 · 가나 · 한자 1 · 빈칸 0.3 · 영문 0.62 · 그 밖 0.9, 글자 사이(em) 더함 */
export function estimateEm(text, lsEm = 0) {
  let em = 0;
  for (const ch of String(text || '')) {
    const c = ch.codePointAt(0);
    if (c >= 0xac00 && c <= 0xd7a3) em += 1;
    else if (c >= 0x3040 && c <= 0x9fff) em += 1; // 일본어 가나 · 한자(12-29 인사말 6개 언어)
    else if (ch === ' ') em += 0.3;
    else if (c < 0x80) em += 0.62;
    else em += 0.9;
    em += lsEm;
  }
  return em;
}

/** 기본 크기 px 와 글자 사이 px 로, 폭 maxW 안에 들어가는 크기와 글자 사이 */
export function fitText(text, px, ls, maxW) {
  const em = estimateEm(text, ls / px);
  const size = em > 0 ? Math.min(px, maxW / em) : px;
  return { size, ls: (ls * size) / px };
}

/** 휴대폰에서 보이는 그림 폭(1080 기준) 안쪽 — 글자 · 상자가 넘지 않게 */
export const SAFE_W = 860;
export const SAFE_BOX_W = 880;

/** 서명(12-28 받는 분 화면 보완 2) — 8.5초에 0.5초 동안 서서히 · 끝까지 남는다. 받는 화면 · 저장 그림 같은 값(1080 기준) */
export const SIGN_TEXT = 'FULIF+  ·  행운의 정원';
export const SIGN_PX = 34;
export const SIGN_BOTTOM = 100; // 서명 줄 가운데 → 그림 아래
