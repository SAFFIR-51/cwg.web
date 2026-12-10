// 카카오톡 · 문자 미리보기 그림(og:image) — 앱과 같은 자료로 자동으로 만든다(2026-12-07 적용안 9).
//   /api/og/found?type=pick&id=1212
//   /api/og/found?type=area&slug=myeongil&w=2026-12-07
// 글꼴: Pretendard(OFL) — assets/og 에 둔 OTF.
// 12-10: 노란 바탕 · 노란 알약 → 사이트 색(옅은 회청 바탕 · 파란 알약)
import fs from 'node:fs';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { apiGet, md, pickHeadline, pickSubline, weekLabel } from '../../../lib/found';

export const config = { runtime: 'nodejs' };

let fonts;
function loadFonts() {
  if (!fonts) {
    const dir = path.join(process.cwd(), 'assets', 'og');
    fonts = [
      { name: 'Pretendard', data: fs.readFileSync(path.join(dir, 'Pretendard-Bold.otf')), weight: 700, style: 'normal' },
      { name: 'Pretendard', data: fs.readFileSync(path.join(dir, 'Pretendard-Regular.otf')), weight: 400, style: 'normal' },
    ];
  }
  return fonts;
}

const W = 1200;
const H = 630;

function Frame({ bg, badge, title, sub, lines = [], foot }) {
  return (
    <div style={{ width: W, height: H, display: 'flex', flexDirection: 'column', background: bg, padding: '64px 72px', fontFamily: 'Pretendard', color: '#182638' }}>
      <div style={{ display: 'flex' }}>
        <div style={{ display: 'flex', background: '#246BFE', color: '#FFFFFF', fontSize: 30, fontWeight: 700, padding: '8px 22px', borderRadius: 999 }}>{badge}</div>
      </div>
      <div style={{ display: 'flex', fontSize: 64, fontWeight: 700, marginTop: 36, lineHeight: 1.25 }}>{title}</div>
      {sub ? <div style={{ display: 'flex', fontSize: 36, color: '#4E5968', marginTop: 18 }}>{sub}</div> : null}
      <div style={{ display: 'flex', flexDirection: 'column', marginTop: 24 }}>
        {lines.map((l) => (
          <div key={l} style={{ display: 'flex', fontSize: 34, color: '#333D4B', marginTop: 10 }}>{l}</div>
        ))}
      </div>
      <div style={{ display: 'flex', marginTop: 'auto', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div style={{ display: 'flex', fontSize: 28, color: '#4E5968', fontWeight: 700 }}>{foot}</div>
        <div style={{ display: 'flex', fontSize: 56, fontWeight: 700, color: '#0B1B3F', letterSpacing: -1 }}>FULIF</div>
      </div>
    </div>
  );
}

export default async function handler(req, res) {
  const { type, id, slug, w } = req.query;
  let el;
  if (type === 'pick' && /^\d+$/.test(String(id || ''))) {
    const p = await apiGet(`/api/v1/public/found/item/${id}`);
    if (p) {
      el = (
        <Frame bg="#F7F9FC" badge="이번 주 놓치면 아까운 하나" title={p.title}
          sub={[p.valid_from && md(p.valid_from), p.district].filter(Boolean).join(' · ') || pickHeadline(p)}
          lines={[pickSubline(p)].filter(Boolean)} foot="풀리가 찾은 우리 동네 혜택" />
      );
    }
  } else if (type === 'area' && slug) {
    const a = await apiGet(`/api/v1/public/found/area/${encodeURIComponent(slug)}${w ? `?w=${encodeURIComponent(w)}` : ''}`);
    if (a?.area) {
      const wk = a.weekly || {};
      const lines = [
        a.fuel_box?.big && `휘발유 가득 넣으면 최대 ${Number(a.fuel_box.diff).toLocaleString('ko-KR')}원 차이`,
        wk.cvs && `편의점 이번 달 1+1 · 2+1 음료 ${wk.cvs.drinks}개`,
        wk.culture?.free && `무료로 즐길 수 있는 것 ${wk.culture.free}개`,
        wk.movie?.ending_this_week && '영화관 이벤트 이번 주 마감',
      ].filter(Boolean).slice(0, 3);
      el = (
        <Frame bg="#FFFFFF" badge={weekLabel(wk) || '이번 주'} title={`이번 주 ${a.area.label} 한눈에`}
          sub="풀리가 정리했어요" lines={lines} foot="풀리가 찾은 우리 동네 혜택" />
      );
    }
  }
  if (!el) {
    el = <Frame bg="#FFFFFF" badge="FOUND" title="우리 동네 혜택, 매주 더 있어요" sub="풀리가 찾아 드려요" foot="생활의 가치를 한 번 더" />;
  }
  const img = new ImageResponse(el, { width: W, height: H, fonts: loadFonts() });
  const buf = Buffer.from(await img.arrayBuffer());
  res.setHeader('Content-Type', 'image/png');
  res.setHeader('Cache-Control', 'public, s-maxage=1800, stale-while-revalidate=3600');
  res.status(200).send(buf);
}
