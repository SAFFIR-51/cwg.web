export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://fulif.io';
export const PLAY_URL = process.env.NEXT_PUBLIC_PLAY_URL || 'https://play.google.com/store/apps/details?id=com.cwg.fulif&hl=ko';
export const APPSTORE_URL = process.env.NEXT_PUBLIC_APPSTORE_URL || 'https://apps.apple.com/kr/app/fulif/id6762817073';
export const BLOG_URL = process.env.NEXT_PUBLIC_BLOG_URL || '';
// 홈, 다운로드, 풀리 노트의 오픈 안내에 같은 날짜를 사용한다.
const openDay = new Date('2027-01-11T00:00:00Z');
const testEnd = new Date(openDay.getTime() - 86400000);
const monthDay = date => `${date.getUTCMonth() + 1}월 ${date.getUTCDate()}일`;
const shortDate = date => date.toISOString().slice(5, 10).replace('-', '.');

export const OPEN_DATE = monthDay(openDay);
export const OPEN_SHORT = shortDate(openDay);
export const OPEN_WEEKDAY = '일월화수목금토'[openDay.getUTCDay()];
// 12-28 1월 11일 오픈 적용안 — 「1월 11일(월) 오픈」
export const OPEN_LABEL = `${OPEN_DATE}(${OPEN_WEEKDAY}) 오픈`;
export const TEST_END_DATE = monthDay(testEnd);
export const TEST_END_SHORT = shortDate(testEnd);

export const NAV = [
  { href: '/', label: '홈' },
  { href: '/full-life', label: 'Full Life' },
  { href: '/found-ai', label: 'FOUND AI' },
  { href: '/championship', label: '챔피언십' },
  { href: '/membership', label: '멤버십' },
  { href: '/notes', label: '풀리 노트' },
  { href: '/download', label: '다운로드' },
];

export const COMPANY = {
  name: 'CWG Inc. (씨더블유지 주식회사)',
  ecommerce: '통신판매업신고 제2026-서울송파-3204호',
  copyright: '© 2026 CWG Inc. All rights reserved.',
};
