// 행운의 정원 — 받는 화면 「나의 행운을 당신에게」(12-22 FULIF+ 디지털관 적용안 첫 버전)
//
//   /clover/AbC123xYz0
//
// 가장 중요한 것은 받는 분이 카드를 「보는 순간」이다 — 링크를 열면 클로버가 피어나고 보낸 사람 이름이 떠오른다.
// 처음 열 때 한 번만 연출(5초 남짓), 그다음부터는 완성 화면(날리는 것은 계속 천천히).
// 받는 분 배려: 광고 · 가입 강요 · 버튼 없음. 몇 초 뒤 맨 아래 작은 글씨 「풀리프」 한 줄만.
// 완성된 카드를 길게 눌러 이미지로 저장할 수 있다(/api/og/clover 가 글자를 얹은 그림).
// 고유 번호(seed)로 날리는 것의 자리 · 흐름이 카드마다 다르다. 번호는 화면에 보이지 않는다.
import Head from 'next/head';
import { useEffect, useRef, useState } from 'react';
import { API, apiGet, media } from '../../lib/found';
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
    const r = rng(seed);
    const n = 70;
    const ps = Array.from({ length: n }, () => ({
      x: r(), y: r(), z: 0.4 + r() * 0.9, sway: r() * Math.PI * 2, speed: 0.008 + r() * 0.018,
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
        p.y += p.speed * dt * (kind === 'SPARK' ? -1 : 1) * 2;
        p.sway += dt * 0.6;
        if (p.y > 1.05) p.y = -0.05;
        if (p.y < -0.05) p.y = 1.05;
        const x = (p.x + Math.sin(p.sway) * 0.012) * w;
        const y = p.y * h;
        const rad = (1 + p.z * 2.2) * dpr;
        ctx.beginPath();
        ctx.fillStyle = kind === 'SPARK' ? `rgba(255,214,140,${0.35 + p.z * 0.4})` : `rgba(255,255,255,${0.35 + p.z * 0.45})`;
        ctx.arc(x, y, rad, 0, Math.PI * 2);
        ctx.fill();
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

export default function CloverCard({ card, code }) {
  // stage: 0 어스름 → 1 잎이 깨어남 → 2 빛 퍼짐 → 3 인사말 → 4 이름 → 5 완성
  const [stage, setStage] = useState(0);
  const [done, setDone] = useState(false);
  const [footer, setFooter] = useState(false);

  useEffect(() => {
    // 연 횟수만 센다(누가 열었는지는 남기지 않는다)
    fetch(`${API}/api/v1/public/clover/${code}`).catch(() => {});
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
  }, [code]);

  const title = `${card.sender_name}님이 행운을 건넸어요`;
  const full = `/api/og/clover?code=${code}`;
  const bright = stage === 0 ? 0.35 : stage === 1 ? 0.8 : 1;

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
        <meta property="og:image" content={media(card.image_url)} />
        <meta property="og:image:width" content="1080" />
        <meta property="og:image:height" content="1920" />
        <meta name="theme-color" content="#0B1324" />
      </Head>
      <main className="fixed inset-0 flex items-center justify-center bg-[#05080F]">
        {/* 휴대폰(세로가 더 긴 화면)은 폭에, 넓은 화면은 높이에 맞춘다 — 카드가 잘리지 않게 */}
        <div className="relative overflow-hidden" style={{ aspectRatio: '9 / 16', width: 'min(100vw, calc(100dvh * 9 / 16))' }}>
          {/* 완성 그림 — 길게 눌러 저장하면 글자가 얹힌 카드가 저장된다 */}
          <img
            src={done ? full : media(card.image_url)}
            alt={title}
            className="absolute inset-0 h-full w-full select-none object-cover"
            style={{ filter: `brightness(${bright})`, transition: 'filter 1.6s ease' }}
          />
          {/* 네 번째 잎이 완성되는 순간 가운데서 빛이 은은하게 퍼진다 */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: 'radial-gradient(circle at 50% 52%, rgba(255,236,170,.55), rgba(255,236,170,0) 42%)',
              opacity: stage === 2 ? 1 : stage > 2 && !done ? 0.4 : 0,
              transition: 'opacity 1.2s ease',
            }}
          />
          <Particles seed={card.seed} kind={card.particle} />
          {/* 연출 중에는 글자를 따로 띄운다 — 완성 뒤에는 그림 안의 글자로 바뀐다 */}
          {!done && (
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
    </>
  );
}

// 사이트 머리 · 바닥글 없이 카드만 가득
CloverCard.bare = true;
