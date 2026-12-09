// 「풀리가 찾은 한 번 더」 웹 보기(2026-12-07 적용안 ⑥ · 9) — fulif.io/one-more/3 (월 · 수 · 금, 12-08 Final)
//
// 카드 편은 넘겨 보고, 영상 편은 소리 없이 시작(「눌러서 소리 켜기」). 공식 바로 가기는 마지막 장 ·
// 영상 끝난 뒤에. 아래 「다른 편도 짧게 볼 수 있어요」 · 「풀리프 앱에서 더 보기」.
import { useEffect, useRef, useState } from 'react';
import Seo from '../../components/Seo';
import { AppCta, Badge, FoundShell, NotFound, SeriesName } from '../../components/FoundBare';
import { SERIES_KIND, apiGet, buttonHref, kstDay, logEvent, md, media } from '../../lib/found';

export async function getServerSideProps({ params, res }) {
  const vol = parseInt(params.vol, 10);
  if (!vol) return { notFound: true };
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
  const [item, list] = await Promise.all([
    apiGet(`/api/v1/public/found/series/${vol}`),
    apiGet('/api/v1/public/found/series?limit=6'),
  ]);
  return { props: { item: item || null, others: (list?.items || []).filter((x) => x.vol !== vol).slice(0, 2) } };
}

const KIND_TONE = { TIP: 'green', PERSON: 'orange', FIND: 'sky' };

export default function OneMorePage({ item, others }) {
  const [page, setPage] = useState(0);
  const [ended, setEnded] = useState(false);
  const [muted, setMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const video = useRef(null);
  const track = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    if (item) logEvent('OPEN', 'SERIES', item.vol);
  }, [item]);

  if (!item) return <NotFound text="아직 공개되지 않았거나 내려간 편이에요." />;

  const isVideo = item.format === 'VIDEO';
  const cards = item.cards || [];
  const reached = isVideo ? ended : page >= cards.length - 1;
  const date = item.publish_at ? md(kstDay(item.publish_at)) : '';

  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    setPage(Math.round(el.scrollLeft / el.clientWidth));
  };

  return (
    <>
      <Seo title={`${item.title} · 풀리가 찾은 한 번 더`} description={(item.summary || '').replace(/\n/g, ' ')} image={media(item.poster_url) || undefined} />
      <FoundShell label="풀리가 찾은 한 번 더">
        {isVideo ? (
          <div className="relative overflow-hidden rounded-2xl bg-black">
            <video
              ref={video}
              src={media(item.video_url)}
              poster={media(item.poster_url) || undefined}
              className="block w-full"
              playsInline
              autoPlay
              muted={muted}
              preload="metadata"
              onPlay={() => {
                if (!started.current) {
                  started.current = true;
                  logEvent('VIDEO_START', 'SERIES', item.vol);
                }
              }}
              onTimeUpdate={(e) => setProgress(e.currentTarget.currentTime / (e.currentTarget.duration || 1))}
              onEnded={() => {
                setEnded(true);
                logEvent('VIDEO_END', 'SERIES', item.vol);
              }}
              onClick={(e) => (e.currentTarget.paused ? e.currentTarget.play() : e.currentTarget.pause())}
            />
            {muted && (
              <button type="button" onClick={() => { setMuted(false); video.current?.play(); }}
                className="absolute bottom-4 right-3 rounded-full bg-black/60 px-3 py-1.5 text-[13px] text-white">
                🔇 눌러서 소리 켜기
              </button>
            )}
            <div className="absolute inset-x-0 bottom-0 h-1 bg-white/20">
              <div className="h-full bg-[#0E8A4F]" style={{ width: `${Math.min(100, progress * 100)}%` }} />
            </div>
          </div>
        ) : (
          <>
            <div ref={track} onScroll={onScroll} className="flex snap-x snap-mandatory overflow-x-auto rounded-2xl [scrollbar-width:none]">
              {cards.map((c, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={c} src={media(c)} alt={`${item.title} ${i + 1}/${cards.length}`} className="w-full shrink-0 snap-center" />
              ))}
            </div>
            <div className="mt-3 flex justify-center gap-2">
              {cards.map((c, i) => (
                <span key={c} className={`h-2 w-2 rounded-full ${i === page ? 'bg-[#0E8A4F]' : 'bg-[#D1D6DB]'}`} />
              ))}
            </div>
          </>
        )}

        <div className="mt-4 flex items-center gap-2">
          <Badge tone={KIND_TONE[item.kind]}>{SERIES_KIND[item.kind]}</Badge>
          <span className="text-[13px] text-[#8B95A1]">Vol.{item.vol} · {date}</span>
        </div>
        <h1 className="mt-2 text-[22px] font-extrabold">{item.title}</h1>
        {item.source_text && <p className="mt-1 text-[12px] text-[#8B95A1]">{item.source_text}</p>}

        {reached && item.buttons?.length > 0 && (
          <div className="mt-5 space-y-2.5">
            {item.buttons.map((b, i) => (
              <a key={b.url} href={b.url} target="_blank" rel="noreferrer"
                onClick={(e) => { const h = buttonHref(b); if (h !== b.url) { e.preventDefault(); window.open(h, '_blank'); } }}
                className={`block rounded-xl border-2 border-[#1B64DA] py-3.5 text-center text-[16px] font-bold ${i === 0 ? 'bg-[#1B64DA] text-white' : 'text-[#1B64DA]'}`}>
                {b.label} ›
              </a>
            ))}
          </div>
        )}
        {!reached && item.buttons?.length > 0 && (
          <p className="mt-4 text-center text-[13px] text-[#8B95A1]">
            {isVideo ? '영상이 끝나면 공식 바로 가기가 보여요' : '마지막 장을 넘기면 공식 바로 가기가 보여요'}
          </p>
        )}

        <section className="mt-8">
          <p className="text-[16px] font-bold">다른 편도 짧게 볼 수 있어요</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {others.map((o) => (
              <a key={o.vol} href={`/one-more/${o.vol}`} className="truncate rounded-xl bg-[#F2F4F6] px-3 py-3 text-center text-[14px]">
                Vol.{o.vol} {o.title}
              </a>
            ))}
            <button type="button" onClick={() => import('../../lib/found').then((m) => m.openInApp('/one-more', { type: 'SERIES', key: item.vol }))}
              className="rounded-xl bg-[#F2F4F6] px-3 py-3 text-[14px]">
              전체 보기
            </button>
          </div>
        </section>

        <AppCta
          title={<SeriesName />}
          desc="다음 이야기도, 풀리프 FOUND에서"
          button="풀리프 앱에서 더 보기"
          path={`/one-more/${item.vol}`}
          target={{ type: 'SERIES', key: item.vol }}
        />
      </FoundShell>
    </>
  );
}
OneMorePage.bare = true;
