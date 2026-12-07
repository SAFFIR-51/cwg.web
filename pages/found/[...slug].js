// FOUND 「이 소식 보내기」 웹 — 소식 한 장 · 한눈에 · 업종 목록(2026-12-07 적용안 9)
//
//   /found/1212              놓치면 아까운 하나(소식 한 장)
//   /found/myeongil?w=…      이번 주 {동} 한눈에 — 보낸 주(w)가 지났으면 「지난주 소식이에요」
//   /found/myeongil/cvs      업종 목록(gas · cvs · culture · movie · free)
//
// 보기 전용 — 로그인 · 쿠폰 등록 · 응모 없음. 홈페이지 메뉴에는 없다. 앱이 있으면 같은 화면으로.
import { useEffect } from 'react';
import Seo from '../../components/Seo';
import { AppCta, Badge, FoundShell, NotFound } from '../../components/FoundBare';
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
FoundPage.bare = true;

function useOpen(type, key) {
  useEffect(() => {
    if (key) logEvent('OPEN', type, key);
  }, [type, key]);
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
  return (
    <>
      <Seo title={pickHeadline(item)} description={pickSubline(item) || '풀리가 찾은 우리 동네 혜택'} image={og} />
      <FoundShell>
        <section className="rounded-2xl bg-[#FFF6DC] px-5 py-5">
          <Badge>이번 주 놓치면 아까운 하나</Badge>
          <h1 className="mt-3 text-[24px] font-extrabold leading-snug">{gas && item.price ? pickHeadline(item) : item.title}</h1>
          {!gas && (item.valid_from || item.valid_until) && (
            <p className="mt-1 text-[16px]">{md(item.valid_from || item.valid_until)}{item.district ? ` · ${item.district}` : ''}</p>
          )}
          {pickSubline(item) && <p className="mt-1 text-[14px] text-[#6B7684]">{pickSubline(item)}</p>}
          <p className="mt-3 text-[12px] font-semibold text-[#8A5A00]">풀리가 찾은 우리 동네 혜택</p>
        </section>

        {item.closed && (
          <p className="mt-4 rounded-xl bg-[#FDECEC] px-4 py-3 text-[14px] font-bold text-[#D93636]">마감됐어요</p>
        )}

        <dl className="mt-5 space-y-3">
          {rows.map(([k, v]) => (
            <div key={k} className="flex gap-6 text-[15px]">
              <dt className="w-10 shrink-0 text-[#8B95A1]">{k}</dt>
              <dd className="font-medium">{v}</dd>
            </div>
          ))}
        </dl>

        {!item.closed && item.link_url && (
          <a href={item.link_url} target="_blank" rel="noreferrer"
            className="mt-6 block rounded-xl bg-[#1B64DA] py-3.5 text-center text-[16px] font-bold text-white">
            신청하러 가기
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
  if (w?.cvs) rows.push({ cat: 'cvs', name: '편의점', badge: w.cvs.level === 'MANY' ? ['많아요', 'blue'] : ['보통', 'gray'], line: `1+1 · 2+1 음료가 ${w.cvs.drinks}개 나왔어요` });
  if (w?.culture?.free) rows.push({ cat: 'culture', name: '문화·전시', badge: [`무료 ${w.culture.free}`, 'gold'], line: `무료로 즐길 수 있는 것이 ${w.culture.free}개 있어요` });
  if (w?.movie?.count) {
    const soon = w.movie.ending_this_week > 0;
    rows.push({ cat: 'movie', name: '영화관', badge: soon ? ['곧 마감', 'red'] : [`진행 중 ${w.movie.count}`, 'gray'], line: soon ? '이벤트가 이번 주에 끝나요. 서두르세요' : `이벤트 ${w.movie.count}개가 진행 중이에요` });
  }
  const summary = rows.map((r) => `${r.name} ${r.badge ? r.badge[0].replace(/ [↓↑]/, '') : ''}`.trim()).join(' · ');

  return (
    <>
      <Seo title={`이번 주 ${label} 한눈에`} description={summary || '풀리가 정리한 이번 주 우리 동네 생활 혜택'} image={og} />
      <FoundShell>
        {!data.is_current_week && (
          <div className="mb-4 flex items-center justify-between rounded-xl bg-[#F2F4F6] px-4 py-3 text-[14px]">
            <span className="font-semibold">지난주 소식이에요</span>
            <a href={`/found/${slug}`} className="font-bold text-[#1B64DA]">이번 주 보기 ›</a>
          </div>
        )}
        <h1 className="text-[22px] font-extrabold">이번 주 {label} 한눈에</h1>
        {w && <p className="mt-1 text-[13px] text-[#8B95A1]">{weekLabel(w)} · 풀리가 정리했어요</p>}

        {fuel && (
          <section className="mt-4 rounded-xl bg-[#EEF4FF] px-4 py-4">
            <span className="rounded-full bg-[#1B64DA] px-2.5 py-0.5 text-[12px] font-bold text-white">오늘 · {md(fuel.day, false)} 기준</span>
            {fuel.big ? (
              <>
                <p className="mt-2 text-[15px]">{label} 근처에서도 휘발유 가득 넣으면</p>
                <p className="text-[18px] font-extrabold text-[#1B64DA]">최대 {won(fuel.diff)}원 차이 나요</p>
              </>
            ) : (
              <p className="mt-2 text-[15px] font-bold">오늘은 {label} 어디서 넣어도 비슷해요</p>
            )}
            <p className="mt-1 text-right text-[11px] text-[#8B95A1]">{fuel.liters}L 기준 · 매일 아침 새로</p>
          </section>
        )}

        <ul className="mt-2 divide-y divide-[#EEF0F3]">
          {rows.map((r) => (
            <li key={r.cat}>
              <a href={`/found/${slug}/${r.cat}`} className="flex items-center justify-between py-4">
                <span>
                  <span className="text-[16px] font-extrabold">{r.name}</span>{' '}
                  {r.badge && <Badge tone={r.badge[1]}>{r.badge[0]}</Badge>}
                  <span className="mt-1 block text-[14px] text-[#6B7684]">{r.line}</span>
                </span>
                <span className="text-[#B0B8C1]">›</span>
              </a>
            </li>
          ))}
        </ul>

        {w?.free_total > 0 && (
          <a href={`/found/${slug}/free`} className="mt-2 flex items-center justify-between rounded-xl bg-[#FFF6DC] px-4 py-3.5 text-[14px] font-bold text-[#8A5A00]">
            <span>이번 주 {label}에서 무료로 즐길 수 있는 것</span>
            <span>{w.free_total} ›</span>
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
  const title = cat === 'cvs' ? '편의점 · 이번 주 1+1 · 2+1' : cat === 'free' ? `이번 주 ${label} 무료` : `${name} · 이번 주`;
  const sub = cat === 'cvs' ? `${label} · 음료 ${data.count}개` : `${label} · ${data.count}개`;
  const shown = data.items.slice(0, 30);
  const appCat = { gas: 'gas', cvs: 'cvs', culture: 'culture', movie: 'movie', free: 'culture' }[cat];
  return (
    <>
      <Seo title={`${label} ${title}`} description={sub} />
      <FoundShell>
        <a href={`/found/${slug}`} className="text-[13px] text-[#6B7684]">‹ {label} 한눈에</a>
        <h1 className="mt-2 text-[22px] font-extrabold">{title}</h1>
        <p className="mt-1 text-[13px] text-[#8B95A1]">{sub}</p>
        {shown.length === 0 ? (
          <p className="py-16 text-center text-[14px] text-[#8B95A1]">이번 주에는 아직 없어요.</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {shown.map((b) => (
              <li key={b.benefit_id} className={`flex items-center gap-3 rounded-xl bg-[#F7F8FA] px-4 py-3 ${b.closed ? 'opacity-50' : ''}`}>
                {b.discount_text && (
                  <span className="shrink-0 rounded-lg bg-[#E8F1FF] px-2 py-1 text-[12px] font-bold text-[#1B64DA]">{b.discount_text}</span>
                )}
                <span className="min-w-0">
                  <span className="block truncate text-[15px] font-semibold">{b.title}</span>
                  <span className="block truncate text-[12px] text-[#8B95A1]">
                    {[b.brand, b.valid_until && (b.closed ? '마감됐어요' : `${md(b.valid_until)}까지`)].filter(Boolean).join(' · ')}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
        {data.count > shown.length && <p className="mt-2 text-center text-[13px] text-[#8B95A1]">… {data.count - shown.length}개 더</p>}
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
