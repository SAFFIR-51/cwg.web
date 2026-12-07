// FOUND 보기 전용 웹의 틀 — 앱 화면을 따른다(머리 · 메뉴 · 바닥글 없음, 12-07).
import Image from 'next/image';
import { openInApp } from '../lib/found';

export function FoundShell({ children, label = '우리 동네 혜택' }) {
  return (
    <div className="min-h-screen bg-[#F4F6F9] text-[#191F28]">
      <div className="mx-auto max-w-[480px] bg-white min-h-screen pb-10">
        <header className="flex items-center justify-between px-5 pt-5 pb-3">
          <a href="/" aria-label="FULIF">
            <Image src="/brand/logo-small-black.png" alt="FULIF" width={92} height={28} priority />
          </a>
          <span className="text-[13px] text-[#6B7684]">{label}</span>
        </header>
        <main className="px-5">{children}</main>
      </div>
    </div>
  );
}

// 아래 초록 상자 — 「우리 동네 혜택, 매주 더 있어요」 + 「풀리프 앱에서 더 보기」
export function AppCta({ title, desc, button, path, target }) {
  return (
    <section className="mt-8 rounded-2xl bg-[#EEF7F1] px-5 py-5">
      <p className="text-[17px] font-bold">{title}</p>
      {desc && <p className="mt-1 text-[13px] text-[#6B7684]">{desc}</p>}
      <button
        type="button"
        onClick={() => openInApp(path, target)}
        className="mt-4 w-full rounded-xl bg-[#0E8A4F] py-3.5 text-[16px] font-bold text-white"
      >
        {button}
      </button>
    </section>
  );
}

export function Badge({ children, tone = 'gold' }) {
  const cls = {
    gold: 'bg-[#FFE7A8] text-[#8A5A00]',
    green: 'bg-[#E3F5EA] text-[#0E8A4F]',
    orange: 'bg-[#FFEDE0] text-[#E8590C]',
    sky: 'bg-[#E3F0FF] text-[#1C64D9]',
    red: 'bg-[#FDECEC] text-[#D93636]',
    blue: 'bg-[#E8F1FF] text-[#1B64DA]',
    gray: 'bg-[#F2F4F6] text-[#6B7684]',
  }[tone];
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-[12px] font-bold ${cls}`}>{children}</span>;
}

// 「풀리가 찾은 한 번 더」 — 「한 번 더」만 로고 U 파란색(#005DFC)
export function SeriesName({ className = '' }) {
  return (
    <span className={`font-bold text-[#0E8A4F] ${className}`}>
      풀리가 찾은 <span className="text-[#005DFC]">한 번 더</span>
    </span>
  );
}

export function NotFound({ text = '찾을 수 없는 소식이에요.' }) {
  return (
    <FoundShell>
      <p className="py-24 text-center text-[15px] text-[#6B7684]">{text}</p>
      <AppCta title="우리 동네 혜택, 매주 더 있어요" button="풀리프 앱에서 더 보기" path="/found" />
    </FoundShell>
  );
}
