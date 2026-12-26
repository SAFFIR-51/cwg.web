import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { Gift, Film, TrainFront, Plane, Volleyball, Music2, Sparkles, ScanLine, Check, MessageSquareText } from 'lucide-react';
import { AppStoreBadge, GooglePlayBadge } from './StoreBadges';
import { OPEN_LABEL } from '../lib/site';

/* 첫 화면 — 「채워지는 하루」 움직이는 카드(11-23 요청).
   가운데 원에 물이 8초 동안 차올라 그대로 머물고, 물결은 계속 잔잔하게 흐른다.
   구체와 종이 카드는 CSS로 만들고 풀리는 기존 브랜드 이미지를 쓴다.
   움직이는 카드는 장식이라 통째로 aria-hidden, 읽히는 글은 본문의 h1 · p 다. */

const TICKET_KINDS = [
  ['영화', Film], ['기차', TrainFront], ['항공권', Plane],
  ['스포츠', Volleyball], ['공연', Music2],
];

// 교환권 바코드 — 굵기만 다른 막대(x, 폭)
const BARS = [[0, 1.2], [2, 1.6], [5.2, .8], [6.8, 2], [9.6, 1.2], [12.4, .8], [14.8, .8], [16.4, .8], [18.4, 1.6], [20.8, .8], [22.4, 2], [25.6, .8], [28, .8], [29.6, 2], [32.4, 2], [36, 1.6], [38.4, .8], [40, 2], [42.8, 1.2], [45.2, .8]];

function OrbText({ className }) {
  return <div className={`fh-orb-text ${className}`}><b>한 번 더</b><span>일상이 모여 채워지는 하루</span></div>;
}

function Stage() {
  return <div className="fh-stage-wrap" aria-hidden="true">
    <div className="fh-stage">
      <div className="fh-orbit fh-orbit-one" /><div className="fh-orbit fh-orbit-two" />
      <div className="fh-stage-caption"><Sparkles size={14} strokeWidth={1.6} /><span>EVERYDAY, ONCE MORE</span></div>
      <Image className="fh-friend" src="/mascot/clover_hello.png" alt="" width={240} height={240} sizes="(max-width: 767px) 32vw, 208px" priority />
      <div className="fh-orb-shadow" />
      <div className="fh-orb-shell">
        <div className="fh-orb-halo" />
        <div className="fh-orb-ring" />
        <div className="fh-orb">
          <OrbText className="is-dry" />
          <div className="fh-water">
            <div className="fh-wave fh-wave-back" />
            <div className="fh-wave fh-wave-front">
              {/* 물 안쪽의 흰 글씨 — 물결과 반대로 움직여 제자리에 머문다. 물결 모양 그대로 잘려서
                  물 위는 파란 글씨, 잠긴 부분은 흰 글씨로 보인다. */}
              <div className="fh-ink-x"><div className="fh-ink-y"><OrbText className="is-wet" /></div></div>
            </div>
            <div className="fh-bubbles"><i /><i /><i /><i /><i /></div>
          </div>
          <div className="fh-sheen" />
          <div className="fh-gloss" />
        </div>
      </div>

      <div className="fh-pop fh-pos-coupon"><div className="fh-float" style={{ '--r': '-9deg', '--d': '0s' }}>
        <div className="fh-card fh-coupon">
          <div className="fh-coupon-head">
            <Gift strokeWidth={1.6} />
          </div>
          <div className="fh-coupon-body">
            <strong>교환권</strong>
            <svg className="fh-barcode" viewBox="0 0 46 16" preserveAspectRatio="none">{BARS.map(([x, w]) => <rect key={x} x={x} y="0" width={w} height="16" />)}</svg>
            <small>2026 1122 0301</small>
            <em>~ 2027.11.21</em>
          </div>
        </div>
      </div></div>

      <div className="fh-pop fh-pos-ticket"><div className="fh-float" style={{ '--r': '9deg', '--d': '-.6s' }}>
        <div className="fh-card fh-ticket">
          <div className="fh-ticket-main">
            <span className="fh-ticket-eyebrow">TICKET</span>
            <strong>티켓</strong>
            <div className="fh-ticket-kinds">{TICKET_KINDS.map(([label, Icon], i) => <span key={label} style={{ '--i': i }}>
              <Icon strokeWidth={1.8} />{label}
            </span>)}</div>
          </div>
          <div className="fh-ticket-stub"><i /><i /><i /></div>
        </div>
      </div></div>

      <div className="fh-pop fh-pos-receipt"><div className="fh-float" style={{ '--r': '7deg', '--d': '-1.1s' }}>
        <div className="fh-card fh-receipt">
          <span className="fh-receipt-label"><ScanLine /> RECEIPT</span><strong>주유 영수증</strong>
          <i style={{ width: '70%' }} /><i style={{ width: '42%' }} /><i style={{ width: '64%' }} /><i style={{ width: '52%' }} />
          <div className="fh-receipt-sum"><span>합계</span><b /></div>
        </div>
      </div></div>

      <div className="fh-pop fh-pos-numbers"><div className="fh-float" style={{ '--r': '-8deg', '--d': '-1.6s' }}>
        <div className="fh-card fh-numbers">
          <span className="fh-number-label">ONE MORE CHANCE</span><strong>낙첨번호</strong>
          <div><span className="is-yellow">7</span><span className="is-green">18</span><span className="is-blue">33</span></div>
        </div>
      </div></div>

      {/* 12-26: 「생각 한 줄」 말풍선 카드(내 생각 ONE MORE) — 티켓과 낙첨번호 사이 오른쪽 빈자리 */}
      <div className="fh-pop fh-pos-thought"><div className="fh-float" style={{ '--r': '5deg', '--d': '-2.1s' }}>
        <div className="fh-card fh-thought">
          <span className="fh-thought-icon"><MessageSquareText /></span>
          <div><span className="fh-thought-label">MY THOUGHT</span><strong>생각 한 줄</strong></div>
        </div>
      </div></div>

      <span className="fh-dot" style={{ '--x': 104, '--y': 108, '--s': 7, '--c': '#FF8A3D', '--d': '0s' }} />
      <span className="fh-dot" style={{ '--x': 118, '--y': 120, '--s': 5, '--c': '#FF8A3D', '--d': '-.3s' }} />
      <span className="fh-dot" style={{ '--x': 258, '--y': 96, '--s': 6, '--c': '#01102F', '--d': '-.2s' }} />
      <span className="fh-dot" style={{ '--x': 96, '--y': 214, '--s': 7, '--c': '#8FA3CC', '--d': '-.4s' }} />
      <span className="fh-dot" style={{ '--x': 286, '--y': 180, '--s': 6, '--c': '#2DBE6C', '--d': '-.7s' }} />
      <span className="fh-spark" style={{ '--x': 300, '--y': 128, '--d': '-.9s' }}>+</span>

      <div className="fh-chips">
        <span className="fh-chip is-points" style={{ '--d': '0s' }}><Sparkles />+120 P</span>
        <span className="fh-chip is-entry" style={{ '--d': '-.4s' }}><Check />응모권 1장</span>
        <span className="fh-chip is-life" style={{ '--d': '-.8s' }}>생활 혜택</span>
      </div>
    </div>
  </div>;
}

export default function HomeHero() {
  const root = useRef(null);

  // Keep proximity transforms independent of the existing floating animations.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const motion = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    const targets = [...el.querySelectorAll('.fh-orb-shell, .fh-pop, .fh-chip, .fh-friend')];
    let frame = 0;
    let bounds = null;
    let pointer = null;
    const reset = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      pointer = null;
      bounds = null;
      targets.forEach(target => {
        ['--near-scale', '--near-x', '--near-y', '--near-rx', '--near-ry', '--near-light'].forEach(name => target.style.removeProperty(name));
      });
    };
    const update = () => {
      frame = 0;
      if (!pointer || !bounds) return;
      targets.forEach((target, index) => {
        const rect = bounds[index];
        const dx = pointer.x - (rect.left + rect.width / 2);
        const dy = pointer.y - (rect.top + rect.height / 2);
        const reach = Math.max(rect.width, rect.height) / 2 + 110;
        const proximity = Math.max(0, 1 - Math.hypot(dx, dy) / reach);
        const strength = proximity * proximity * (3 - 2 * proximity);
        const x = Math.max(-1, Math.min(1, dx / reach));
        const y = Math.max(-1, Math.min(1, dy / reach));
        target.style.setProperty('--near-scale', 1 + strength * .12);
        target.style.setProperty('--near-x', `${x * strength * 10}px`);
        target.style.setProperty('--near-y', `${y * strength * 8 - strength * 5}px`);
        target.style.setProperty('--near-rx', `${-y * strength * 10}deg`);
        target.style.setProperty('--near-ry', `${x * strength * 12}deg`);
        target.style.setProperty('--near-light', strength * .18);
      });
    };
    const move = event => {
      if (!motion.matches || event.pointerType !== 'mouse') return;
      if (!bounds) bounds = targets.map(target => target.getBoundingClientRect());
      pointer = { x: event.clientX, y: event.clientY };
      if (!frame) frame = requestAnimationFrame(update);
    };
    el.addEventListener('pointermove', move, { passive: true });
    el.addEventListener('pointerleave', reset);
    window.addEventListener('blur', reset);
    window.addEventListener('resize', reset);
    window.addEventListener('scroll', reset, { passive: true });
    motion.addEventListener('change', reset);
    return () => {
      reset();
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', reset);
      window.removeEventListener('blur', reset);
      window.removeEventListener('resize', reset);
      window.removeEventListener('scroll', reset);
      motion.removeEventListener('change', reset);
    };
  }, []);

  // 화면 밖으로 나가면 움직임을 멈춘다(배터리). 물 차오름도 같이 멈췄다가 돌아오면 이어서 찬다.
  useEffect(() => {
    const el = root.current;
    if (!el || !window.IntersectionObserver) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) el.removeAttribute('data-paused');
      else el.setAttribute('data-paused', '');
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return <section id="intro" ref={root} className="fh" aria-label="풀리프 소개">
    <div className="fh-inner">
      <div className="fh-copy">
        <span className="fh-eyebrow">FULIF · 풀리프</span>
        <h1>생활의 가치를<br /><span className="fh-accent">한 번 더<svg aria-hidden="true" viewBox="0 0 52 48" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round"><path d="M6 20 10 5M20 27 35 11M27 41 46 36" /></svg></span></h1>
        <p className="fh-lines">쿠폰 · 티켓 · 주유 영수증 · 낙첨 번호, <br />생각 한 줄까지. 내 하루의 기록이 <br />생활의 가치로, 한 번 더</p>
        <p>그냥 지나칠 뻔한 것들을 한곳에 모아 두세요. <br />응모권으로, 포인트로, 내 생활권의 혜택으로 다시 돌아와요.</p>
        <div className="fulif-store-links fh-stores"><GooglePlayBadge /><AppStoreBadge /></div>
        <small className="fh-note">{OPEN_LABEL} · 만 19세 이상 이용할 수 있어요</small>
      </div>
      <Stage />
    </div>
  </section>;
}
