// 행운의 정원 카드 완성 그림(1080×1920) — 그림 위에 「FULIF+」 · 인사말 · 보낸 사람 이름을 얹는다(12-22 디지털관 첫 버전).
//   /api/og/clover?code=AbC123xYz0
// 받는 화면의 「길게 눌러 이미지 저장」이 이 그림을 저장한다(같은 주소라 그림이 잘리지 않는다).
// 카드 안에 버튼 · 홍보 문구 · 순번은 넣지 않는다.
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
      { name: 'Pretendard', data: fs.readFileSync(path.join(dir, 'Pretendard-Bold.otf')), weight: 700, style: 'normal' },
    ];
  }
  return fonts;
}

// 12-28 영상 카드 글자 — 받는 화면과 같은 명조(Noto Serif KR). 카드에 쓰인 글자만 Google Fonts 에서 받아 온다.
// 못 받으면(망 · 시간 초과) Pretendard 로 그린다.
async function serifFont(text) {
  try {
    const css = await fetch(
      `https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@400&text=${encodeURIComponent(text)}`,
      { signal: AbortSignal.timeout(2500) },
    ).then((r) => (r.ok ? r.text() : ''));
    const m = /src: url\((.+?)\) format\('(?:truetype|opentype)'\)/.exec(css);
    if (!m) return null;
    const r = await fetch(m[1], { signal: AbortSignal.timeout(2500) });
    if (!r.ok) return null;
    return { name: 'Noto Serif KR', data: await r.arrayBuffer(), weight: 400, style: 'normal' };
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
  // 12-28 영상 카드 — 정지 그림(완성 장면 · 글자 없음) 한 장 위에 글자 높이(text_top) · 글자 색대로 얹는다.
  // 글자 크기 · 간격은 받는 화면(pages/clover/[code].js 의 GREET_PX · NAME_PX · NAME_GAP)과 같은 값.
  const still = card.still_url ? media(card.still_url) : null;
  let extraFont = null;
  if (still) extraFont = await serifFont(`${card.greeting}${card.sender_name}`);
  const dark = card.text_color === 'DARK';
  const ink = dark
    ? { color: '#1B2A1B', textShadow: '0 0 4px rgba(255,255,255,.75), 0 0 12px rgba(255,255,255,.55)' }
    : { color: '#FFFFFF', textShadow: '0 2px 10px rgba(0,0,0,.45)' };
  const textTop = typeof card.text_top === 'number' ? card.text_top : 0.12;
  const stillBox = still ? (
    <div style={{ width: W, height: H, display: 'flex', position: 'relative', background: '#000', overflow: 'hidden' }}>
      <img src={still} width={W} height={H} style={full} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: Math.round(textTop * H), display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: extraFont ? 'Noto Serif KR' : 'Pretendard', fontWeight: 400 }}>
        <div style={{ display: 'flex', ...ink, fontSize: z(68), lineHeight: 1.3, textAlign: 'center', maxWidth: z(800), justifyContent: 'center', wordBreak: 'keep-all' }}>
          {card.greeting}
        </div>
        <div style={{ display: 'flex', ...ink, marginTop: z(44), fontSize: z(40), lineHeight: 1.2, letterSpacing: z(12), paddingLeft: z(12) }}>
          {card.sender_name}
        </div>
      </div>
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
    { width: OW, height: OH, fonts: extraFont ? [...loadFonts(), extraFont] : loadFonts() },
  );
  const buf = Buffer.from(await img.arrayBuffer());
  res.setHeader('Content-Type', 'image/png');
  // 카드는 만든 순간 그대로라 오래 두어도 된다
  // 명조를 못 받아 Pretendard 로 그린 그림은 짧게만 둔다 — 다음 요청에서 다시 그린다
  res.setHeader('Cache-Control', still && !extraFont
    ? 'public, s-maxage=300, max-age=60'
    : 'public, s-maxage=86400, max-age=3600, immutable');
  res.status(200).send(buf);
}
