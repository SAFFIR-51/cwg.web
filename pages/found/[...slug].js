// FOUND 「이 소식 보내기」 웹 — 소식 한 장 · 한눈에 · 업종 목록(2026-12-07 적용안 9)
//
//   /found/1212              놓치면 아까운 하나(소식 한 장)
//   /found/myeongil?w=…      이번 주 {동} 한눈에 — 보낸 주(w)가 지났으면 「지난주 소식이에요」
//   /found/myeongil/cvs      업종 목록(gas · cvs · culture · movie · free)
//
// 보기 전용 — 로그인 · 쿠폰 등록 · 응모 없음. 홈페이지 메뉴에는 없다. 앱이 있으면 같은 화면으로.
// 사이트 머리 · 바닥글 안에서 연재 기록과 같은 결로 보인다(12-10, 맨 페이지였던 것을 바꿈).
import { useEffect } from 'react';
import Seo from '../../components/Seo';
import Icon from '../../components/Icon';
import { AppCta, Badge, Card, FoundShell, Label, NotFound } from '../../components/FoundBare';
import { CAT_LABEL, apiGet, logEvent, md, pickHeadline, pickSubline, weekLabel, won } from '../../lib/found';

export async function getServerSideProps({ params, query, res }) {
  const seg = params.slug || [];
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
  if (seg.length === 1 && /^\d+$/.test(seg[0])) {
    const item = await apiGet(`/api/v1/public/found/item/${seg[0]}`);
    return { props: { kind: 'item', item: item || null } };
  }
  if (seg.length === 1) {
    const w = typeof query.w === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(query.w) ? query.w : '';
    const area = await apiGet(`/api/v1/public/found/area/${encodeURIComponent(seg[0])}${w ? `?w=${w}` : ''}`);
    return { props: { kind: 'area', area: area || null, slug: seg[0] } };
  }
  if (seg.length === 2) {
    const list = await apiGet(`/api/v1/public/found/area/${encodeURIComponent(seg[0])}/${encodeURIComponent(seg[1])}`);
    return { props: { kind: 'list', list: list || null, slug: seg[0], cat: seg[1] } };
  }
  return { notFound: true };
}

export default function FoundPage(props) {
  if (props.kind === 'item') return <ItemPage item={props.item} />;
  if (props.kind === 'area') return <AreaPage data={props.area} slug={props.slug} />;
  return <ListPage data={props.list} slug={props.slug} cat={props.cat} />;
}

function useOpen(type, key) {
  useEffect(() => {
    if (key) logEvent('OPEN', type, key);
  }, [type, key]);
}

// 행 — 왼쪽 회색 원 아이콘 · 제목 · 한 줄 · 오른쪽 화살표
function Row({ href, icon, title, badge, line, first }) {
  return (
    <a href={href} className={`flex items-center gap-3.5 py-4 ${first ? '' : 'border-t border-[#EEF1F5]'}`}>
      {icon && (
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#F2F4F6] text-[#4E5968]">
          <Icon name={icon} size={20} />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span className="text-[16px] font-bold">{title}</span>
          {badge}
        </span>
        {line && <span className="mt-0.5 block text-[14px] text-[#4E5968]">{line}</span>}
      </span>
      <span className="text-[#B0B8C1]"><Icon name="chevron_right" size={20} /></span>
    </a>
  );
}

// ── 소식 한 장 ─────────────────────────────────────────────

function ItemPage({ item }) {
  useOpen('PICK', item?.benefit_id);
  if (!item) return <NotFound />;
  const gas = item.reason === 'GAS' || item.category === 'GAS';
  const rows = [
    !gas && item.valid_from && ['일시', md(item.valid_from)],
    (item.address || (gas && item.brand)) && ['장소', item.address || item.brand],
    !gas && item.valid_until && ['신청', `${md(item.valid_until)}까지${item.audience ? `, ${item.audience}` : ''}`],
    item.source_label && ['출처', item.source_label],
  ].filter(Boolean);
  const og = `/api/og/found?type=pick&id=${item.benefit_id}`;
  const when = !gas && (item.valid_from || item.valid_until);
  return (
    <>
      <Seo title={pickHeadline(item)} description={pickSubline(item) || '풀리가 찾은 우리 동네 혜택'} image={og} />
      <FoundShell side={item.dong || item.district}>
        <Label>이번 주 놓치면 아까운 하나</Label>
        <h1 className="mt-4 text-[30px] font-extrabold leading-[1.25] tracking-[-0.05em] md:text-[38px]">
          {gas && item.price ? pickHeadline(item) : item.title}
        </h1>
        {when && <p className="mt-3 text-[17px] font-bold text-[#246BFE]">{md(when)}</p>}
        {pickSubline(item) && <p className="mt-1 text-[16px] text-[#4E5968]">{pickSubline(item)}</p>}

        {item.closed && (
          <p className="mt-5 rounded-xl bg-[#FDECEC] px-4 py-3 text-[14px] font-bold text-[#E5484D]">마감됐어요</p>
        )}

        {rows.length > 0 && (
          <Card className="mt-7 px-5">
            <dl>
              {rows.map(([k, v], i) => (
                <div key={k} className={`flex gap-6 py-4 text-[15px] ${i ? 'border-t border-[#EEF1F5]' : ''}`}>
                  <dt className="w-10 shrink-0 text-[#8B95A1]">{k}</dt>
                  <dd className="font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
          </Card>
        )}

        {!item.closed && item.link_url && (
          <a href={item.link_url} target="_blank" rel="noreferrer" className="btn-primary mt-6 w-full">
            신청하러 가기 <Icon name="arrow_outward" size={18} />
          </a>
        )}

        <AppCta
          title="우리 동네 혜택, 매주 더 있어요"
          desc={`${item.dong || item.district || '우리 동네'} 한눈에 · 기간 지난 쿠폰 · 경품 추첨`}
          button="풀리프 앱에서 더 보기"
          path={`/found/${item.benefit_id}`}
          target={{ type: 'PICK', key: item.benefit_id }}
        />
      </FoundShell>
    </>
  );
}

// ── 이번 주 {동} 한눈에 ─────────────────────────────────────

const CAT_ICON = { gas: 'local_gas_station', cvs: 'storefront', culture: 'music_note', movie: 'confirmation_number' };

function AreaPage({ data, slug }) {
  useOpen('AREA', slug);
  if (!data || !data.area) return <NotFound />;
  const a = data.area;
  const w = data.weekly;
  const fuel = data.fuel_box;
  const label = a.label;
  const og = `/api/og/found?type=area&slug=${slug}&w=${data.week_start}`;
  const rows = [];
  if (w?.fuel) {
    const t = w.fuel.trend;
    rows.push({
      cat: 'gas', name: '주유',
      badge: t === 'DOWN' ? ['내렸어요 ↓', 'green'] : t === 'UP' ? ['올랐어요 ↑', 'red'] : t === 'SAME' ? ['그대로', 'gray'] : null,
      line: t === 'DOWN' ? `지난주보다 평균 ${Math.abs(w.fuel.delta)}원 내렸어요`
        : t === 'UP' ? `지난주보다 평균 ${Math.abs(w.fuel.delta)}원 올랐어요`
          : t === 'SAME' ? '지난주와 비슷해요' : `이번 주 평균 ${won(w.fuel.avg)}원이에요`,
    });
  }
  // 편의점 행사는 달 단위다(12-10) — 「이번 달」
  if (w?.cvs) rows.push({ cat: 'cvs', name: '편의점', badge: w.cvs.level === 'MANY' ? ['많아요', 'blue'] : ['보통', 'gray'], line: `이번 달 1+1 · 2+1 음료가 ${w.cvs.drinks}개 있어요` });
  if (w?.culture?.free) rows.push({ cat: 'culture', name: '문화·전시', badge: [`무료 ${w.culture.free}`, 'gold'], line: `무료로 즐길 수 있는 것이 ${w.culture.free}개 있어요` });
  if (w?.movie?.count) {
    const soon = w.movie.ending_this_week > 0;
    rows.push({ cat: 'movie', name: '영화관', badge: soon ? ['곧 마감', 'red'] : [`진행 중 ${w.movie.count}`, 'gray'], line: soon ? '이벤트가 이번 주에 끝나요. 서두르세요' : `이벤트 ${w.movie.count}개가 진행 중이에요` });
  }
  const summary = rows.map((r) => `${r.name} ${r.badge ? r.badge[0].replace(/ [↓↑]/, '') : ''}`.trim()).join(' · ');

  return (
    <>
      <Seo title={`이번 주 ${label} 한눈에`} description={summary || '풀리가 정리한 이번 주 우리 동네 생활 혜택'} image={og} />
      <FoundShell side={w ? weekLabel(w) : undefined}>
        {!data.is_current_week && (
          <div className="mt-6 flex items-center justify-between rounded-xl bg-[#ECF3FF] px-4 py-3 text-[14px]">
            <span className="font-semibold">지난주 소식이에요</span>
            <a href={`/found/${slug}`} className="font-bold text-[#246BFE]">이번 주 보기 ›</a>
          </div>
        )}
        <h1 className="mt-7 text-[30px] font-extrabold leading-[1.25] tracking-[-0.05em] md:text-[38px]">이번 주 {label} 한눈에</h1>
        <p className="mt-2 text-[15px] text-[#4E5968]">{w ? `${weekLabel(w)} · ` : ''}풀리가 정리했어요</p>

        {fuel && (
          <Card className="mt-7 px-6 py-5">
            <Badge>오늘 · {md(fuel.day, false)} 기준</Badge>
            {fuel.big ? (
              <>
                <p className="mt-3 text-[15px] text-[#4E5968]">{label} 근처에서도 휘발유 가득 넣으면</p>
                <p className="mt-0.5 text-[26px] font-extrabold tracking-[-0.04em] text-[#246BFE]">최대 {won(fuel.diff)}원 차이 나요</p>
              </>
            ) : (
              <p className="mt-3 text-[17px] font-bold">오늘은 {label} 어디서 넣어도 비슷해요</p>
            )}
            <p className="mt-2 text-[12px] text-[#8B95A1]">{fuel.liters}L 기준 · 매일 아침 새로</p>
          </Card>
        )}

        {rows.length > 0 && (
          <Card className="mt-3 px-5">
            {rows.map((r, i) => (
              <Row key={r.cat} first={i === 0} href={`/found/${slug}/${r.cat}`} icon={CAT_ICON[r.cat]} title={r.name}
                badge={r.badge && <Badge tone={r.badge[1]}>{r.badge[0]}</Badge>} line={r.line} />
            ))}
          </Card>
        )}

        {w?.free_total > 0 && (
          <a href={`/found/${slug}/free`} className="mt-3 flex items-center justify-between rounded-[20px] border border-[#E5EAF1] bg-white px-5 py-4 text-[15px] font-semibold">
            <span>이번 주 {label}에서 무료로 즐길 수 있는 것</span>
            <span className="flex items-center font-extrabold text-[#246BFE]">{w.free_total}<span className="text-[#B0B8C1]"><Icon name="chevron_right" size={20} /></span></span>
          </a>
        )}

        <AppCta
          title="우리 동네는 어떨까요?"
          desc="관심 지역을 바꾸면 우리 동네 한눈에가 나와요"
          button="풀리프 앱에서 우리 동네 보기"
          path="/found"
          target={{ type: 'AREA', key: slug }}
        />
      </FoundShell>
    </>
  );
}

// ── 업종 목록 ──────────────────────────────────────────────

function ListPage({ data, slug, cat }) {
  useOpen('CATEGORY', `${slug}/${cat}`);
  if (!data || !data.area) return <NotFound />;
  const label = data.area.label;
  const name = CAT_LABEL[cat] || '';
  const count = data.count ?? data.items?.length ?? 0;
  // 편의점 1+1 · 2+1 은 달마다 바뀐다(12-10) — 「이번 주」가 아니라 「이번 달」
  const title = cat === 'cvs' ? '편의점 · 이번 달 1+1 · 2+1' : cat === 'free' ? `이번 주 ${label} 무료` : `${name} · 이번 주`;
  const sub = cat === 'cvs' ? `${label} · 음료 ${count}개 · 이달 말까지` : `${label} · ${count}개`;
  const shown = (data.items || []).slice(0, 30);
  const appCat = { gas: 'gas', cvs: 'cvs', culture: 'culture', movie: 'movie', free: 'culture' }[cat];
  return (
    <>
      <Seo title={`${label} ${title}`} description={sub} />
      <FoundShell>
        <a href={`/found/${slug}`} className="mt-6 inline-flex items-center text-[14px] font-semibold text-[#4E5968]">
          <Icon name="chevron_left" size={18} />{label} 한눈에
        </a>
        <h1 className="mt-3 text-[30px] font-extrabold leading-[1.25] tracking-[-0.05em] md:text-[38px]">{title}</h1>
        <p className="mt-2 text-[15px] text-[#4E5968]">{sub}</p>
        {shown.length === 0 ? (
          <p className="py-16 text-center text-[15px] text-[#8B95A1]">{cat === 'cvs' ? '이번 달에는 아직 없어요.' : '이번 주에는 아직 없어요.'}</p>
        ) : (
          <Card className="mt-7 px-5">
            <ul>
              {shown.map((b, i) => (
                <li key={b.benefit_id} className={`flex items-center gap-3.5 py-4 ${i ? 'border-t border-[#EEF1F5]' : ''} ${b.closed ? 'opacity-50' : ''}`}>
                  {b.discount_text && (
                    <span className="grid h-10 min-w-[44px] shrink-0 place-items-center rounded-xl bg-[#ECF3FF] px-2 text-[13px] font-extrabold text-[#246BFE]">{b.discount_text}</span>
                  )}
                  <span className="min-w-0">
                    <span className="block truncate text-[16px] font-bold">{b.title}</span>
                    <span className="mt-0.5 block truncate text-[13px] text-[#8B95A1]">
                      {[b.brand, b.valid_until && (b.closed ? '마감됐어요' : `${md(b.valid_until)}까지`)].filter(Boolean).join(' · ')}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        )}
        {count > shown.length && <p className="mt-3 text-center text-[13px] text-[#8B95A1]">… {count - shown.length}개 더</p>}
        <AppCta
          title="마음에 드는 행사, 놓치지 마세요"
          desc="저장해 두면 끝나기 전에 알려 드려요"
          button="풀리프 앱에서 저장하기"
          path={`/found/${slug}/${appCat}`}
          target={{ type: 'CATEGORY', key: `${slug}/${cat}` }}
        />
      </FoundShell>
    </>
  );
}
