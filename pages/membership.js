import Link from 'next/link';
import Seo from '../components/Seo';
import Icon from '../components/Icon';
import { Section, SectionHead, Faq, Fine } from '../components/ui';
import { ClosingCTA } from '../components/SubpageDesign';
import { MembershipOpening } from '../components/PageScenes';
import { SectionNav } from '../components/Edition';
import StoreCta from '../components/StoreCta';
import MemberPlans from '../components/MemberPlans';

// 12-23 시즌 1 · 12-22 앱 수정 총정리 기준 — 앱 구독 관리 「월간 · 연간 공통 혜택」과 같게.
// 낙첨 번호 등록 · 경품 응모 · 챔피언십은 모든 회원이 같다(12-17 · 12-23).
const BENEFITS = [
  ['ONE MORE · 기부 · 오늘의 한 표', '✓', '✓'],
  ['FOUND AI · 넘버 센스 · 브랜드 센스', '✓', '✓'],
  ['넘버 센스 다시 도전', '5P', '무료'],
  ['한 회차 낙첨 번호 등록', '20세트', '20세트'],
  ['챔피언십 참여 · 시즌 · 분기 시상', '10세트', '10세트', '누구나 회차당 10세트, 같은 조건으로 참여해요', '/championship'],
  ['매 회차 풀리프 제공 번호', '2세트', '10세트'],
  ['구독 감사 포인트', '–', '500P', 'FULIF+ 결제한 달마다 구독 감사 500P'],
  ['광고 보고 포인트 받기', '하루 5회', '하루 10회', '낙첨 번호 등록 때 보는 광고는 이 횟수에 들어가지 않아요'],
  // 12-31 내 포인트 · 행운 건네기 13 — 그대로 + 한 줄(행운의 정원 300P)
  ['브랜드데이 쿠폰 · 제품 교환', '4,500P', '3,600P', ['FULIF+는 20% 적은 포인트로 교환 · 1,500원 쿠폰 기준', '행운의 정원에서 300P로 행운을 건넬 수도 있어요 (FULIF 회원 · 한 달에 한 번)']],
  ['럭키 스코어 이용', '–', '✓'],
  ['구독 회원 전용 월간 리포트', '–', '✓', '럭키 스코어 흐름, 넘버 센스 기록, 포인트 · 기부 내역, 그리고 나의 ONE MORE 지수까지'],
  ['FOUND 생활권 저장', '1곳', '2곳', '집 · 자주 가는 곳, 두 곳의 새 혜택을 함께 찾아 드려요'],
  // 12-28 1월 11일 오픈 적용안 W3 — 끝은 쌓이는 것(활동 포인트) → 전용 공간(디지털관) → 공정함(응모권 확률)
  ['활동 포인트', '기본', '1.2배', '창립 회원(1월 31일까지 연간으로 시작)은 1년간 1.5배'],
  // 12-31 내 포인트 · 행운 건네기 13 — FULIF 「월 1회 · 300P」 / FULIF+ 「매주 무료」
  ['FULIF+ 디지털관 · 행운의 정원', '월 1회 · 300P', '매주 무료', '1월 31일까지는 모든 회원 무료'],
  ['응모권 1개의 확률', '같아요', '같아요'],
];

// 체크 · 줄표는 그림이라 화면낭독기가 읽지 못한다 — 숨긴 글자로 「제공」 · 「미제공」을 함께 둔다(QA-17)
const mark = (v) => v === '✓' ? <><Icon name="check" size={20} /><span className="sr-only">제공</span></>
  : v === '–' ? <><span aria-hidden="true">–</span><span className="sr-only">미제공</span></> : v;

// 구성은 컴팩트 최종본 v3(2026-10-14) 멤버십 장 — 요금 · 혜택 · 첫 달 무료 · 해지 · 마무리
export default function Membership() {
  return <div className="product-page membership-product">
    <Seo title="멤버십 FULIF+" description="월 4,900원 · 연 49,000원으로 풀리프를 더 알차게. 첫 달은 무료로 써보고 결정하세요. 월간 · 연간 모두 활동할 때마다 포인트 1.2배. 창립 회원은 2027.1.31까지." />
    <MembershipOpening />
    <SectionNav label="멤버십 페이지 탐색" items={[["plans","요금"],["member-benefits","FULIF+ 혜택"],["trial","첫 달 무료"],["cancel","해지 · 궁금한 점"]]} />
    <MemberPlans id="plans" className="member-single-plan" />
    <Section id="member-benefits">
      <SectionHead title={'FULIF+가 되면\n이렇게 달라져요'} />
      <div className="member-compare mt-10 overflow-hidden rounded-3xl bg-panel"><table className="w-full text-[15px]"><caption className="sr-only">FULIF 등록 회원과 FULIF+ 구독 회원 기능 비교</caption><thead><tr className="border-b border-hair"><th scope="col" className="px-5 py-4 text-left font-semibold text-muted"><span className="sr-only">기능</span></th><th scope="col" className="whitespace-nowrap px-3 py-4 text-center"><p className="font-bold">FULIF</p><p className="text-[13px] font-medium text-dim">등록 회원</p></th><th scope="col" className="is-plus whitespace-nowrap px-3 py-4 text-center text-blue"><p className="font-bold">FULIF+</p><p className="text-[13px] font-medium">구독 회원</p></th></tr></thead><tbody>{BENEFITS.map(([label,a,b,sub,href],i)=><tr key={label} className={`border-b border-hair last:border-0 ${i % 2 === 0 ? 'is-highlight' : ''}`}><th scope="row" className="px-5 py-3.5 text-left font-medium">{label}{sub && (Array.isArray(sub) ? sub : [sub]).map((x) => <small key={x}>{x}</small>)}{href && <Link href={href} className="member-row-link">챔피언십 자세히 보기 ›</Link>}</th><td className="px-3 py-3.5 text-center text-sub">{mark(a)}</td><td className="is-plus px-3 py-3.5 text-center font-semibold text-blue">{mark(b)}</td></tr>)}</tbody></table></div>
      <Fine className="mt-4">FULIF+ 혜택은 계속 늘어나요.</Fine>
    </Section>
    <Section tone="gray" id="trial">
      <SectionHead title={'첫 달 무료,\n이렇게 진행돼요'} lead="언제 무엇이 결제되는지, 미리 다 알려드려요." />
      <ol className="trial-timeline">{[
        ['시작한 날','오늘은 0원','FULIF+ 혜택을 바로 모두 써요.'],
        ['체험 끝나기 3일 전','미리 알려드려요','결제 날짜와 금액을 알림으로 보내드려요. 이때 연간으로 바꿀 수도 있어요.'],
        ['체험 끝나는 날','매월 4,900원 자동 결제','그 전에 해지하면 결제되지 않아요.'],
      ].map(([when,title,desc])=><li className="reveal" key={when}><span>{when}</span><h3>{title}</h3><p>{desc}</p></li>)}</ol>
    </Section>
    <Section id="cancel"><div className="sub-faq-grid"><div><SectionHead title={'해지는 언제든,\n쌓은 건 그대로'} lead="Google Play · App Store 구독 관리에서 언제든 해지할 수 있어요. 이번 결제 기간이 끝날 때까지 혜택은 그대로이고, 모은 포인트와 이번 시즌 챔피언십 점수도 남아요." /><Fine className="mt-5">풀리프 계정을 삭제해도 구독은 자동으로 해지되지 않아요. 먼저 구독을 해지해 주세요.</Fine></div><Faq items={[
      {q:'FULIF+면 경품 추첨에 더 유리한가요?',a:'아니요. 응모권 1개의 확률도, 한 회차에 등록할 수 있는 낙첨 번호(20세트)도, 챔피언십(회차당 10세트)도 모든 회원이 같아요.'},
      {q:'무료 체험을 다시 받을 수 있나요?',a:'한 번만 받을 수 있어요. 이미 받으셨다면 첫 달부터 월 4,900원으로 시작해요.'},
      {q:'포인트로 구독할 수 있나요?',a:'아니요. 포인트는 결제 · 구독과 연결되지 않아요.'},
    ]} /></div></Section>
    <ClosingCTA title={<>한 달은 무료로,<br />천천히 결정하세요</>} mascot="/mascot/v3/fuli-joy.jpg" mascotAlt="활짝 웃는 풀리"><StoreCta className="mt-7" /></ClosingCTA>
  </div>;
}
