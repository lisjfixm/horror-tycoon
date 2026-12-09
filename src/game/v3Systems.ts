import type { GameState, SessionReport } from './types';

export type DynamicPricingMode = 'flat' | 'peak_surge' | 'early_discount';
export type WaiverMode = 'standard' | 'strict_waiver';
export type ScentProfileId = 'none' | 'antiseptic' | 'incense' | 'ozone';
export type HudContrastMode = 'standard' | 'high_contrast';

export interface LoreChapterDef {
  id: string;
  title: string;
  unlockHint: string;
  excerpt: string;
  check: (state: GameState) => boolean;
}

export interface CulturalGrantDef {
  id: string;
  title: string;
  requiredStars: 2 | 3 | 5;
  amount: number;
  description: string;
}

export interface V3State {
  dynamicPricingMode: DynamicPricingMode;
  waiverMode: WaiverMode;
  vipFastPassOwned: boolean;
  scentProfile: ScentProfileId;
  photoStudioLevel: number; // 0..3
  staffBonusActive: boolean;
  breakroomLevel: number; // 0..3
  costumeLevel: number; // 0..3
  staffMorale: number; // 0..100
  streetPartnerLevel: number; // 0..3
  shuttleBusOwned: boolean;
  streetPhotoSpotOwned: boolean;
  urbanLegendHeat: number; // 0..100
  prOfficeOwned: boolean;
  treasuryDeposit: number;
  subscriptionBoxOwned: boolean;
  grantClaimedIds: string[];
  annualAwardCount: number;
  lastAwardSession: number;
  hudContrastMode: HudContrastMode;
}

export const LORE_CHAPTERS: LoreChapterDef[] = [
  {
    id: 'lore_ch1',
    title: '第一章：1984 年封院通報',
    unlockHint: '完成至少 1 場次營運即可解鎖',
    excerpt: '「當晚 23:15 藥劑室配電異常，所有病房鐵門自動反鎖，唯一開啟的是通往地下室的舊貨梯。」',
    check: (s) => s.sessionCount >= 1,
  },
  {
    id: 'lore_ch2',
    title: '第二章：空間折疊門草圖',
    unlockHint: '解封至少 2 座主題場館即可解鎖',
    excerpt: '「整棟建築臨街僅留一扇窄門，門後的走廊卻能依頻率切換四個截然不同的封閉時空。」',
    check: (s) => (s.unlockedVenues?.length ?? 0) >= 2,
  },
  {
    id: 'lore_ch3',
    title: '第三章：零號樣本觀測紀錄',
    unlockHint: '品牌口碑達 70 以上即可解鎖',
    excerpt: '「培養槽內沒有聲音，但監控畫面每次回放都會多出一個站在後台走廊的模糊身影。」',
    check: (s) => s.reputation >= 70,
  },
  {
    id: 'lore_ch4',
    title: '第四章：古宅祠堂的無名契書',
    unlockHint: '累計安裝達 8 項升級即可解鎖',
    excerpt: '「地契背面寫著：凡推開窄門入內者，皆須走完四段長廊方能重返城外雨夜。」',
    check: (s) => (s.purchasedUpgrades?.length ?? 0) >= 8,
  },
  {
    id: 'lore_ch5',
    title: '第五章：驚魂帝國的都市傳說',
    unlockHint: '累計總營收突破 $18,000 即可解鎖',
    excerpt: '「沒人知道這扇不起眼的窄門背後究竟藏了多少層空間，但每到午夜總有人在雨中排隊。」',
    check: (s) => s.totalEarned >= 18000,
  },
];

export const CULTURAL_GRANTS: CulturalGrantDef[] = [
  {
    id: 'grant_star2',
    title: '地方文創空間補助',
    requiredStars: 2,
    amount: 1200,
    description: '達成 2 星品牌即可申領免償還文創空間活化補助。',
  },
  {
    id: 'grant_star3',
    title: '城市夜間觀光旗艦獎助',
    requiredStars: 3,
    amount: 2500,
    description: '達成 3 星品牌即可申領夜間經濟與沉浸劇場示範獎助。',
  },
  {
    id: 'grant_star5',
    title: '國家級沉浸娛樂典範獎金',
    requiredStars: 5,
    amount: 5000,
    description: '達成 5 星傳奇帝國最高榮譽，領取一次性品牌典範獎勵金。',
  },
];

export const SCENT_PROFILES: {
  id: ScentProfileId;
  label: string;
  desc: string;
  bonus: number;
}[] = [
  { id: 'none', label: '無香氛', desc: '維持自然空氣流通', bonus: 0 },
  { id: 'antiseptic', label: '老醫院消毒水', desc: '強化醫院與停屍間壓迫感（滿意 +2）', bonus: 2 },
  { id: 'incense', label: '古宅沉香線香', desc: '營造幽深古院氛圍（滿意 +2）', bonus: 2 },
  { id: 'ozone', label: '實驗室低溫臭氧', desc: '高壓科技感與冷霧絕配（滿意 +3）', bonus: 3 },
];

/** 有限數字守門：非有限值（NaN / Infinity / 字串）回落 fallback */
function finiteNum(raw: unknown, fallback: number): number {
  const n = Number(raw);
  return Number.isFinite(n) ? n : fallback;
}

export function createInitialV3State(): V3State {
  return {
    dynamicPricingMode: 'flat',
    waiverMode: 'standard',
    vipFastPassOwned: false,
    scentProfile: 'none',
    photoStudioLevel: 0,
    staffBonusActive: false,
    breakroomLevel: 0,
    costumeLevel: 0,
    staffMorale: 75,
    streetPartnerLevel: 0,
    shuttleBusOwned: false,
    streetPhotoSpotOwned: false,
    urbanLegendHeat: 20,
    prOfficeOwned: false,
    treasuryDeposit: 0,
    subscriptionBoxOwned: false,
    grantClaimedIds: [],
    annualAwardCount: 0,
    lastAwardSession: 0,
    hudContrastMode: 'standard',
  };
}

export function migrateV3State(partial?: Partial<V3State>): V3State {
  const base = createInitialV3State();
  if (!partial) return base;
  const num = (raw: unknown, fallback: number): number => {
    const n = Number(raw);
    return Number.isFinite(n) ? n : fallback;
  };
  const clamp = (raw: unknown, fallback: number, min: number, max: number): number =>
    Math.max(min, Math.min(max, num(raw, fallback)));
  const pick = <T extends string>(ids: readonly T[], raw: unknown, fallback: T): T =>
    typeof raw === 'string' && (ids as readonly string[]).includes(raw) ? (raw as T) : fallback;
  const pricingModes: readonly DynamicPricingMode[] = ['flat', 'peak_surge', 'early_discount'];
  const waiverModes: readonly WaiverMode[] = ['standard', 'strict_waiver'];
  const scentProfiles: readonly ScentProfileId[] = ['none', 'antiseptic', 'incense', 'ozone'];
  const contrastModes: readonly HudContrastMode[] = ['standard', 'high_contrast'];
  const grantClaimedIds = Array.isArray(partial.grantClaimedIds)
    ? [...new Set(partial.grantClaimedIds.filter((id): id is string => typeof id === 'string'))]
    : [];
  return {
    ...base,
    ...partial,
    dynamicPricingMode: pick(pricingModes, partial.dynamicPricingMode, 'flat'),
    waiverMode: pick(waiverModes, partial.waiverMode, 'standard'),
    vipFastPassOwned: Boolean(partial.vipFastPassOwned),
    scentProfile: pick(scentProfiles, partial.scentProfile, 'none'),
    photoStudioLevel: Math.round(clamp(partial.photoStudioLevel, 0, 0, 3)),
    staffBonusActive: Boolean(partial.staffBonusActive),
    breakroomLevel: Math.round(clamp(partial.breakroomLevel, 0, 0, 3)),
    costumeLevel: Math.round(clamp(partial.costumeLevel, 0, 0, 3)),
    staffMorale: Math.round(clamp(partial.staffMorale, 75, 0, 100)),
    streetPartnerLevel: Math.round(clamp(partial.streetPartnerLevel, 0, 0, 3)),
    shuttleBusOwned: Boolean(partial.shuttleBusOwned),
    streetPhotoSpotOwned: Boolean(partial.streetPhotoSpotOwned),
    urbanLegendHeat: Math.round(clamp(partial.urbanLegendHeat, 20, 0, 100)),
    prOfficeOwned: Boolean(partial.prOfficeOwned),
    treasuryDeposit: Math.max(0, num(partial.treasuryDeposit, 0)),
    subscriptionBoxOwned: Boolean(partial.subscriptionBoxOwned),
    grantClaimedIds,
    annualAwardCount: Math.max(0, Math.round(num(partial.annualAwardCount, 0))),
    lastAwardSession: Math.max(0, Math.round(num(partial.lastAwardSession, 0))),
    hudContrastMode: pick(contrastModes, partial.hudContrastMode, 'standard'),
  };
}

export function getUnlockedLoreCount(state: GameState): number {
  return LORE_CHAPTERS.filter((ch) => ch.check(state)).length;
}

export function computeEmpireValuation(state: GameState): number {
  const v3 = state.v3 ?? createInitialV3State();
  const cash = Math.max(0, finiteNum(state.cash, 0));
  const deposit = Math.max(0, finiteNum(v3.treasuryDeposit, 0));
  return Math.round(
    cash +
      deposit +
      (state.purchasedUpgrades?.length ?? 0) * 650 +
      (state.unlockedVenues?.length ?? 0) * 4200 +
      (state.franchiseCount ?? 0) * 5800 +
      (state.loyaltyMembers ?? 0) * 65 +
      Math.max(0, finiteNum(v3.annualAwardCount, 0)) * 3500,
  );
}

// === v3.0 Pure State Mutators ===

export function setDynamicPricingMode(state: GameState, mode: DynamicPricingMode): GameState {
  return { ...state, v3: { ...(state.v3 ?? createInitialV3State()), dynamicPricingMode: mode } };
}

export function setWaiverMode(state: GameState, mode: WaiverMode): GameState {
  return { ...state, v3: { ...(state.v3 ?? createInitialV3State()), waiverMode: mode } };
}

export function setScentProfile(state: GameState, scent: ScentProfileId): GameState {
  return { ...state, v3: { ...(state.v3 ?? createInitialV3State()), scentProfile: scent } };
}

export function toggleStaffBonus(state: GameState): GameState {
  const v3 = state.v3 ?? createInitialV3State();
  return {
    ...state,
    v3: {
      ...v3,
      staffBonusActive: !v3.staffBonusActive,
      staffMorale: Math.min(100, v3.staffMorale + (!v3.staffBonusActive ? 10 : -5)),
    },
  };
}

export function toggleHudContrast(state: GameState): GameState {
  const v3 = state.v3 ?? createInitialV3State();
  return {
    ...state,
    v3: {
      ...v3,
      hudContrastMode: v3.hudContrastMode === 'standard' ? 'high_contrast' : 'standard',
    },
  };
}

export function buyV3OneTimeFeature(
  state: GameState,
  feature: 'vip_fastpass' | 'shuttle_bus' | 'street_photo' | 'pr_office' | 'subscription_box',
): { nextState: GameState; ok: boolean; error?: string } {
  const v3 = state.v3 ?? createInitialV3State();
  const cfg = {
    vip_fastpass: { key: 'vipFastPassOwned' as const, cost: 880, label: 'VIP 快速通關道' },
    shuttle_bus: { key: 'shuttleBusOwned' as const, cost: 1150, label: '捷運夜間接駁專車' },
    street_photo: { key: 'streetPhotoSpotOwned' as const, cost: 640, label: '門外網紅打卡牆' },
    pr_office: { key: 'prOfficeOwned' as const, cost: 920, label: '媒體公關危機處理室' },
    subscription_box: { key: 'subscriptionBoxOwned' as const, cost: 1300, label: '品牌解謎訂閱盒' },
  }[feature];

  if (v3[cfg.key]) return { nextState: state, ok: false, error: `已啟用${cfg.label}` };
  const cash = finiteNum(state.cash, 0);
  if (cash < cfg.cost) return { nextState: state, ok: false, error: `資金不足（需 $${cfg.cost}）` };
  return {
    nextState: {
      ...state,
      cash: cash - cfg.cost,
      v3: {
        ...v3,
        [cfg.key]: true,
        urbanLegendHeat:
          feature === 'street_photo' ? Math.min(100, v3.urbanLegendHeat + 12) : v3.urbanLegendHeat,
      },
    },
    ok: true,
  };
}

export function upgradeV3Tier(
  state: GameState,
  tier: 'photo_studio' | 'breakroom' | 'costume' | 'street_partner',
): { nextState: GameState; ok: boolean; cost: number; error?: string } {
  const v3 = state.v3 ?? createInitialV3State();
  const cfg = {
    photo_studio: { key: 'photoStudioLevel' as const, base: 460, step: 340, label: '驚魂攝影棚' },
    breakroom: { key: 'breakroomLevel' as const, base: 420, step: 320, label: '員工休息室' },
    costume: { key: 'costumeLevel' as const, base: 500, step: 380, label: '演員道具服裝庫' },
    street_partner: { key: 'streetPartnerLevel' as const, base: 480, step: 350, label: '門外夜市攤販聯名' },
  }[tier];

  const lv = Math.max(0, Math.round(finiteNum(v3[cfg.key], 0)));
  if (lv >= 3) return { nextState: state, ok: false, cost: 0, error: `${cfg.label}已達滿級 Lv.3` };
  const cost = cfg.base + lv * cfg.step;
  const cash = finiteNum(state.cash, 0);
  if (cash < cost) return { nextState: state, ok: false, cost, error: `資金不足（需 $${cost}）` };
  return {
    nextState: {
      ...state,
      cash: cash - cost,
      v3: {
        ...v3,
        [cfg.key]: lv + 1,
        staffMorale: tier === 'breakroom' ? Math.min(100, v3.staffMorale + 8) : v3.staffMorale,
      },
    },
    ok: true,
    cost,
  };
}

export function depositToTreasury(
  state: GameState,
  amount: number,
): { nextState: GameState; ok: boolean; error?: string } {
  const amt = Math.max(0, Math.round(finiteNum(amount, 0)));
  const cash = finiteNum(state.cash, 0);
  if (amt <= 0 || cash < amt) return { nextState: state, ok: false, error: '可用現金不足' };
  const v3 = state.v3 ?? createInitialV3State();
  const deposit = Math.max(0, finiteNum(v3.treasuryDeposit, 0));
  return {
    nextState: {
      ...state,
      cash: cash - amt,
      v3: { ...v3, treasuryDeposit: deposit + amt },
    },
    ok: true,
  };
}

export function withdrawFromTreasury(
  state: GameState,
  amount: number,
): { nextState: GameState; ok: boolean; error?: string } {
  const v3 = state.v3 ?? createInitialV3State();
  const deposit = Math.max(0, finiteNum(v3.treasuryDeposit, 0));
  const amt = Math.min(deposit, Math.max(0, Math.round(finiteNum(amount, 0))));
  if (amt <= 0) return { nextState: state, ok: false, error: '定存專戶無餘額' };
  const cash = finiteNum(state.cash, 0);
  return {
    nextState: {
      ...state,
      cash: cash + amt,
      v3: { ...v3, treasuryDeposit: deposit - amt },
    },
    ok: true,
  };
}

export function claimCulturalGrant(
  state: GameState,
  grantId: string,
  currentStars: number,
): { nextState: GameState; ok: boolean; amount: number; error?: string } {
  const def = CULTURAL_GRANTS.find((g) => g.id === grantId);
  if (!def) return { nextState: state, ok: false, amount: 0, error: '找不到補助項目' };
  const v3 = state.v3 ?? createInitialV3State();
  if (v3.grantClaimedIds.includes(grantId)) {
    return { nextState: state, ok: false, amount: 0, error: '已領取此補助' };
  }
  const stars = finiteNum(currentStars, 0);
  if (stars < def.requiredStars) {
    return { nextState: state, ok: false, amount: 0, error: `需達品牌 ${def.requiredStars} 星方可申領` };
  }
  return {
    nextState: {
      ...state,
      cash: finiteNum(state.cash, 0) + finiteNum(def.amount, 0),
      totalEarned: finiteNum(state.totalEarned, 0) + finiteNum(def.amount, 0),
      v3: { ...v3, grantClaimedIds: [...v3.grantClaimedIds, grantId] },
      activeEventBanner: {
        id: `grant_${grantId}`,
        title: `文創補助核撥：${def.title}`,
        description: def.description,
        impactText: `免償還補助金 +$${def.amount.toLocaleString()} 已入帳`,
        tone: 'positive',
        sessionNumber: state.sessionCount + 1,
      },
    },
    ok: true,
    amount: def.amount,
  };
}

export function enterAnnualAward(
  state: GameState,
  brandScore: number,
): { nextState: GameState; ok: boolean; won: boolean; error?: string } {
  const v3 = state.v3 ?? createInitialV3State();
  if (state.sessionCount - v3.lastAwardSession < 10 && v3.lastAwardSession > 0) {
    return {
      nextState: state,
      ok: false,
      won: false,
      error: `年度金嚇獎每 10 場舉辦一次（尚需 ${10 - (state.sessionCount - v3.lastAwardSession)} 場）`,
    };
  }
  const entryFee = 500;
  const cash = finiteNum(state.cash, 0);
  if (cash < entryFee) {
    return { nextState: state, ok: false, won: false, error: `報名費不足（需 $${entryFee}）` };
  }
  const score = finiteNum(brandScore, 0);
  const reputation = Math.max(0, Math.min(100, finiteNum(state.reputation, 0)));
  const won = score >= 55 && reputation >= 65;
  const prize = won ? 3000 : 0;
  return {
    nextState: {
      ...state,
      cash: cash - entryFee + prize,
      totalEarned: finiteNum(state.totalEarned, 0) + prize,
      reputation: Math.min(100, reputation + (won ? 8 : 1)),
      v3: {
        ...v3,
        annualAwardCount: v3.annualAwardCount + (won ? 1 : 0),
        lastAwardSession: Math.max(1, state.sessionCount),
        urbanLegendHeat: Math.min(100, v3.urbanLegendHeat + (won ? 15 : 4)),
      },
      activeEventBanner: {
        id: `award_${state.sessionCount}`,
        title: won ? '榮獲年度密室「金嚇獎」最高殊榮！' : '完成年度密室大獎入圍評選',
        description: won ? '評審一致盛讚本館的空間折疊與機關節奏。' : '距離金獎門檻（品牌評分 55、口碑 65）僅一步之遙。',
        impactText: won ? '獎金 +$3,000 · 口碑 +8 · 都市傳說熱度 +15' : '獲得曝光經驗 · 口碑 +1',
        tone: won ? 'positive' : 'discovery',
        sessionNumber: state.sessionCount + 1,
      },
    },
    ok: true,
    won,
  };
}

export function exportReportsCsv(reports: SessionReport[]): string {
  const header = [
    '場次',
    '分館',
    '人數',
    '滿意度',
    '門票收入',
    '周邊收入',
    '加盟權利金',
    '保養費',
    '淨利',
    '結算口碑',
    '平衡狀態',
  ].join(',');
  const list = Array.isArray(reports) ? reports : [];
  const rows = list.map((r) =>
    [
      finiteNum(r.sessionNumber, 0),
      `"${(r.venueName ?? '廢棄醫院').replace(/"/g, '""')}"`,
      finiteNum(r.groupSize, 0),
      finiteNum(r.satisfaction, 0),
      finiteNum(r.ticketRevenue, 0),
      finiteNum(r.souvenirRevenue, 0),
      finiteNum(r.franchiseRevenue ?? 0, 0),
      finiteNum(r.maintenanceCost, 0),
      finiteNum(r.netProfit, 0),
      finiteNum(r.reputationAfter, 0),
      r.balanceAtRun ?? '',
    ].join(','),
  );
  return '\uFEFF' + [header, ...rows].join('\n');
}

/** Applies all v3.0 per-session passive income, interest, morale, heat, subscription box & scent effects */
export function applyV3SettlementEffects(
  state: GameState,
  report: SessionReport,
  wasForcedStop: boolean,
  brandStars: number,
): GameState {
  const v3 = state.v3 ?? createInitialV3State();
  let cashDelta = 0;
  let repDelta = 0;
  let satDelta = 0;

  // 結算欄位守門：非有限值回落 0，避免 NaN 滲入現金／滿意度
  const ticketRevenue = finiteNum(report.ticketRevenue, 0);
  const groupSize = Math.max(0, Math.round(finiteNum(report.groupSize, 0)));
  report.satisfaction = Math.max(0, Math.min(100, finiteNum(report.satisfaction, 0)));
  const staffSalaryCost = Math.max(0, finiteNum(report.staffSalaryCost ?? 0, 0));
  const reputationDelta = finiteNum(report.reputationDelta, 0);

  // 1. Treasury 3% compound interest (capped $450/session)
  const interest = Math.min(450, Math.round(Math.max(0, finiteNum(v3.treasuryDeposit, 0)) * 0.03));
  let nextTreasury = Math.max(0, finiteNum(v3.treasuryDeposit, 0)) + interest;

  // 2. Dynamic pricing + VIP FastPass + Photo Studio + Street Partner + Urban Legend Heat
  if (!wasForcedStop) {
    const h = finiteNum(state.nightHour, 19);
    if (v3.dynamicPricingMode === 'peak_surge' && h >= 22 && h <= 24) {
      cashDelta += Math.round(ticketRevenue * 0.18);
    } else if (v3.dynamicPricingMode === 'early_discount' && h <= 20) {
      satDelta += 4;
    }

    if (v3.vipFastPassOwned) cashDelta += finiteNum(brandStars, 0) * 55;
    if (v3.photoStudioLevel > 0) cashDelta += v3.photoStudioLevel * groupSize * 18;
    if (v3.streetPartnerLevel > 0) cashDelta += v3.streetPartnerLevel * 75;
    if (v3.urbanLegendHeat >= 75) cashDelta += Math.round(ticketRevenue * 0.15);

    // Subscription box payout every 4 sessions
    if (v3.subscriptionBoxOwned && report.sessionNumber % 4 === 0 && (state.loyaltyMembers ?? 0) > 0) {
      cashDelta += Math.min(1800, (state.loyaltyMembers ?? 0) * 28);
    }

    // Scent + Costume + Lore + Staff Bonus satisfaction boosts
    const scentBonus = SCENT_PROFILES.find((x) => x.id === v3.scentProfile)?.bonus ?? 0;
    satDelta += scentBonus + v3.costumeLevel * 2 + Math.min(5, getUnlockedLoreCount(state));
    if (v3.staffBonusActive) {
      satDelta += 3;
      cashDelta -= Math.round(staffSalaryCost * 0.2);
    }
    if (v3.staffMorale >= 80) repDelta += 1;
  } else if (v3.prOfficeOwned && reputationDelta < 0) {
    repDelta += Math.ceil(Math.abs(reputationDelta) * 0.6);
  }

  // Update morale, heat & street photo spot loyalty
  const baseMorale = Math.max(0, Math.min(100, finiteNum(v3.staffMorale, 75)));
  const nextMorale = Math.max(
    20,
    Math.min(100, baseMorale + (v3.staffBonusActive ? 3 : -1) + (v3.breakroomLevel > 0 ? 2 : 0)),
  );
  const heatGain =
    (v3.streetPhotoSpotOwned ? 3 : 0) +
    (report.satisfaction >= 82 ? 2 : -1) +
    (state.weather === 'blood_moon' ? 4 : 0);
  const baseHeat = Math.max(0, Math.min(100, finiteNum(v3.urbanLegendHeat, 20)));
  const nextHeat = Math.max(0, Math.min(100, baseHeat + heatGain));
  const extraLoyalty = v3.streetPhotoSpotOwned && !wasForcedStop ? 2 : 0;

  report.satisfaction = Math.max(0, Math.min(100, report.satisfaction + satDelta));
  report.netProfit = finiteNum(report.netProfit, 0) + cashDelta;

  const cash = finiteNum(state.cash, 0);
  const totalEarned = finiteNum(state.totalEarned, 0);
  const reputation = Math.max(0, Math.min(100, finiteNum(state.reputation, 0)));
  const loyaltyMembers = Math.max(0, Math.round(finiteNum(state.loyaltyMembers ?? 0, 0)));

  return {
    ...state,
    cash: Math.max(0, cash + cashDelta),
    totalEarned: totalEarned + Math.max(0, cashDelta),
    reputation: Math.min(100, reputation + repDelta),
    loyaltyMembers: loyaltyMembers + extraLoyalty,
    v3: {
      ...v3,
      treasuryDeposit: nextTreasury,
      staffMorale: nextMorale,
      urbanLegendHeat: nextHeat,
    },
  };
}
