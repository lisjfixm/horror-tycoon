import type { GuestReviewPost, SessionReport, VenueThemeId } from './types';

const REVIEW_AUTHORS = [
  { author: '夜半探險家・阿凱', handle: '@midnight_kai' },
  { author: '密室逃脫控 小茹', handle: '@escape_ru' },
  { author: '恐怖片影評 老周', handle: '@horror_chou' },
  { author: '膽小但愛玩 晴晴', handle: '@qing_spooky' },
  { author: '實況主 墨鏡哥', handle: '@shades_live' },
  { author: '機關設計迷 柏翰', handle: '@mech_hanhan' },
];

/**
 * Generates an instant local procedural social media review from the settled session report.
 * Always succeeds offline with zero external dependency.
 */
/** 有限數字守門：非有限值（NaN / Infinity / 字串）回落 fallback */
function finiteNum(raw: unknown, fallback: number): number {
  const n = Number(raw);
  return Number.isFinite(n) ? n : fallback;
}

const VALID_VENUE_THEMES: VenueThemeId[] = ['hospital', 'morgue', 'manor', 'lab'];
const VALID_BALANCES = new Set(['太卡', '太嚇', '剛好']);

export function buildLocalGuestReview(report: SessionReport): GuestReviewPost {
  const sessionNumber = Math.max(0, Math.round(finiteNum(report.sessionNumber, 0)));
  const groupSize = Math.max(0, Math.round(finiteNum(report.groupSize, 0)));
  const idx = Math.abs((sessionNumber + groupSize) % REVIEW_AUTHORS.length);
  const profile = REVIEW_AUTHORS[idx] ?? REVIEW_AUTHORS[0];
  const venueTheme: VenueThemeId = VALID_VENUE_THEMES.includes(report.venueTheme as VenueThemeId)
    ? (report.venueTheme as VenueThemeId)
    : 'hospital';
  const venueName = typeof report.venueName === 'string' && report.venueName.trim()
    ? report.venueName
    : '第一館 · 廢棄醫院';
  const satisfaction = finiteNum(report.satisfaction, 0);
  const rating =
    satisfaction >= 86
      ? 5
      : satisfaction >= 74
        ? 4
        : satisfaction >= 60
          ? 3
          : 2;

  const comboPeak = Math.max(0, Math.round(finiteNum(report.manualComboPeak ?? 0, 0)));
  const comboText =
    comboPeak >= 2
      ? `現場機關節奏抓超準，連續 ${comboPeak} 波驚嚇完全沒喘息空間！`
      : '';

  const bottleneck = typeof report.bottleneckRoom === 'string' && report.bottleneckRoom.trim()
    ? report.bottleneckRoom
    : '走廊';
  const favorite = typeof report.favoriteFeature === 'string' && report.favoriteFeature.trim()
    ? report.favoriteFeature
    : '場景佈置';
  const balance = VALID_BALANCES.has(report.balanceAtRun) ? report.balanceAtRun : '剛好';

  const balanceText =
    balance === '太卡'
      ? `不過在「${bottleneck}」稍微卡了一下，還好最後有解出來。`
      : balance === '太嚇'
        ? `同行朋友在「${favorite}」差點腿軟，刺激度直接拉滿。`
        : `動線與燈光節奏拿捏得很剛好，「${favorite}」令人印象超深。`;

  const text = `剛刷完《${venueName}》（第 ${sessionNumber} 場）！${balanceText}${comboText}整體滿意度給 ${rating} 顆星，下次一定帶更多朋友二刷。`;

  const tags = [
    venueTheme === 'hospital'
      ? '#廢棄醫院'
      : venueTheme === 'morgue'
        ? '#零下停屍間'
        : venueTheme === 'manor'
          ? '#古宅深院'
          : '#地下實驗室',
    rating >= 4 ? '#高分推坑' : '#實測心得',
    balance === '剛好' ? '#節奏滿分' : `#${balance}`,
  ];

  return {
    id: `rev_${sessionNumber}_${venueTheme}_${Date.now()}`,
    sessionNumber,
    venueTheme,
    venueName,
    author: profile.author,
    handle: profile.handle,
    rating,
    text,
    tags,
    source: 'local',
    timestamp: report.timestamp,
  };
}

/**
 * Attempts to generate an AI-authored guest review via the server-side Gemini endpoint
 * (/api/generate-review), falling back transparently to buildLocalGuestReview if unavailable.
 */
export async function generateGuestReview(report: SessionReport): Promise<GuestReviewPost> {
  const fallback = buildLocalGuestReview(report);
  if (typeof fetch === 'undefined') return fallback;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 3500);
  try {
    const res = await fetch('/api/generate-review', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        venueName: fallback.venueName,
        satisfaction: report.satisfaction,
        balanceAtRun: report.balanceAtRun,
        bottleneckRoom: report.bottleneckRoom,
        favoriteFeature: report.favoriteFeature,
        manualComboPeak: report.manualComboPeak ?? 0,
      }),
      signal: controller.signal,
    });
    if (!res.ok) return fallback;
    const data = (await res.json()) as { text?: string; tags?: string[] };
    if (!data?.text || typeof data.text !== 'string') return fallback;
    const safeTags = Array.isArray(data.tags)
      ? data.tags.filter((t): t is string => typeof t === 'string' && t.trim() !== '').slice(0, 3)
      : [];
    return {
      ...fallback,
      text: data.text.trim().slice(0, 180),
      tags: safeTags.length > 0 ? safeTags : fallback.tags,
      source: 'gemini',
    };
  } catch {
    return fallback;
  } finally {
    clearTimeout(timeoutId);
  }
}
