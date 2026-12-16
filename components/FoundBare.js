// FOUND 「이 소식 보내기」 웹의 틀 — 사이트 머리 · 바닥글 안에서, 연재 기록(records)과 같은 결로(12-10).
//
// 12-07 첫 판은 앱 화면을 흉내 낸 맨 페이지(초록 버튼 · 노란 상자)였다. 사이트의 다른 페이지와
// 따로 놀아서(사용자 지적 12-10) 사이트 색(남색 글씨 · 파랑 #246BFE · 흰 카드 + 옅은 선)으로 맞췄다.
import Link from 'next/link';
import Icon from './Icon';
import { openInApp } from '../lib/found';

export function FoundShell({ children, label = '우리 동네 혜택', side }) {
  return (
    <div className="shared-story bg-[#F7F9FC] text-[#182638]">
      <div className="mx-auto max-w-[720px] px-5 pb-20 pt-8 md:pt-12">
        <div className="flex items-center justify-between gap-3 border-b-[2.5px] border-[#182638] pb-3.5">
          <Link href="/found-ai" className="text-[15px] font-extrabold">FOUND AI · {label}</Link>
          {side && <span className="text-[13px] text-[#8B95A1]">{side}</span>}
        </div>
        {children}
      </div>
    </div>
  );
}

// 흰 카드 + 옅은 선 — 연재 기록 페이지의 수치 카드와 같다
export function Card({ children, className = '' }) {
  return <section className={`rounded-[20px] border border-[#E5EAF1] bg-white ${className}`}>{children}</section>;
}

// 맨 위 파란 알약 — 연재 기록의 「연재 · 1회」와 같다
export function Label({ children }) {
  return <span className="mt-7 inline-flex h-[30px] items-center rounded-full bg-[#246BFE] px-3.5 text-[13px] font-extrabold text-white">{children}</span>;
}

// 아래 「앱에서 열기」 — 사이트 파란 버튼
export function AppCta({ title, desc, button, path, target }) {
  return (
    <Card className="mt-10 px-6 py-6">
      <p className="text-[18px] font-extrabold tracking-[-0.03em]">{title}</p>
      {desc && <p className="mt-1.5 text-[14px] text-[#4E5968]">{desc}</p>}
      <button type="button" onClick={() => openInApp(path, target)} className="btn-primary mt-5 w-full">
        {button} <Icon name="arrow_forward" size={18} />
      </button>
    </Card>
  );
}

export function Badge({ children, tone = 'blue' }) {
  const cls = {
    gold: 'bg-[#FFF4D6] text-[#B26A00]',
    green: 'bg-[#E6F7EF] text-[#00875F]',
    orange: 'bg-[#FFF0E1] text-[#C46A00]',
    sky: 'bg-[#ECF3FF] text-[#246BFE]',
    red: 'bg-[#FDECEC] text-[#E5484D]',
    blue: 'bg-[#ECF3FF] text-[#246BFE]',
    gray: 'bg-[#F2F4F6] text-[#4E5968]',
  }[tone];
  return <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[12px] font-bold ${cls}`}>{children}</span>;
}

// 「풀리가 찾은 한 번 더」 — 「한 번 더」만 파랑
export function SeriesName({ className = '' }) {
  return (
    <span className={`font-extrabold ${className}`}>
      풀리가 찾은 <span className="text-[#246BFE]">한 번 더</span>
    </span>
  );
}

export function NotFound({ text = '찾을 수 없는 소식이에요.' }) {
  return (
    <FoundShell>
      <p className="py-24 text-center text-[15px] text-[#4E5968]">{text}</p>
      <AppCta title="우리 동네 혜택, 매주 더 있어요" button="풀리프 앱에서 더 보기" path="/found" />
    </FoundShell>
  );
}
