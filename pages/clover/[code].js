// 행운의 정원 — 받는 화면 「나의 행운을 당신에게」(12-22 FULIF+ 디지털관 적용안 첫 버전)
//
//   /clover/AbC123xYz0
//
// 가장 중요한 것은 받는 분이 카드를 「보는 순간」이다 — 링크를 열면 클로버가 피어나고 보낸 사람 이름이 떠오른다.
// 처음 열 때 한 번만 연출(5초 남짓), 그다음부터는 완성 화면(날리는 것은 계속 천천히).
// 받는 분 배려: 광고 · 가입 강요 없음.
// 12-28 받는 분 화면 보완 — 영상 카드는 8.5초에 서명 「FULIF+ · 행운의 정원」, 10초 영상이 끝나면 아래에서 판이 올라와
// 「카드 저장하기」(/api/og/clover?v=save — 인사말 · 이름 · 서명이 든 1080×1920 JPG) · 「나도 행운 건네기 ›」(앱 행운의 정원 · 없으면 스토어).
// 영상 화면을 누르면 처음부터 다시. (옛 그림 카드는 예전처럼 맨 아래 「풀리프」 · 길게 눌러 저장)
// 고유 번호(seed)로 날리는 것의 자리 · 흐름이 카드마다 다르다. 번호는 화면에 보이지 않는다.
import Head from 'next/head';
import { useEffect, useRef, useState } from 'react';
import { API, apiGet, media, openInApp } from '../../lib/found';
import { detectDevice } from '../../lib/device';
import { fitText, SIGN_TEXT, SIGN_PX, SIGN_BOTTOM } from '../../lib/cloverText';
import { SITE_URL } from '../../lib/site';

export async function getServerSideProps({ params, res }) {
  const code = String(params.code || '');
  if (!/^[A-Za-z0-9]{4,16}$/.test(code)) return { notFound: true };
  // 미리보기(og)를 만드는 요청은 연 횟수에 넣지 않는다 — 받는 분 브라우저가 열 때만 센다
  const card = await apiGet(`/api/v1/public/clover/${code}?count=false`);
  if (!card) return { notFound: true };
  res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=3600');
  return { props: { card, code } };
}

// 고유 번호로 정해지는 난수 — 같은 카드는 늘 같은 모습
function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

// 날리는 것 6가지(디지털관 적용안 6장) — 방향 · 빠르기 · 모양만 다르다. 자리 · 흐름은 고유 번호로 정해진다.
//   dir: 1 내림 · -1 오름 / speed: 화면 높이 비율/초 / n: 개수
const KINDS = {
  SNOW: { dir: 1, speed: [0.016, 0.036], n: 70 },
  SPARK: { dir: -1, speed: [0.016, 0.036], n: 70 },
  PETAL: { dir: 1, speed: [0.02, 0.04], n: 34 },
  RAIN: { dir: 1, speed: [0.5, 0.9], n: 80 },
  STARDUST: { dir: -1, speed: [0.004, 0.01], n: 90 },
  STEAM: { dir: -1, speed: [0.01, 0.02], n: 16 },
};

function drawParticle(ctx, kind, p, x, y, dpr, t) {
  if (kind === 'RAIN') {
    ctx.strokeStyle = `rgba(220,235,255,${0.25 + p.z * 0.3})`;
    ctx.lineWidth = dpr * (0.6 + p.z * 0.6);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 2 * dpr, y + (10 + p.z * 14) * dpr);
    ctx.stroke();
    return;
  }
  if (kind === 'PETAL') {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(p.sway * 1.6);
    ctx.fillStyle = `rgba(255,192,210,${0.45 + p.z * 0.35})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, (3 + p.z * 3) * dpr, (1.6 + p.z * 1.4) * dpr, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  if (kind === 'STEAM') {
    const rad = (30 + p.z * 50) * dpr;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, `rgba(255,255,255,${0.07 + p.z * 0.05})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  const twinkle = kind === 'STARDUST' ? 0.5 + 0.5 * Math.sin(t / 400 + p.sway * 7) : 1;
  const rad = (kind === 'STARDUST' ? 0.6 + p.z * 1.2 : 1 + p.z * 2.2) * dpr;
  ctx.beginPath();
  ctx.fillStyle = kind === 'SPARK'
    ? `rgba(255,214,140,${0.35 + p.z * 0.4})`
    : kind === 'STARDUST'
      ? `rgba(255,246,214,${(0.3 + p.z * 0.6) * twinkle})`
      : `rgba(255,255,255,${0.35 + p.z * 0.45})`;
  ctx.arc(x, y, rad, 0, Math.PI * 2);
  ctx.fill();
}

function Particles({ seed, kind }) {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return undefined;
    const ctx = cv.getContext('2d');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const fit = () => {
      cv.width = cv.clientWidth * dpr;
      cv.height = cv.clientHeight * dpr;
    };
    fit();
    window.addEventListener('resize', fit);
    const k = KINDS[kind] ? kind : 'SNOW';
    const cfg = KINDS[k];
    const r = rng(seed);
    const ps = Array.from({ length: cfg.n }, () => ({
      x: r(), y: r(), z: 0.4 + r() * 0.9, sway: r() * Math.PI * 2,
      speed: cfg.speed[0] + r() * (cfg.speed[1] - cfg.speed[0]),
    }));
    let raf;
    let last = performance.now();
    const draw = (t) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      const w = cv.width;
      const h = cv.height;
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        p.y += p.speed * dt * cfg.dir;
        p.sway += dt * 0.6;
        if (p.y > 1.05) p.y = -0.05;
        if (p.y < -0.05) p.y = 1.05;
        const x = (p.x + Math.sin(p.sway) * 0.012) * w;
        drawParticle(ctx, k, p, x, p.y * h, dpr, t);
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', fit);
    };
  }, [seed, kind]);
  return <canvas ref={ref} className="pointer-events-none absolute inset-0 h-full w-full" />;
}

// #FFE7A0 + 투명도 → rgba(…) — 빛 색(관리자 설정값)
function hexA(hex, a) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || ''));
  const n = parseInt(m ? m[1] : 'FFE7A0', 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

// 잎이 시계 방향으로 한 장씩 깨어남(적용안 7장 1~2.7초) — 잎 위치 그림을 가림막으로 쓰고,
// 시계 방향으로 도는 부채꼴(conic-gradient)만큼만 밝은 빛을 보여 준다.
function LeafAwake({ leaf, light, active, done }) {
  const [deg, setDeg] = useState(0);
  useEffect(() => {
    if (!active || done) return undefined;
    let raf;
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 1700);
      setDeg(k * 360);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [active, done]);
  if (!leaf) return null;
  const sweep = `conic-gradient(from 0deg at 50% 56%, #000 ${deg}deg, transparent ${deg}deg)`;
  const mask = `url(${leaf}), ${sweep}`;
  return (
    <div
      className="pointer-events-none absolute inset-0"
      style={{
        background: `radial-gradient(circle at 50% 56%, ${hexA(light, 0.95)}, ${hexA(light, 0.55)} 30%, ${hexA(light, 0)} 60%)`,
        WebkitMaskImage: mask,
        maskImage: mask,
        WebkitMaskSize: 'cover, cover',
        maskSize: 'cover, cover',
        WebkitMaskComposite: 'source-in',
        maskComposite: 'intersect',
        mixBlendMode: 'screen',
        opacity: done ? 0 : active ? 0.9 : 0,
        transition: 'opacity 1.2s ease',
      }}
    />
  );
}

// ── 12-28 디지털관 적용안 — 카드 영상 방식 ─────────────────────────────────────
// 카드마다 10초 영상 + 정지 그림(완성 장면 · 글자 없음). 영상에는 글자가 없고 화면이 인사말 · 이름을 얹는다.
//   0~4초 잎이 하나씩 · 4.7초 네 잎이 함께(영상) → 6~7초 인사말이 아래에서 떠오름 → 7~8.5초 이름 → 8.5~10초 머묾
// 화면 채우기는 cover(검은 띠 없음 · 가운데 기준). 글자 높이는 1080×1920 그림 위에서부터의 비율이라
// 잘라 채운 뒤에도 그림의 같은 자리에 오도록 그림 배율로 다시 계산한다.
//   text_top = 인사말 줄의 가운데 · name_top = 이름 줄의 가운데(없으면 text_top + 0.06) — 카드 목록 값
// 글자 방식(text_color): LIGHT = A 흰 글씨를 그림 위에 바로 · DARK = B 진한 글씨를 반투명 흰 상자 위에
const FRAME_W = 1080;
const FRAME_H = 1920;
// 그림 기준 크기(px, 1080 폭) — 확인용 영상 48편에 맞춤. /api/og/clover 와 같은 값
// 인사말(한글) 고딕 86px · 600 · 글자 사이 6px / 이름 명조 54px · 700 · 글자 사이 16px — 앱과 같은 최종값
const GREET_PX = 86;
const GREET_LS = 6;
const NAME_PX = 54;
const NAME_LS = 16;
const NAME_NUDGE = 8; // 이름 줄 세로 보정(1080 기준)
const NAME_SERIF = "'Noto Serif KR', Georgia, 'Times New Roman', serif";
const BOX_W = 920; // B 상자 폭
const BOX_PAD_TOP = 110; // 인사말 가운데 → 상자 위
const BOX_PAD_BOTTOM = 65; // 이름 가운데 → 상자 아래
const BOX_R = 40;

const clamp01 = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => 1 - (1 - x) ** 3;

function textStyle(dark) {
  return dark ? { color: '#3A2F24', textShadow: '0 0 6px rgba(255,255,255,.85)' } : { color: '#FFFFFF', textShadow: '0 2px 10px rgba(0,0,0,.5)' };
}

// 줄 가운데 높이(0~1) — name_top 이 없으면 인사말 가운데 + 0.06
function lineTops(card) {
  const g = typeof card.text_top === 'number' ? card.text_top : 0.17;
  const n = typeof card.name_top === 'number' ? card.name_top : g + 0.06;
  return [g, n];
}

// 2/1 0시(KST)부터 행운의 정원은 FULIF+ 회원 전용 — 받는 화면 버튼 아래 안내도 저절로 바뀐다(12-29 추가 9).
// 날짜는 서버(open_all_until, 그날 23:59:59 까지 모두)가 주고, 없으면 1/31.
function isPlusOnly(card, now = Date.now()) {
  const until = (card && card.open_all_until) || '2027-01-31';
  return now > Date.parse(`${until}T23:59:59.999+09:00`);
}

// 인사말 · 이름 한 쌍의 짧은 표시 — 바꿔 다시 건넨 카드가 옛 그림(캐시)을 받지 않게 그림 주소에 붙인다.
// 앱 cloverTextKey(FNV-1a)와 같은 값
function textKey(name, greeting) {
  let h = 0x811c9dc5;
  const str = `${name || ''}\u0000${greeting || ''}`;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(36);
}

function VideoCard({ card, code }) {
  const boxRef = useRef(null);
  const videoRef = useRef(null);
  const [box, setBox] = useState(null); // { w, h } — 글자 자리를 재는 데만 쓴다
  const [playing, setPlaying] = useState(false); // 영상이 실제로 돌기 시작했나 → 정지 그림을 걷는다
  const [fallback, setFallback] = useState(!card.video_url); // 자동 재생 실패 · 영상 없음 → 정지 그림 + 시계로 글자
  const [t, setT] = useState(0); // 시간표의 지금(초) — 영상이면 video.currentTime(멈칫해도 글자가 맞는다)
  const [run, setRun] = useState(0); // 다시 보기 횟수 — 바뀌면 처음부터
  const [saveView, setSaveView] = useState(false); // 아이폰 · 카톡 — 완성 그림을 크게 띄워 꾹 눌러 저장
  const [toast, setToast] = useState('');
  const panelRef = useRef(null);
  const [panelH, setPanelH] = useState(0);
  const saveUrl = `/api/og/clover?code=${code}&v=save&s=${textKey(card.sender_name, card.greeting)}`;
  const [plusOnly, setPlusOnly] = useState(() => isPlusOnly(card));
  useEffect(() => {
    setPlusOnly(isPlusOnly(card));
  }, [card]);

  // 화면(카드 칸) 크기
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return undefined;
    const fit = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // 버튼 판 높이 — 서명이 판 바로 위로 함께 올라간다
  useEffect(() => {
    const el = panelRef.current;
    if (!el) return undefined;
    const fit = () => setPanelH(el.offsetHeight);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // 영상 재생 — 막히면(저전력 모드 · 데이터 절약 등) 정지 그림으로. 6초 안에 못 돌아도 정지 그림으로.
  useEffect(() => {
    if (fallback) return undefined;
    const v = videoRef.current;
    if (!v) return undefined;
    let raf;
    const tick = () => {
      setT((prev) => (Math.abs(prev - v.currentTime) > 0.02 ? v.currentTime : prev));
      if (!v.paused && !v.ended) raf = requestAnimationFrame(tick);
    };
    const onPlaying = () => {
      setPlaying(true);
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
    };
    const onEnded = () => setT(Math.max(10, v.duration || 10));
    const onError = () => setFallback(true);
    v.addEventListener('playing', onPlaying);
    v.addEventListener('ended', onEnded);
    v.addEventListener('error', onError);
    // autoPlay 로 이미 돌기 시작했으면 playing 이 지나갔다 — 지금 상태로 한 번 맞춘다
    if (!v.paused && v.currentTime > 0) onPlaying();
    if (v.ended) onEnded();
    const pr = v.play();
    if (pr && pr.catch) pr.catch(() => { if (v.paused) setFallback(true); });
    const guard = setTimeout(() => { if (v.currentTime === 0) setFallback(true); }, 6000);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(guard);
      v.removeEventListener('playing', onPlaying);
      v.removeEventListener('ended', onEnded);
      v.removeEventListener('error', onError);
    };
  }, [fallback]);

  // 정지 그림만 — 글자는 바로(같은 나타남을 시계로). 6초 지점부터 시작해 4초 뒤 완성
  useEffect(() => {
    if (!fallback) return undefined;
    const v = videoRef.current;
    if (v) { try { v.pause(); } catch {} }
    setPlaying(false);
    let raf;
    const t0 = performance.now();
    const step = (now) => {
      const x = 6 + (now - t0) / 1000;
      setT(Math.min(10, x));
      if (x < 10) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [fallback, run]);

  const done = t >= 9.9; // 10초 영상이 끝남 → 버튼 판이 올라온다

  // 영상 화면을 누르면 처음부터 다시(12-28 받는 분 화면 보완 3)
  const replay = () => {
    if (saveView) return;
    setT(0);
    const v = videoRef.current;
    if (!fallback && v) {
      try { v.currentTime = 0; v.play(); } catch {}
    } else {
      setRun((r) => r + 1);
    }
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2400);
  };

  // 카드 저장하기 — 안드로이드는 바로 내려받기, 아이폰 · 카톡 안 브라우저(아이폰)는 큰 그림을 띄워 꾹 눌러 저장
  const save = (e) => {
    e.stopPropagation();
    if (detectDevice() === 'android') {
      const a = document.createElement('a');
      a.href = `${saveUrl}&dl=1`;
      a.download = '풀리프 행운의 정원 카드.jpg';
      document.body.appendChild(a);
      a.click();
      a.remove();
      showToast('카드를 사진첩에 담았어요');
      return;
    }
    setSaveView(true);
  };

  const sendMine = (e) => {
    e.stopPropagation();
    // 12-29 추가 10 — 앱이 없어 스토어로 가도, 가입 뒤 바로 행운의 정원으로 가게 눌렀다는 것만 남긴다
    // (서버는 접속 주소 해시만 1시간 · 앱이 한 번 찾으면 지운다)
    try {
      fetch(`${API}/api/v1/public/clover/intent`, { method: 'POST', keepalive: true }).catch(() => {});
    } catch {}
    openInApp('/clover');
  };

  // 그림 배율 s = max(W/1080, H/1920) — cover 로 잘린 뒤의 그림 좌표
  let s = 0;
  let gy = 0; // 인사말 가운데(px)
  let ny = 0; // 이름 가운데(px)
  if (box) {
    s = Math.max(box.w / FRAME_W, box.h / FRAME_H);
    const offY = (box.h - FRAME_H * s) / 2;
    const [gt, nt] = lineTops(card);
    gy = offY + gt * FRAME_H * s;
    ny = offY + nt * FRAME_H * s;
    // 아주 넓은 화면에서도 글자가 화면 밖으로 나가지 않게(두 줄을 함께 민다)
    const lo = box.h * 0.04 + BOX_PAD_TOP * s;
    const shift = gy < lo ? lo - gy : 0;
    gy += shift;
    ny += shift;
  }
  const g = ease(clamp01(t - 6)); // 6~7초 인사말(B 상자도 같이)
  const n = ease(clamp01((t - 7) / 1.5)); // 7~8.5초 이름
  const sg = ease(clamp01((t - 8.5) / 0.5)); // 8.5~9초 서명
  const dark = card.text_color === 'DARK';
  const ts = textStyle(dark);
  const line = { position: 'absolute', left: 0, right: 0, textAlign: 'center', whiteSpace: 'nowrap', lineHeight: 1 };
  // cover 로 양옆이 잘린 휴대폰 — 글자는 화면 폭 안(양옆 20px), 넘치면 그만큼 줄인다(12-27 실기기)
  const maxW = box ? box.w - 40 : 0;
  const gf = fitText(card.greeting, GREET_PX * s, GREET_LS * s, maxW);
  const nf = fitText(card.sender_name, NAME_PX * s, NAME_LS * s, maxW);
  const boxW = box ? Math.min(BOX_W * s, box.w - 16) : 0;
  // 이름만 명조 — 이름 글자만 Google Fonts 에서 받는다(못 받으면 Georgia 등)
  const nameFontHref = `https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@700&display=swap&text=${encodeURIComponent(card.sender_name || '')}`;

  return (
    <>
      <Head>
        <link rel="preload" as="image" href={media(card.still_url)} />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={nameFontHref} />
      </Head>
      <main className="fixed inset-0 flex items-center justify-center bg-black">
        {/* 휴대폰은 화면 가득. 넓은 화면은 2:3 까지만 넓혀 카드가 너무 잘리지 않게(양옆 검정) */}
        <div ref={boxRef} className="relative h-full overflow-hidden" style={{ width: 'min(100vw, calc(100dvh * 2 / 3))' }} onClick={replay}>
          {/* 정지 그림 먼저 — 빈 화면 없이 */}
          <img src={media(card.still_url)} alt="" className="absolute inset-0 h-full w-full select-none object-cover"
            style={{ opacity: playing && !done ? 0 : 1, transition: 'opacity .6s ease' }} />
          {card.video_url && !fallback && (
            <video
              ref={videoRef}
              src={media(card.video_url)}
              poster={media(card.still_url)}
              muted
              playsInline
              autoPlay
              preload="auto"
              disablePictureInPicture
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              style={{ opacity: playing ? 1 : 0, transition: 'opacity .4s ease' }}
            />
          )}
          {box && (
            <div className="pointer-events-none absolute inset-0">
              {dark && (
                <div style={{
                  position: 'absolute', left: '50%', width: boxW, marginLeft: -boxW / 2,
                  top: gy - BOX_PAD_TOP * s, height: ny - gy + (BOX_PAD_TOP + BOX_PAD_BOTTOM) * s,
                  // 확인용 영상처럼 유리 질감 — 뒤를 흐리게 비친다
                  borderRadius: BOX_R * s, background: 'rgba(255,255,255,0.52)',
                  backdropFilter: `blur(${Math.max(4, 14 * s)}px) saturate(1.1)`,
                  WebkitBackdropFilter: `blur(${Math.max(4, 14 * s)}px) saturate(1.1)`,
                  border: `${Math.max(1, 2 * s)}px solid rgba(255,255,255,0.4)`, boxShadow: '0 6px 24px rgba(0,0,0,.10)',
                  boxSizing: 'border-box', opacity: g,
                }} />
              )}
              {/* 각 줄은 자기 가운데 높이에 세로 가운데 */}
              <div style={{ ...line, ...ts, top: gy, fontSize: gf.size, fontWeight: 600, letterSpacing: gf.ls, paddingLeft: gf.ls, opacity: g,
                transform: `translateY(calc(-50% + ${(1 - g) * 16 * s}px))` }}>
                {card.greeting}
              </div>
              <div style={{ ...line, ...ts, top: ny, fontFamily: NAME_SERIF, fontWeight: 700, fontSize: nf.size, letterSpacing: nf.ls, paddingLeft: nf.ls,
                // 명조는 글자 칸 위쪽 여백이 커서 가운데가 위로 뜬다 — 확인용 영상과 맞춰 8 내린다
                opacity: n, transform: `translateY(calc(-50% + ${NAME_NUDGE * s}px))` }}>
                {card.sender_name}
              </div>
            </div>
          )}
          {/* 서명 — 8.5초(이름 다음) · 0.5초 동안 서서히 · 끝까지. A 는 아래 300px 옅은 어둠 */}
          {box && !dark && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0"
              style={{ height: 300 * s, background: 'linear-gradient(180deg, rgba(0,0,0,0), rgba(0,0,0,.45))', opacity: sg }} />
          )}
          {box && (
            <div className="pointer-events-none absolute inset-x-0 flex justify-center"
              style={{ bottom: done ? panelH + 14 : Math.max(16, SIGN_BOTTOM * s - SIGN_PX * s), opacity: sg, transition: 'bottom .5s cubic-bezier(.2,.8,.2,1)' }}>
              <span style={{
                fontFamily: NAME_SERIF, fontWeight: 700, fontSize: Math.max(12, SIGN_PX * s), letterSpacing: 2 * s, whiteSpace: 'pre', lineHeight: 1,
                ...(dark
                  ? { color: '#3C2E18', padding: `${Math.max(7, 19 * s)}px ${Math.max(14, 40 * s)}px`, borderRadius: 999, background: 'rgba(255,255,255,0.52)',
                      backdropFilter: 'blur(10px) saturate(1.1)', WebkitBackdropFilter: 'blur(10px) saturate(1.1)', border: '1px solid rgba(255,255,255,0.4)', boxShadow: '0 6px 24px rgba(0,0,0,.10)' }
                  : { color: '#FFFFFF', textShadow: '0 2px 8px rgba(0,0,0,.45)' }),
              }}>{SIGN_TEXT}</span>
            </div>
          )}
          {/* 영상이 끝나면 아래에서 흰 판 — 카드 저장하기 · 나도 행운 건네기 */}
          <div ref={panelRef} className="absolute inset-x-0 bottom-0 rounded-t-[22px] bg-white px-4 pt-4 text-center shadow-[0_-8px_30px_rgba(0,0,0,.12)]"
            style={{ paddingBottom: 'calc(14px + env(safe-area-inset-bottom))', transform: `translateY(${done ? 0 : 110}%)`, transition: 'transform .5s cubic-bezier(.2,.8,.2,1)' }}
            onClick={(e) => e.stopPropagation()}>
            <div className="flex gap-2.5">
              <button type="button" onClick={save}
                className="flex h-[52px] flex-1 items-center justify-center gap-2 rounded-[14px] bg-[#F2F4F7] text-[16px] font-bold text-[#191F28]">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 20h14" stroke="#191F28" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                카드 저장하기
              </button>
              <button type="button" onClick={sendMine}
                className="flex h-[52px] flex-1 items-center justify-center rounded-[14px] bg-[#0A6CFF] text-[16px] font-bold text-white">
                나도 행운 건네기 ›
              </button>
            </div>
            <p className="mt-3 text-[13px] text-[#8B95A1]">{plusOnly
              // 12-31 내 포인트 · 행운 건네기 12 — 2월 1일부터(추가 적용안 9번 문구를 바꾼다)
              ? '풀리프 회원은 한 달에 한 번, FULIF+ 회원은 매주 건넬 수 있어요'
              : '풀리프 회원이면 누구나 내 이름으로 건넬 수 있어요 · 1월 31일까지'}</p>
          </div>
          {saveView && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-black/90 p-6" onClick={(e) => { e.stopPropagation(); setSaveView(false); }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={saveUrl} alt="풀리프 행운의 정원 카드" className="max-h-[78%] w-auto rounded-[12px] shadow-2xl" style={{ WebkitTouchCallout: 'default' }}
                onClick={(e) => e.stopPropagation()} />
              <p className="text-center text-[15px] font-semibold text-white">이미지를 꾹 눌러 사진에 저장하세요</p>
              <button type="button" className="rounded-full bg-white/15 px-5 py-2 text-[14px] text-white" onClick={(e) => { e.stopPropagation(); setSaveView(false); }}>닫기</button>
            </div>
          )}
          {toast && (
            <div className="pointer-events-none absolute inset-x-0 z-30 flex justify-center" style={{ bottom: panelH + 70 }}>
              <span className="rounded-full bg-black/75 px-4 py-2 text-[14px] text-white">{toast}</span>
            </div>
          )}
        </div>
      </main>
    </>
  );
}

export default function CloverCard({ card, code }) {
  // stage: 0 어스름 → 1 잎이 깨어남 → 2 빛 퍼짐 → 3 인사말 → 4 이름 → 5 완성
  const [stage, setStage] = useState(0);
  const [done, setDone] = useState(false);
  const [footer, setFooter] = useState(false);
  // 글자를 얹은 완성 그림(og)이 다 받아졌나 — 받기 전에는 따로 띄운 글자를 그대로 둔다(느린 휴대폰에서 글자가 비지 않게)
  const [ogReady, setOgReady] = useState(false);
  const shown = done && ogReady;
  // 캐시에서 먼저 받아진 그림은 onLoad 가 붙기 전에 끝나 있다(서버에서 그린 페이지) — 붙은 뒤 한 번 더 본다
  const ogRef = useRef(null);
  useEffect(() => {
    const el = ogRef.current;
    if (el && el.complete && el.naturalWidth > 0) setOgReady(true);
  }, []);

  const video = !!card.still_url; // 12-28 영상 카드(정지 그림이 있으면)
  useEffect(() => {
    // 연 횟수만 센다(누가 열었는지는 남기지 않는다)
    fetch(`${API}/api/v1/public/clover/${code}`).catch(() => {});
    if (video) return undefined;
    const key = `clover:${code}`;
    let seen = false;
    try { seen = localStorage.getItem(key) === '1'; } catch {}
    if (seen) {
      setStage(5);
      setDone(true);
      const f = setTimeout(() => setFooter(true), 1500);
      return () => clearTimeout(f);
    }
    const ts = [
      setTimeout(() => setStage(1), 1000),
      setTimeout(() => setStage(2), 2800),
      setTimeout(() => setStage(3), 3000),
      setTimeout(() => setStage(4), 4000),
      setTimeout(() => { setStage(5); setDone(true); try { localStorage.setItem(key, '1'); } catch {} }, 5600),
      setTimeout(() => setFooter(true), 8000),
    ];
    return () => ts.forEach(clearTimeout);
  }, [code, video]);

  const title = `${card.sender_name}님이 행운을 건넸어요`;
  const full = `/api/og/clover?code=${code}`;
  const bright = stage === 0 ? 0.35 : stage === 1 ? 0.8 : 1;
  // 2/1 정식 카드는 부품 조합(parts), 첫 버전은 그림 한 장
  const parts = card.parts || null;
  const light = (parts && parts.light) || '#FFECAA';

  return (
    <>
      <Head>
        <title>{`${card.greeting} · ${card.sender_name}`}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="robots" content="noindex" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="FULIF" />
        <meta property="og:url" content={`${SITE_URL}/clover/${code}`} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={card.greeting} />
        {/* 부품 조합 카드는 배경만으론 클로버가 안 보인다 — 겹친 그림(글자 포함)을 미리보기로 */}
        {/* 12-25 — 미리보기는 4:5 카톡용(카드 전체가 보이게). 길게 눌러 저장은 9:16 완성 그림 그대로 */}
        <meta property="og:image" content={`${SITE_URL}${full}&v=kakao&s=${textKey(card.sender_name, card.greeting)}`} />
        <meta property="og:image:width" content="1080" />
        <meta property="og:image:height" content="1350" />
        <meta name="theme-color" content="#0B1324" />
      </Head>
      {video ? <VideoCard card={card} code={code} /> : (
      <main className="fixed inset-0 flex items-center justify-center bg-[#05080F]">
        {/* 휴대폰(세로가 더 긴 화면)은 폭에, 넓은 화면은 높이에 맞춘다 — 카드가 잘리지 않게 */}
        <div className="relative overflow-hidden" style={{ aspectRatio: '9 / 16', width: 'min(100vw, calc(100dvh * 9 / 16))' }}>
          {parts ? (
            <>
              {/* 2/1 정식 — 배경 → 빛 → 클로버 → 잎 깨어남 → 장식. 맨 위 3분의 1은 로고 · 인사말 자리 */}
              <img src={media(parts.bg)} alt="" className="absolute inset-0 h-full w-full select-none object-cover"
                style={{ filter: `brightness(${bright})`, transition: 'filter 1.6s ease' }} />
              <div className="pointer-events-none absolute inset-0"
                style={{ background: `radial-gradient(circle at 50% 56%, ${hexA(light, 0.4)}, ${hexA(light, 0)} 46%)`,
                  opacity: stage >= 1 ? 1 : 0.3, transition: 'opacity 1.6s ease' }} />
              {parts.clover && (
                <img src={media(parts.clover)} alt="" className="absolute inset-0 h-full w-full select-none object-cover"
                  style={{ filter: `brightness(${stage === 0 ? 0.45 : 1})`, transition: 'filter 1.6s ease' }} />
              )}
              <LeafAwake leaf={parts.clover_leaf ? media(parts.clover_leaf) : null} light={light} active={stage >= 1} done={done} />
              {parts.deco && (
                <img src={media(parts.deco)} alt="" className="absolute inset-0 h-full w-full select-none object-cover"
                  style={{ opacity: stage >= 2 ? 1 : 0.4, transition: 'opacity 1.2s ease' }} />
              )}
              {!shown && (
                <div className="pointer-events-none absolute inset-x-0 text-center font-bold text-white/85"
                  style={{ top: '7.8%', fontSize: 'min(3.6vw, 2dvh)', letterSpacing: '0.3em' }}>
                  FULIF+
                </div>
              )}
              {/* 완성 뒤 — 글자가 얹힌 카드 한 장(길게 눌러 저장하면 이 그림이 저장된다) */}
              <img src={full} alt={title} className="absolute inset-0 h-full w-full select-none object-cover"
                ref={ogRef} onLoad={() => setOgReady(true)}
                style={{ opacity: shown ? 1 : 0, transition: 'opacity 1s ease' }} />
            </>
          ) : (
            /* 첫 버전 — 완성 그림 한 장. 길게 눌러 저장하면 글자가 얹힌 카드가 저장된다 */
            <img
              src={shown ? full : media(card.image_url)}
              alt={title}
              className="absolute inset-0 h-full w-full select-none object-cover"
              style={{ filter: `brightness(${bright})`, transition: 'filter 1.6s ease' }}
            />
          )}
          {/* 네 번째 잎이 완성되는 순간 가운데서 빛이 은은하게 퍼진다 */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: `radial-gradient(circle at 50% ${parts ? 56 : 52}%, ${hexA(light, 0.55)}, ${hexA(light, 0)} 42%)`,
              opacity: stage === 2 ? 1 : stage > 2 && !done ? 0.4 : 0,
              transition: 'opacity 1.2s ease',
            }}
          />
          <Particles seed={card.seed} kind={parts ? parts.particle : card.particle} />
          {/* 연출 중에는 글자를 따로 띄운다 — 완성 뒤에는 그림 안의 글자로 바뀐다 */}
          {/* 첫 버전도 완성 그림을 미리 받아 둔다 — 받은 뒤에 바꾼다 */}
          {!parts && <img ref={ogRef} src={full} alt="" aria-hidden="true" className="hidden" onLoad={() => setOgReady(true)} />}
          {!shown && (
            <div className="pointer-events-none absolute inset-x-0 flex flex-col items-center" style={{ top: '15.6%' }}>
              <div
                className="text-center text-white"
                style={{ fontSize: 'min(7.8vw, 4.4dvh)', lineHeight: 1.3, textShadow: '0 2px 12px rgba(0,0,0,.55)', opacity: stage >= 3 ? 1 : 0, transform: `translateY(${stage >= 3 ? 0 : 10}px)`, transition: 'all 1s ease', maxWidth: '70%' }}
              >
                {card.greeting}
              </div>
              <div
                className="mt-[3%] text-white/90"
                style={{ fontSize: 'min(4.3vw, 2.4dvh)', letterSpacing: '0.12em', textShadow: '0 2px 10px rgba(0,0,0,.6)', opacity: stage >= 4 ? 1 : 0, transition: 'opacity 1.4s ease' }}
              >
                {card.sender_name}
              </div>
            </div>
          )}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-[2.5%] text-center text-[11px] tracking-widest text-white/60"
            style={{ opacity: footer ? 1 : 0, transition: 'opacity 1.2s ease' }}
          >
            풀리프
          </div>
        </div>
      </main>
      )}
    </>
  );
}

// 사이트 머리 · 바닥글 없이 카드만 가득
CloverCard.bare = true;
