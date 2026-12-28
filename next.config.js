/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keep hot-reload output separate from production build chunks.
  distDir: process.env.NODE_ENV === 'development' ? '.next-dev' : '.next',
  reactStrictMode: true,
  devIndicators: false,
  images: { qualities: [75, 90, 95] },
  // 노트 글을 읽고 뒤로 오면 보던 자리로(QA-11)
  experimental: { scrollRestoration: true },
  // 공유 미리보기 그림(og:image)이 읽는 글꼴 — 배포 묶음에 넣는다(12-07)
  outputFileTracingIncludes: { '/api/og/found': ['./assets/og/**'], '/api/og/clover': ['./assets/og/**'] },
  async headers() {
    // iOS 유니버설 링크 — 「이 소식 보내기」 링크를 앱의 같은 화면으로(12-07)
    return [
      {
        source: '/.well-known/apple-app-site-association',
        headers: [{ key: 'Content-Type', value: 'application/json' }],
      },
      {
        source: '/.well-known/assetlinks.json',
        headers: [{ key: 'Content-Type', value: 'application/json' }],
      },
    ];
  },
  async redirects() {
    // 구 정적 사이트 주소 호환
    return [
      { source: '/index.html', destination: '/', permanent: true },
      { source: '/service.html', destination: '/full-life', permanent: true },
      { source: '/membership.html', destination: '/membership', permanent: true },
      { source: '/partners.html', destination: '/partners', permanent: true },
      { source: '/download.html', destination: '/download', permanent: true },
      { source: '/privacy.html', destination: '/privacy', permanent: true },
      { source: '/terms.html', destination: '/terms', permanent: true },
      // 11-19 오픈일 변경 — 개정 약관 시행일 11-23 → 11-30
      { source: '/terms/2026-11-23', destination: '/terms/2026-11-30', permanent: false },
      { source: '/delete-account.html', destination: '/delete-account', permanent: true },
      // 「기프티콘 잔액, 어디까지」는 ONE MORE 꿀팁 1편 02 로 합쳐졌다(2026-10-15)
      // 12-28 1월 11일 오픈 — 연재 10편 새 주소
      { source: '/notes/fulif-opens-november-30', destination: '/notes/fulif-opens-january-11', permanent: true },
      { source: '/notes/gifticon-balance', destination: '/notes/coupon-three-habits', permanent: false },
    ];
  },
};
module.exports = nextConfig;
