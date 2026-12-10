// 카카오톡 · 문자 미리보기 그림(og:image) — 앱과 같은 자료로 자동으로 만든다(2026-12-07 적용안 9).
//   /api/og/found?type=pick&id=1212                         가로 1200×630
//   /api/og/found?type=area&slug=myeongil&w=2026-12-07      가로 1200×630(링크 미리보기)
//   /api/og/found?type=area&slug=myeongil&w=…&shape=card    세로 800×1000 — 카카오톡 카드(한눈에 카드를 그대로)
// 글꼴: Pretendard(OFL) — assets/og 에 둔 OTF.
// 12-10: 노란 바탕 · 노란 알약 → 사이트 색(옅은 회청 바탕 · 파란 알약)
// 12-10: 오른쪽 아래 「FULIF」 글자 → 실제 로고(assets/og/fulif-logo.png = public/brand/logo-big-black.png 사본,
//        함수 묶음에는 assets/og 만 들어간다 — next.config outputFileTracingIncludes)
import fs from 'node:fs';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { apiGet, areaRows, md, pickHeadline, pickSubline, weekLabel, won } from '../../../lib/found';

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

let logo;
function logoSrc() {
  if (!logo) {
    const b = fs.readFileSync(path.join(process.cwd(), 'assets', 'og', 'fulif-logo.png'));
    logo = `data:image/png;base64,${b.toString('base64')}`;
  }
  return logo;
}
// 원본 1076×406
const Logo = ({ h }) => <img src={logoSrc()} width={Math.round((h * 1076) / 406)} height={h} />;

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
        <Logo h={58} />
      </div>
    </div>
  );
}

// ── 카카오톡 카드: 이번 주 {동} 한눈에, 세로 800×1000 ─────────────────
const CW = 800;
const CH = 1000;
const TONE = {
  green: ['#E6F7EF', '#00875F'], red: ['#FDECEC', '#E5484D'], gray: ['#F2F4F6', '#4E5968'],
  blue: ['#ECF3FF', '#246BFE'], gold: ['#FFF4D6', '#B26A00'],
};

function AreaCard({ a }) {
  const label = a.area.label;
  const wk = a.weekly || {};
  const fuel = a.fuel_box;
  const rows = areaRows(a.weekly).slice(0, 4);
  return (
    <div style={{ width: CW, height: CH, display: 'flex', flexDirection: 'column', background: '#FFFFFF', padding: '56px 52px 44px', fontFamily: 'Pretendard', color: '#191F28' }}>
      <div style={{ display: 'flex', flexShrink: 0, fontSize: 48, fontWeight: 700, letterSpacing: -1.5 }}>이번 주 {label} 한눈에</div>
      <div style={{ display: 'flex', flexShrink: 0, fontSize: 25, color: '#6B7684', marginTop: 8 }}>{weekLabel(wk) ? `${weekLabel(wk)} · ` : ''}풀리가 정리했어요</div>

      {fuel ? (
        <div style={{ display: 'flex', flexDirection: 'column', background: '#ECF3FF', borderRadius: 24, padding: '22px 28px', marginTop: 24, flexShrink: 0 }}>
          <div style={{ display: 'flex' }}>
            <div style={{ display: 'flex', background: '#246BFE', color: '#FFFFFF', fontSize: 22, fontWeight: 700, padding: '5px 16px', borderRadius: 999 }}>오늘 · {md(fuel.day, false)} 기준</div>
          </div>
          {fuel.big ? (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', fontSize: 27, color: '#4E5968', marginTop: 14 }}>{label} 근처에서도 휘발유 가득 넣으면</div>
              <div style={{ display: 'flex', fontSize: 40, fontWeight: 700, color: '#246BFE', marginTop: 4 }}>최대 {won(fuel.diff)}원 차이 나요</div>
            </div>
          ) : (
            <div style={{ display: 'flex', fontSize: 32, fontWeight: 700, marginTop: 14 }}>오늘은 {label} 어디서 넣어도 비슷해요</div>
          )}
        </div>
      ) : null}

      <div style={{ display: 'flex', flexDirection: 'column', marginTop: 10, flexShrink: 0 }}>
        {rows.map((r, i) => {
          const [bg, fg] = TONE[r.badge?.[1]] || TONE.gray;
          return (
            <div key={r.cat} style={{ display: 'flex', flexDirection: 'column', padding: '15px 4px', flexShrink: 0, borderTop: i ? '2px solid #F2F4F6' : 'none' }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <div style={{ display: 'flex', fontSize: 32, fontWeight: 700 }}>{r.name}</div>
                {r.badge ? (
                  <div style={{ display: 'flex', background: bg, color: fg, fontSize: 22, fontWeight: 700, padding: '3px 12px', borderRadius: 8, marginLeft: 14 }}>{r.badge[0]}</div>
                ) : null}
              </div>
              <div style={{ display: 'flex', fontSize: 25, color: '#6B7684', marginTop: 6 }}>{r.line}</div>
            </div>
          );
        })}
      </div>

      {wk.free_total > 0 ? (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#FFF4D6', borderRadius: 18, padding: '16px 24px', marginTop: 6, flexShrink: 0 }}>
          <div style={{ display: 'flex', fontSize: 25, fontWeight: 700, color: '#7A5600' }}>이번 주 {label}에서 무료로 즐길 수 있는 것</div>
          <div style={{ display: 'flex', fontSize: 28, fontWeight: 700, color: '#B26A00' }}>{wk.free_total}</div>
        </div>
      ) : null}

      {/* 줄이 적은 동네(주유 · 문화 없음)는 아래가 비어 보였다 — 무엇을 매주 정리하는지 한 줄 */}
      {rows.length + (fuel ? 1 : 0) < 4 ? (
        <div style={{ display: 'flex', flexDirection: 'column', background: '#F7F9FC', borderRadius: 20, padding: '26px 28px', marginTop: 24 }}>
          <div style={{ display: 'flex', fontSize: 27, fontWeight: 700, color: '#333D4B' }}>주유 · 편의점 · 문화 · 영화관</div>
          <div style={{ display: 'flex', fontSize: 24, color: '#6B7684', marginTop: 6 }}>매주 월요일, 풀리가 우리 동네 혜택을 새로 정리해요</div>
        </div>
      ) : null}

      <div style={{ display: 'flex', marginTop: 'auto', paddingTop: 22, justifyContent: 'flex-end' }}>
        <Logo h={46} />
      </div>
    </div>
  );
}

export default async function handler(req, res) {
  const { type, id, slug, w, shape } = req.query;
  let el;
  let size = { width: W, height: H };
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
    if (a?.area && shape === 'card') {
      el = <AreaCard a={a} />;
      size = { width: CW, height: CH };
    } else if (a?.area) {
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
    size = { width: W, height: H };
  }
  const img = new ImageResponse(el, { ...size, fonts: loadFonts() });
  const buf = Buffer.from(await img.arrayBuffer());
  res.setHeader('Content-Type', 'image/png');
  res.setHeader('Cache-Control', 'public, s-maxage=1800, stale-while-revalidate=3600');
  res.status(200).send(buf);
}
