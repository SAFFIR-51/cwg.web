// FOUND 「이 소식 보내기」 웹(2026-12-07 적용안 9) — 보기 전용. 로그인 · 쿠폰 등록 · 응모는 없다.
// 홈페이지 메뉴에는 넣지 않고 앱이 보낸 링크로만 들어온다. 내용은 앱과 같은 자료(api.fulif.io 공개 API).
import { APPSTORE_URL, PLAY_URL } from './site';

export const API = process.env.NEXT_PUBLIC_FULIF_API_URL || 'https://api.fulif.io';

export async function apiGet(path) {
  try {
    const r = await fetch(`${API}${path}`, { headers: { Accept: 'application/json' } });
    if (!r.ok) return null;
    return await r.json();
  } catch {
    return null;
  }
}

export const media = (u) => (!u ? null : u.startsWith('http') ? u : `${API}${u}`);

// 보낸 · 연 · 앱으로 넘어온 · 영상 — 숫자만(회원 · 기기 · IP 없음)
export function logEvent(event, targetType, targetKey, method) {
  try {
    const body = JSON.stringify({ event, target_type: targetType, target_key: String(targetKey), ...(method ? { method } : {}) });
    if (navigator.sendBeacon) {
      navigator.sendBeacon(`${API}/api/v1/public/found/events`, new Blob([body], { type: 'application/json' }));
    } else {
      fetch(`${API}/api/v1/public/found/events`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true });
    }
  } catch {}
}

// 앱이 있으면 같은 화면(fulif://app/…), 없으면 앱 받기.
// 안드로이드는 intent 주소가 앱이 없을 때 스스로 Play 스토어로 넘긴다.
export function openInApp(path, target) {
  if (target) logEvent('APP', target.type, target.key);
  const ua = navigator.userAgent || '';
  const appUrl = `fulif://app${path}`;
  if (/android/i.test(ua)) {
    window.location.href = `intent://app${path}#Intent;scheme=fulif;package=com.cwg.fulif;S.browser_fallback_url=${encodeURIComponent(PLAY_URL)};end`;
    return;
  }
  if (/iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) {
    const started = Date.now();
    window.location.href = appUrl;
    setTimeout(() => {
      if (document.visibilityState === 'visible' && Date.now() - started < 2500) window.location.href = APPSTORE_URL;
    }, 1600);
    return;
  }
  window.location.href = '/download';
}

const WD = ['일', '월', '화', '수', '목', '금', '토'];

// 「12월 12일(토)」 — 서버 날짜는 YYYY-MM-DD
export function md(iso, withWeekday = true) {
  if (!iso) return '';
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return `${m}월 ${d}일${withWeekday ? `(${WD[dt.getUTCDay()]})` : ''}`;
}

// 서버 시각(UTC, …+00:00) → 한국 날짜 YYYY-MM-DD. 월 07:00 공개가 UTC 로는 일요일이라 하루 앞당겨 보였다(12-09)
export function kstDay(iso) {
  if (!iso) return '';
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return iso.slice(0, 10);
  return new Date(t + 9 * 3600 * 1000).toISOString().slice(0, 10);
}

export const won = (n) => (n == null ? '' : Number(n).toLocaleString('ko-KR'));

const NTH = ['첫째', '둘째', '셋째', '넷째', '다섯째'];
export const weekLabel = (w) => (w ? `${w.month}월 ${NTH[(w.week_no || 1) - 1] || ''} 주` : '');

export const CAT_LABEL = { gas: '주유소', cvs: '편의점', culture: '문화·전시', movie: '영화관', free: '무료' };

// 놓치면 아까운 하나 — 카드 제목 · 아래 줄(앱 pickHeadline / pickSubline 과 같은 규칙)
export function pickHeadline(p) {
  if (!p) return '';
  if ((p.reason === 'GAS' || p.category === 'GAS') && p.price) return `${p.title} 휘발유 ${won(p.price)}원`;
  const d = p.valid_from || p.valid_until;
  return d ? `${p.title} · ${md(d)}` : p.title;
}

export function pickSubline(p) {
  if (!p) return '';
  if ((p.reason === 'GAS' || p.category === 'GAS') && p.gas?.gap) return `${p.gas.area || p.dong || p.district || ''} 평균보다 리터당 ${p.gas.gap}원 싸요`;
  return [p.district || p.region, p.audience].filter(Boolean).join(' · ');
}

// 이름표 — 생활의 지혜(초록) · 사람 이야기(주황) · 새로운 발견(12-08 Final)
export const SERIES_KIND = { TIP: '생활의 지혜', PERSON: '사람 이야기', FIND: '새로운 발견' };

// 「앱 받기」처럼 기기마다 다른 버튼 — 안드로이드면 url_android
export function buttonHref(b) {
  if (typeof navigator !== 'undefined' && /android/i.test(navigator.userAgent || '') && b.url_android) return b.url_android;
  return b.url;
}

// 한눈에 네 줄 — 웹 한눈에 페이지와 카카오톡 카드 그림(/api/og/found?shape=card)이 같은 말을 쓴다(12-10)
export function areaRows(w) {
  const rows = [];
  if (!w) return rows;
  if (w.fuel) {
    const t = w.fuel.trend;
    rows.push({
      cat: 'gas', name: '주유',
      // 지난주 값이 없을 때도 「그대로」 — 기획 「그 외 그대로」(12-10)
      badge: t === 'DOWN' ? ['내렸어요 ↓', 'green'] : t === 'UP' ? ['올랐어요 ↑', 'red'] : ['그대로', 'gray'],
      line: t === 'DOWN' ? `지난주보다 평균 ${Math.abs(w.fuel.delta)}원 내렸어요`
        : t === 'UP' ? `지난주보다 평균 ${Math.abs(w.fuel.delta)}원 올랐어요`
          : t === 'SAME' ? '지난주와 비슷해요' : `이번 주 평균 ${won(w.fuel.avg)}원이에요`,
    });
  }
  // 편의점 행사는 달 단위다(12-10) — 「이번 달」
  if (w.cvs) rows.push({ cat: 'cvs', name: '편의점', badge: w.cvs.level === 'MANY' ? ['많아요', 'blue'] : ['보통', 'gray'], line: `이번 달 1+1 · 2+1 음료가 ${w.cvs.drinks}개 있어요` });
  if (w.culture?.free) rows.push({ cat: 'culture', name: '문화·전시', badge: [`무료 ${w.culture.free}`, 'gold'], line: `무료로 즐길 수 있는 것이 ${w.culture.free}개 있어요` });
  if (w.movie?.count) {
    const soon = w.movie.ending_this_week > 0;
    rows.push({ cat: 'movie', name: '영화관', badge: soon ? ['곧 마감', 'red'] : [`진행 중 ${w.movie.count}`, 'gray'], line: soon ? '이벤트가 이번 주에 끝나요. 서두르세요' : `이벤트 ${w.movie.count}개가 진행 중이에요` });
  }
  return rows;
}
