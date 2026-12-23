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
  const img = new ImageResponse(
    (
      <div style={{ width: 1080, height: 1920, display: 'flex', position: 'relative', background: '#0B1324' }}>
        <img src={media(card.image_url)} width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0, objectFit: 'cover' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ display: 'flex', fontSize: 84, color: '#FFFFFF', fontWeight: 400, lineHeight: 1.3, textAlign: 'center', whiteSpace: 'pre-wrap', textShadow: '0 4px 24px rgba(0,0,0,.55)', maxWidth: 760, justifyContent: 'center' }}>
            {card.greeting}
          </div>
          <div style={{ display: 'flex', width: 300, height: 3, marginTop: 26, background: 'linear-gradient(90deg, rgba(255,210,120,0), rgba(255,210,120,.95), rgba(255,210,120,0))' }} />
          <div style={{ display: 'flex', marginTop: 34, fontSize: 46, letterSpacing: 6, color: 'rgba(255,255,255,.92)', textShadow: '0 3px 16px rgba(0,0,0,.6)' }}>
            {card.sender_name}
          </div>
        </div>
      </div>
    ),
    { width: 1080, height: 1920, fonts: loadFonts() },
  );
  const buf = Buffer.from(await img.arrayBuffer());
  res.setHeader('Content-Type', 'image/png');
  // 카드는 만든 순간 그대로라 오래 두어도 된다
  res.setHeader('Cache-Control', 'public, s-maxage=86400, max-age=3600, immutable');
  res.status(200).send(buf);
}
