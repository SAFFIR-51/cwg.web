// 행운의 정원 카드 완성 그림(1080×1920) — 그림 위에 「FULIF+」 · 인사말 · 보낸 사람 이름을 얹는다(12-22 디지털관 첫 버전).
//   /api/og/clover?code=AbC123xYz0
// 받는 화면의 「길게 눌러 이미지 저장」이 이 그림을 저장한다(같은 주소라 그림이 잘리지 않는다).
// 카드 안에 버튼 · 홍보 문구 · 순번은 넣지 않는다.
import { fitText, SAFE_W, SAFE_BOX_W, SIGN_TEXT, SIGN_PX, SIGN_BOTTOM } from '../../../lib/cloverText';
import fs from 'node:fs';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { apiGet, media } from '../../../lib/found';

export const config = { runtime: 'nodejs' };

let fonts;
function loadFonts() {
  if (!fonts) {
    const dir = path.join(process.cwd(), 'assets', 'og');
    fonts = [
      { name: 'Pretendard', data: fs.readFileSync(path.join(dir, 'Pretendard-Regular.otf')), weight: 400, style: 'normal' },
      { name: 'Pretendard', data: fs.readFileSync(path.join(dir, 'Pretendard-SemiBold.otf')), weight: 600, style: 'normal' },
      { name: 'Pretendard', data: fs.readFileSync(path.join(dir, 'Pretendard-Bold.otf')), weight: 700, style: 'normal' },
    ];
  }
  return fonts;
}

// 12-28 영상 카드 이름 — 받는 화면과 같은 명조(Noto Serif KR 700). 이름 글자만 Google Fonts 에서 받아 온다.
// 못 받으면(망 · 시간 초과) 고딕(Pretendard)으로 그린다.
async function serifFont(text) {
  return gfont('Noto+Serif+KR', 'Noto Serif KR', 700, text);
}

// 12-29 — 인사말이 보내는 분 언어로 들어간다. Pretendard 에 없는 일본어(가나 · 한자)는 Noto Sans JP 로 채운다
const JP = /[\u3040-\u30ff\u3400-\u9fff]/;
async function jpFont(text) {
  return JP.test(text) ? gfont('Noto+Sans+JP', 'Noto Sans JP', 600, text) : null;
}

async function gfont(family, name, weight, text) {
  try {
    const css = await fetch(
      `https://fonts.googleapis.com/css2?family=${family}:wght@${weight}&text=${encodeURIComponent(text)}`,
      { signal: AbortSignal.timeout(2500) },
    ).then((r) => (r.ok ? r.text() : ''));
    const m = /src: url\((.+?)\) format\('(?:truetype|opentype)'\)/.exec(css);
    if (!m) return null;
    const r = await fetch(m[1], { signal: AbortSignal.timeout(2500) });
    if (!r.ok) return null;
    return { name, data: await r.arrayBuffer(), weight, style: 'normal' };
  } catch {
    return null;
  }
}

// #FFE7A0 + 투명도 → rgba(…) — 빛 색(관리자 설정값 5가지)
function hexA(hex, a) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || ''));
  const n = parseInt(m ? m[1] : 'FFE7A0', 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

// 서명(12-28 받는 분 화면 보완 2) — 34px(1080 기준) 굵은 명조 · 화면 아래 가운데. 받는 화면 SIGN_* 와 같은 값
//   A(LIGHT) 흰 글씨 + 부드러운 그림자 · 아래 300px 옅은 어둠(0 → 45%) / B(DARK) 작은 유리 띠 + 갈색 #3C2E18
function signature(dark, font, W, H) {
  const cy = H - SIGN_BOTTOM;
  const text = (
    <div style={{ display: 'flex', fontFamily: font, fontWeight: 700, fontSize: SIGN_PX, letterSpacing: 2, whiteSpace: 'pre',
      color: dark ? '#3C2E18' : '#FFFFFF', textShadow: dark ? 'none' : '0 2px 8px rgba(0,0,0,.45)' }}>{SIGN_TEXT}</div>
  );
  return [
    dark ? null : <div key="shade" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 300, display: 'flex', background: 'linear-gradient(180deg, rgba(0,0,0,0), rgba(0,0,0,.45))' }} />,
    <div key="sign" style={{ position: 'absolute', left: 0, right: 0, top: cy - 40, height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {dark ? (
        <div style={{ display: 'flex', alignItems: 'center', height: 72, padding: '0 40px', borderRadius: 36, background: 'rgba(255,255,255,0.62)', border: '2px solid rgba(255,255,255,0.4)', boxShadow: '0 6px 24px rgba(0,0,0,.10)' }}>{text}</div>
      ) : text}
    </div>,
  ];
}

export default async function handler(req, res) {
  const code = String(req.query.code || '');
  if (!/^[A-Za-z0-9]{4,16}$/.test(code)) {
    res.status(404).end();
    return;
  }
  const card = await apiGet(`/api/v1/public/clover/${code}?count=false`);
  if (!card) {
    res.status(404).end();
    return;
  }
  // 카카오톡 미리보기(?v=kakao, 12-25) — 세로가 긴 9:16 그림은 카톡이 위아래를 자를 수 있다
  // (인사말 · 이름이 잘린다). 4:5(1080×1350) 바탕 가운데에 카드 전체를 줄여 넣는다.
  const kakao = req.query.v === 'kakao';
  // 「카드 저장하기」(12-28 받는 분 화면 보완 4) — 1080×1920 JPG 한 장 · 인사말 · 이름 · 서명 「FULIF+ · 행운의 정원」
  const save = req.query.v === 'save';
  const OW = 1080;
  const OH = kakao ? 1350 : 1920;
  const k = kakao ? OH / 1920 : 1; // 카드 줄임 비율
  const W = Math.round(1080 * k);
  const H = OH;
  const z = (n) => Math.round(n * k);
  // 2/1 정식 — 부품 조합 카드(배경 → 빛 → 클로버 → 장식). 부품에는 로고가 없어 맨 위에 「FULIF+」를 얹는다.
  const p = card.parts;
  const full = { position: 'absolute', left: 0, top: 0, objectFit: 'cover' };
  const layers = p
    ? [
        <img key="bg" src={media(p.bg)} width={W} height={H} style={full} />,
        <div key="glow" style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, display: 'flex', background: `radial-gradient(circle at 50% 56%, ${hexA(p.light || '#FFE7A0', 0.38)}, ${hexA(p.light || '#FFE7A0', 0)} 46%)` }} />,
        p.clover ? <img key="clover" src={media(p.clover)} width={W} height={H} style={full} /> : null,
        p.deco ? <img key="deco" src={media(p.deco)} width={W} height={H} style={full} /> : null,
        <div key="logo" style={{ position: 'absolute', left: 0, right: 0, top: z(150), display: 'flex', justifyContent: 'center', fontSize: z(40), letterSpacing: z(10), color: 'rgba(255,255,255,.88)', fontWeight: 700 }}>FULIF+</div>,
      ]
    : [<img key="img" src={media(card.image_url)} width={W} height={H} style={full} />];
  // 12-28 영상 카드 — 정지 그림(완성 장면 · 글자 없음) 한 장 위에 카드 목록 규칙대로 글자를 얹는다.
  //   text_top = 인사말 가운데 · name_top = 이름 가운데(없으면 +0.06) · LIGHT = A 흰 글씨 / DARK = B 흰 상자 위 진한 글씨
  // 크기 · 간격 · 상자는 받는 화면(pages/clover/[code].js 의 GREET_PX … BOX_R)과 같은 값.
  const still = card.still_url ? media(card.still_url) : null;
  let extraFont = null;
  if (still) extraFont = await serifFont(`${card.sender_name || ''}${SIGN_TEXT}`);
  const jp = await jpFont(`${card.greeting || ''}${card.sender_name || ''}`);
  const dark = card.text_color === 'DARK';
  const ink = dark ? { color: '#3A2F24', textShadow: '0 0 6px rgba(255,255,255,.85)' } : { color: '#FFFFFF', textShadow: '0 2px 10px rgba(0,0,0,.5)' };
  const gt = typeof card.text_top === 'number' ? card.text_top : 0.17;
  const nt = typeof card.name_top === 'number' ? card.name_top : gt + 0.06;
  const gy = gt * H; // 인사말 가운데
  const ny = nt * H; // 이름 가운데
  // 줄 하나 — 가운데 높이를 중심으로 한 칸(높이 = 글자 크기의 2배)에 세로 가운데
  const lineAt = (cy, size, extra, text) => (
    <div style={{ position: 'absolute', left: 0, right: 0, top: Math.round(cy - size), height: size * 2, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', lineHeight: 1, fontSize: size, ...ink, ...extra }}>
      {text}
    </div>
  );
  // 휴대폰에서 받는 화면이 이 그림으로 바뀔 때도 cover 로 양옆이 잘린다 — 보이는 폭(약 880) 안에 맞춘다(12-27)
  const gf = fitText(card.greeting, z(86), z(6), z(SAFE_W));
  const nf = fitText(card.sender_name, z(54), z(16), z(SAFE_W));
  const bw = z(SAFE_BOX_W);
  const stillBox = still ? (
    <div style={{ width: W, height: H, display: 'flex', position: 'relative', background: '#000', overflow: 'hidden' }}>
      <img src={still} width={W} height={H} style={full} />
      {dark ? (
        <div style={{ position: 'absolute', left: Math.round((W - bw) / 2), width: bw, top: Math.round(gy - z(110)), height: Math.round(ny - gy + z(175)), display: 'flex', borderRadius: z(40), background: 'rgba(255,255,255,0.62)', border: `${Math.max(1, z(2))}px solid rgba(255,255,255,0.4)`, boxShadow: '0 6px 24px rgba(0,0,0,.10)' }} />
      ) : null}
      {lineAt(gy, gf.size, { fontFamily: jp ? 'Pretendard, Noto Sans JP' : 'Pretendard', fontWeight: 600, letterSpacing: gf.ls, paddingLeft: gf.ls }, card.greeting)}
      {lineAt(ny, nf.size, { fontFamily: extraFont ? 'Noto Serif KR' : 'Pretendard', fontWeight: 700, letterSpacing: nf.ls, paddingLeft: nf.ls }, card.sender_name)}
      {save ? signature(dark, extraFont ? 'Noto Serif KR' : 'Pretendard', W, H) : null}
    </div>
  ) : null;
  const cardBox = stillBox || (
    <div style={{ width: W, height: H, display: 'flex', position: 'relative', background: '#0B1324', overflow: 'hidden' }}>
      {layers}
      <div style={{ position: 'absolute', left: 0, right: 0, top: z(300), display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ display: 'flex', fontSize: z(84), color: '#FFFFFF', fontWeight: 400, lineHeight: 1.3, textAlign: 'center', whiteSpace: 'pre-wrap', textShadow: '0 4px 24px rgba(0,0,0,.55)', maxWidth: z(760), justifyContent: 'center' }}>
          {card.greeting}
        </div>
        <div style={{ display: 'flex', width: z(300), height: 3, marginTop: z(26), background: 'linear-gradient(90deg, rgba(255,210,120,0), rgba(255,210,120,.95), rgba(255,210,120,0))' }} />
        <div style={{ display: 'flex', marginTop: z(34), fontSize: z(46), letterSpacing: z(6), color: 'rgba(255,255,255,.92)', textShadow: '0 3px 16px rgba(0,0,0,.6)' }}>
          {card.sender_name}
        </div>
      </div>
    </div>
  );
  // 카톡용 바탕 — 카드 배경을 크게 깔고 어둡게 덮어 카드가 떠 보이게(버튼 · 글자 없음)
  const bgSrc = still || (p ? media(p.bg) : media(card.image_url));
  const img = new ImageResponse(
    kakao ? (
      <div style={{ width: OW, height: OH, display: 'flex', position: 'relative', background: '#05080F', justifyContent: 'center', alignItems: 'center' }}>
        <img src={bgSrc} width={OW} height={OH} style={{ position: 'absolute', left: 0, top: 0, objectFit: 'cover', opacity: 0.35 }} />
        {cardBox}
      </div>
    ) : cardBox,
    { width: OW, height: OH, fonts: [...loadFonts(), ...(extraFont ? [extraFont] : []), ...(jp ? [jp] : [])] },
  );
  let buf = Buffer.from(await img.arrayBuffer());
  // 12-29 카톡에 그림이 안 나오던 것 — 카톡용도 PNG 3MB 로 보내 카카오가 받다 말았다. JPG(약 0.3MB)로
  let type = 'image/png';
  let ext = 'png';
  if (save || kakao) {
    // sharp 를 못 쓰면(빌드 환경) PNG 그대로
    try {
      const sharp = (await import('sharp')).default;
      buf = await sharp(buf).jpeg({ quality: save ? 90 : 84, mozjpeg: true }).toBuffer();
      type = 'image/jpeg';
      ext = 'jpg';
    } catch {}
  }
  if (save) {
    res.setHeader('Content-Type', type);
    const name = `풀리프 행운의 정원 카드.${ext}`;
    if (req.query.dl === '1') res.setHeader('Content-Disposition', `attachment; filename="fulif-clover.${ext}"; filename*=UTF-8''${encodeURIComponent(name)}`);
    res.setHeader('Cache-Control', still && !extraFont ? 'public, s-maxage=300, max-age=60' : 'public, s-maxage=86400, max-age=3600, immutable');
    res.status(200).send(buf);
    return;
  }
  res.setHeader('Content-Type', type);
  // 카드는 만든 순간 그대로라 오래 두어도 된다
  // 명조를 못 받아 Pretendard 로 그린 그림은 짧게만 둔다 — 다음 요청에서 다시 그린다
  res.setHeader('Cache-Control', still && !extraFont
    ? 'public, s-maxage=300, max-age=60'
    : 'public, s-maxage=86400, max-age=3600, immutable');
  res.status(200).send(buf);
}
