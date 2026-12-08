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
export function buildLocalGuestReview(report: SessionReport): GuestReviewPost {
  const idx = (report.sessionNumber + report.groupSize) % REVIEW_AUTHORS.length;
  const profile = REVIEW_AUTHORS[idx];
  const venueTheme: VenueThemeId = report.venueTheme ?? 'hospital';
  const venueName = report.venueName ?? '第一館 · 廢棄醫院';
  const rating =
    report.satisfaction >= 86
      ? 5
      : report.satisfaction >= 74
        ? 4
        : report.satisfaction >= 60
          ? 3
          : 2;

  const comboText =
    (report.manualComboPeak ?? 0) >= 2
      ? `現場機關節奏抓超準，連續 ${report.manualComboPeak} 波驚嚇完全沒喘息空間！`
      : '';

  const balanceText =
    report.balanceAtRun === '太卡'
      ? `不過在「${report.bottleneckRoom}」稍微卡了一下，還好最後有解出來。`
      : report.balanceAtRun === '太嚇'
        ? `同行朋友在「${report.favoriteFeature}」差點腿軟，刺激度直接拉滿。`
        : `動線與燈光節奏拿捏得很剛好，「${report.favoriteFeature}」令人印象超深。`;

  const text = `剛刷完《${venueName}》（第 ${report.sessionNumber} 場）！${balanceText}${comboText}整體滿意度給 ${rating} 顆星，下次一定帶更多朋友二刷。`;

  const tags = [
    venueTheme === 'hospital'
      ? '#廢棄醫院'
      : venueTheme === 'morgue'
        ? '#零下停屍間'
        : venueTheme === 'manor'
          ? '#古宅深院'
          : '#地下實驗室',
    rating >= 4 ? '#高分推坑' : '#實測心得',
    report.balanceAtRun === '剛好' ? '#節奏滿分' : `#${report.balanceAtRun}`,
  ];

  return {
    id: `rev_${report.sessionNumber}_${venueTheme}_${Date.now()}`,
    sessionNumber: report.sessionNumber,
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
    return {
      ...fallback,
      text: data.text.trim().slice(0, 180),
      tags: Array.isArray(data.tags) && data.tags.length > 0 ? data.tags.slice(0, 3) : fallback.tags,
      source: 'gemini',
    };
  } catch {
    return fallback;
  } finally {
    clearTimeout(timeoutId);
  }
}
