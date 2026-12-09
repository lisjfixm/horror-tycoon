import type {
  AdCampaignState,
  BranchState,
  GameState,
  GuestSegmentId,
  GuestState,
  SessionReport,
  StaffMember,
  VipMember,
} from './types';

// === v17.0 擴充常數（提案四、五、六節基線，可在此調校）===

/** 4B：VIP 辦卡費用 */
export const VIP_CARD_COST = 500;
/** 4B：連續未被有效驚嚇晚數達此值即退卡離隊 */
export const VIP_UNSCARED_LIMIT = 3;
/** 4B：VIP 回訪自帶同伴數量上下限 */
export const VIP_COMPANION_RANGE: [number, number] = [1, 2];

/** 4C：廣告檔次費用（0 不投放、1 小廣告、2 大廣告、3 上熱搜） */
export const AD_TIER_COSTS: readonly [number, number, number, number] = [0, 1000, 5000, 15000];
/** 4C：靈異論壇廣告費用（與一般廣告並存） */
export const FORUM_AD_COST = 300;
/** 4C：各檔次到場人流倍率 */
export const AD_TIER_DEMAND_MULT: readonly [number, number, number, number] = [1, 1.08, 1.18, 1.32];
/** 4C：熱搜等級抬高的記者風險值 */
export const AD_TIER_REPORTER_RISK: readonly [number, number, number, number] = [0, 0.02, 0.05, 0.14];

/** 4D：主店累計營收達此值解鎖開分店權限 */
export const BRANCH_UNLOCK_EARNINGS = 50000;
/** 4D：分店基線型態 */
export const BRANCH_TEMPLATES: { id: string; name: string; city: string; theme: BranchState['theme']; baseIncome: number }[] = [
  { id: 'branch_hospital', name: '廢棄醫院分店', city: '北港鎮', theme: 'hospital', baseIncome: 420 },
  { id: 'branch_school', name: '廢棄學校分店', city: '東嶼市', theme: 'manor', baseIncome: 360 },
];

/** 主播直播：每個精彩鏡頭漲粉區間 */
export const FOLLOWER_PER_HIGHLIGHT: [number, number] = [3, 8];
/** 主播直播：完場高滿意度單客抖內基額 */
export const TIP_PER_GUEST = 12;
/** 主播直播：每個精彩鏡頭額外抖內（禮金與嚇得程度掛鉤） */
export const TIP_PER_HIGHLIGHT = 6;
/** 主播直播：冷場每位在場主播掉粉數 */
export const FOLLOWER_LOSS_PER_BAD = 2;
/** 主播直播：冷場／崩潰差評聲譽小降 */
export const BAD_REVIEW_REP_DROP = 2;
/** 主播直播：高滿意度門檻（0..100） */
export const STREAM_SATISFACTION_OK = 55;

/** 員工壓力：演員突襲／被無視／事故增壓區間 */
export const STRESS_ACTOR_ADD: [number, number] = [8, 14];
/** 員工壓力：技師搶修／冒煙機關增壓區間 */
export const STRESS_TECH_ADD: [number, number] = [6, 10];
/** 員工壓力：一般巡邏待命每場緩降 */
export const STRESS_PATROL_DECAY = 6;
/** 員工壓力：休息每場回復 */
export const STRESS_REST_RECOVERY = 30;
/** 休息觸發：壓力門檻 */
export const REST_STRESS_THRESHOLD = 70;
/** 休息觸發：體力門檻（與既有 stamina 規則一致） */
export const REST_STAMINA_THRESHOLD = 15;
/** 遞辭門檻：壓力達此值連續未休即進緩衝 */
export const NOTICE_STRESS_THRESHOLD = 85;
/** 遞辭緩衝場次 */
export const NOTICE_TURNS = 2;
/** 撤回辭呈：休息後壓力低於此值 */
export const WITHDRAW_STRESS = 50;

/** 1A 靈媒膽量 */
export const MEDIUM_BOLDNESS = 0.9;
/** 1C 膽小情侶膽量 */
export const TIMID_COUPLE_BOLDNESS = 0.2;
/** 1D 學生團人數區間 */
export const STUDENT_PARTY_SIZE: [number, number] = [8, 10];

// === 守門小工具（沿用 simulation 既有慣例）===

function finite(raw: unknown, fallback: number): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return fallback;
  return raw;
}

function clampNum(raw: unknown, fallback: number, min: number, max: number): number {
  const v = finite(raw, fallback);
  return Math.max(min, Math.min(max, v));
}

function nonNegInt(raw: unknown, fallback = 0): number {
  const v = Math.max(0, Math.round(finite(raw, fallback)));
  return v;
}

function nonNegFinite(raw: unknown, fallback = 0): number {
  return Math.max(0, finite(raw, fallback));
}

function strArray(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((s): s is string => typeof s === 'string');
}

function plainObject(raw: unknown): Record<string, unknown> | null {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return null;
  return raw as Record<string, unknown>;
}

// === 初始狀態與存檔守門 ===

/** 建立 v17 新欄位預設值（舊存檔缺欄位回落至此） */
export function createInitialV16Fields(): Pick<
  GameState,
  'followers' | 'streamRevenue' | 'badReviewCount' | 'vipMembers' | 'ads' | 'branches'
> {
  return {
    followers: 0,
    streamRevenue: 0,
    badReviewCount: 0,
    vipMembers: [],
    ads: { tier: 0, forumAd: false, spentTotal: 0, reporterRisk: 0 },
    branches: [],
  };
}

const AD_TIER_IDS: readonly AdCampaignState['tier'][] = [0, 1, 2, 3];

function normalizeVipMember(raw: unknown): VipMember | null {
  const obj = plainObject(raw);
  if (!obj || typeof obj.id !== 'string') return null;
  return {
    id: obj.id,
    nightsActive: nonNegInt(obj.nightsActive, 0),
    unscaredNights: nonNegInt(obj.unscaredNights, 0),
    renewals: nonNegInt(obj.renewals, 0),
    companions: nonNegInt(obj.companions, 0),
  };
}

function normalizeAdCampaign(raw: unknown): AdCampaignState {
  const base = createInitialV16Fields().ads;
  const obj = plainObject(raw);
  if (!obj) return base;
  const tier = AD_TIER_IDS.includes(obj.tier as AdCampaignState['tier'])
    ? (obj.tier as AdCampaignState['tier'])
    : 0;
  return {
    tier,
    forumAd: Boolean(obj.forumAd),
    spentTotal: nonNegFinite(obj.spentTotal, 0),
    reporterRisk: clampNum(obj.reporterRisk, 0, 0, 1),
  };
}

function normalizeBranch(raw: unknown): BranchState | null {
  const obj = plainObject(raw);
  if (!obj || typeof obj.id !== 'string') return null;
  const template = BRANCH_TEMPLATES.find((t) => t.id === obj.id);
  return {
    id: obj.id,
    name: typeof obj.name === 'string' && obj.name ? obj.name : template?.name ?? '分店',
    city: typeof obj.city === 'string' && obj.city ? obj.city : template?.city ?? '未知城市',
    theme: template?.theme ?? 'hospital',
    unlocked: Boolean(obj.unlocked),
    staffIds: strArray(obj.staffIds),
    nightlyIncome: nonNegFinite(obj.nightlyIncome, template?.baseIncome ?? 0),
    nightsRun: nonNegInt(obj.nightsRun, 0),
  };
}

/** 存檔／匯入守門：逐欄白名單、型別、非負有限、布林夾制；壞型別回預設 */
export function normalizeV16Fields(raw: Partial<GameState> | undefined | null): Pick<
  GameState,
  'followers' | 'streamRevenue' | 'badReviewCount' | 'vipMembers' | 'ads' | 'branches'
> {
  const base = createInitialV16Fields();
  if (!raw) return base;
  return {
    followers: nonNegFinite(raw.followers, 0),
    streamRevenue: nonNegFinite(raw.streamRevenue, 0),
    badReviewCount: nonNegInt(raw.badReviewCount, 0),
    vipMembers: Array.isArray(raw.vipMembers)
      ? raw.vipMembers.map(normalizeVipMember).filter((m): m is VipMember => m !== null)
      : [],
    ads: normalizeAdCampaign(raw.ads),
    branches: Array.isArray(raw.branches)
      ? raw.branches.map(normalizeBranch).filter((b): b is BranchState => b !== null)
      : [],
  };
}

// === 員工恐懼／辭職／休息狀態機 ===

export interface StaffCycleInput {
  /** 本場是否在休息 */
  resting: boolean;
  /** 本場演出員工累計增壓（演員突襲／被無視／事故） */
  actorStress: number;
  /** 本場技師累計增壓（搶修／冒煙機關） */
  techStress: number;
}

/**
 * 單名員工一場結束後的狀態推進：壓力增減、休息觸發、遞辭緩衝與撤回、離職標記。
 * 與既有 stamina 迴圈並列，不改寫既有體力邏輯。
 */
export function advanceStaffMember(m: StaffMember, input: StaffCycleInput): StaffMember {
  if (m.quit) return m;

  let stress = clampNum(m.stress, 0, 0, 100);
  let noticeTurns = nonNegInt(m.noticeTurns, 0);
  let resting = Boolean(m.resting);
  let justNoticed = false;

  if (input.resting || resting) {
    // 休息中：壓力與體力並列回復，不可指派執勤
    stress = Math.max(0, stress - STRESS_REST_RECOVERY);
    // 緩衝期內休息使壓力回落門檻以下 → 撤回辭呈
    if (noticeTurns > 0 && stress < WITHDRAW_STRESS) noticeTurns = 0;
  } else {
    const add = m.role === 'technician' ? input.techStress : input.actorStress;
    stress = Math.min(100, stress + Math.max(0, add) - STRESS_PATROL_DECAY);
    // 壓力達遞辭門檻且未在緩衝 → 進入緩衝場次
    if (noticeTurns === 0 && stress >= NOTICE_STRESS_THRESHOLD) {
      noticeTurns = NOTICE_TURNS;
      justNoticed = true;
    }
  }

  // 休息觸發：體力不足或壓力偏高
  if (!resting && (m.stamina < REST_STAMINA_THRESHOLD || stress >= REST_STRESS_THRESHOLD)) {
    resting = true;
  }

  // 遞辭緩衝遞減（本場剛進入者不當場扣減）；緩衝屆滿仍未緩解 → 離職
  let quit = false;
  if (noticeTurns > 0 && !justNoticed) {
    noticeTurns -= 1;
    if (noticeTurns <= 0 && stress >= WITHDRAW_STRESS) {
      quit = true;
      noticeTurns = 0;
    }
  }

  return {
    ...m,
    stress: Math.round(clampNum(stress, 0, 0, 100)),
    fearFlash: Math.max(0, finite(m.fearFlash, 0)),
    noticeTurns,
    resting,
    quit,
  };
}

// === 4B VIP 會員卡 ===

/** 辦卡：扣 $500，記入 vipMembers；同伴數隨機 1 或 2 */
export function purchaseVipCard(
  state: GameState,
  memberId: string,
): { nextState: GameState; ok: boolean; error?: string; member?: VipMember } {
  const vipMembers = Array.isArray(state.vipMembers) ? state.vipMembers : [];
  if (typeof memberId !== 'string' || memberId.trim() === '') {
    return { nextState: state, ok: false, error: '旅客資料無效' };
  }
  if (vipMembers.some((v) => v.id === memberId)) {
    return { nextState: state, ok: false, error: '該旅客已是 VIP 會員' };
  }
  const cash = finite(state.cash, 0);
  if (cash < VIP_CARD_COST) {
    return { nextState: state, ok: false, error: `資金不足（需 $${VIP_CARD_COST}）` };
  }
  const companions =
    VIP_COMPANION_RANGE[0] + Math.floor(Math.random() * (VIP_COMPANION_RANGE[1] - VIP_COMPANION_RANGE[0] + 1));
  const member: VipMember = {
    id: memberId,
    nightsActive: 0,
    unscaredNights: 0,
    renewals: 0,
    companions,
  };
  return {
    nextState: {
      ...state,
      cash: cash - VIP_CARD_COST,
      vipMembers: [...vipMembers, member],
    },
    ok: true,
    member,
  };
}

// === 4C 廣告投放 ===

/** 投放一般廣告檔次；現金不足不可投放；回傳風險與支出 */
export function placeAdTier(
  state: GameState,
  tier: 0 | 1 | 2 | 3,
): { nextState: GameState; ok: boolean; error?: string } {
  if (!AD_TIER_IDS.includes(tier)) return { nextState: state, ok: false, error: '無效的廣告檔次' };
  const ads = state.ads ?? createInitialV16Fields().ads;
  const cost = AD_TIER_COSTS[tier];
  const cash = finite(state.cash, 0);
  if (tier !== 0 && cash < cost) {
    return { nextState: state, ok: false, error: `資金不足（需 $${cost.toLocaleString()}）` };
  }
  const reporterRisk = tier === 0 ? 0 : AD_TIER_REPORTER_RISK[tier];
  const nextAds: AdCampaignState = {
    tier,
    forumAd: ads.forumAd,
    spentTotal: nonNegFinite(ads.spentTotal, 0) + cost,
    reporterRisk: Math.max(ads.reporterRisk, reporterRisk),
  };
  return {
    nextState: {
      ...state,
      cash: tier === 0 ? cash : cash - cost,
      ads: nextAds,
    },
    ok: true,
  };
}

/** 切換靈異論壇廣告；與一般廣告並存；現金不足不可投放 */
export function toggleForumAd(state: GameState): { nextState: GameState; ok: boolean; error?: string } {
  const ads = state.ads ?? createInitialV16Fields().ads;
  if (ads.forumAd) {
    return {
      nextState: { ...state, ads: { ...ads, forumAd: false } },
      ok: true,
    };
  }
  const cash = finite(state.cash, 0);
  if (cash < FORUM_AD_COST) {
    return { nextState: state, ok: false, error: `資金不足（需 $${FORUM_AD_COST}）` };
  }
  return {
    nextState: {
      ...state,
      cash: cash - FORUM_AD_COST,
      ads: { ...ads, forumAd: true, spentTotal: nonNegFinite(ads.spentTotal, 0) + FORUM_AD_COST },
    },
    ok: true,
  };
}

// === 4D 分店經營 ===

/** 主店累計營收是否達解鎖門檻 */
export function canUnlockBranch(state: GameState): boolean {
  return Math.max(0, finite(state.totalEarned, 0)) >= BRANCH_UNLOCK_EARNINGS;
}

/** 開分店：須達累計營收門檻；建立空駐店編制，被動淨收入依型態 */
export function unlockBranch(
  state: GameState,
  templateId: string,
): { nextState: GameState; ok: boolean; error?: string; branch?: BranchState } {
  const template = BRANCH_TEMPLATES.find((t) => t.id === templateId);
  if (!template) return { nextState: state, ok: false, error: '無效的分店型態' };
  const branches = Array.isArray(state.branches) ? state.branches : [];
  if (branches.some((b) => b.id === templateId)) {
    return { nextState: state, ok: false, error: '該分店已開設' };
  }
  if (!canUnlockBranch(state)) {
    return { nextState: state, ok: false, error: `累計營收達 $${BRANCH_UNLOCK_EARNINGS.toLocaleString()} 方可開分店` };
  }
  const branch: BranchState = {
    id: template.id,
    name: template.name,
    city: template.city,
    theme: template.theme,
    unlocked: true,
    staffIds: [],
    nightlyIncome: template.baseIncome,
    nightsRun: 0,
  };
  return {
    nextState: { ...state, branches: [...branches, branch] },
    ok: true,
    branch,
  };
}

/** 指派員工駐店；同一員工不可重複指派到同一分店，也不可跨分店重複駐店 */
export function assignBranchStaff(
  state: GameState,
  branchId: string,
  staffId: string,
): { nextState: GameState; ok: boolean; error?: string } {
  const branches = Array.isArray(state.branches) ? state.branches : [];
  const branch = branches.find((b) => b.id === branchId);
  if (!branch || !branch.unlocked) return { nextState: state, ok: false, error: '找不到該分店' };
  const staff = Array.isArray(state.staff) ? state.staff : [];
  const member = staff.find((s) => s.id === staffId);
  if (!member) return { nextState: state, ok: false, error: '找不到該員工' };
  if (member.quit) return { nextState: state, ok: false, error: '該員工已遞辭，無法指派駐店' };
  if (member.resting) return { nextState: state, ok: false, error: '該員工正在休息，無法指派駐店' };
  if (branch.staffIds.includes(staffId)) {
    return { nextState: state, ok: false, error: '該員工已駐店' };
  }
  const alreadyAssigned = branches.some((b) => b.staffIds.includes(staffId));
  if (alreadyAssigned) {
    return { nextState: state, ok: false, error: '該員工已派駐其他分店' };
  }
  const nextBranches = branches.map((b) =>
    b.id === branchId ? { ...b, staffIds: [...b.staffIds, staffId] } : b,
  );
  return { nextState: { ...state, branches: nextBranches }, ok: true };
}

/** 撤回駐店員工（調度回主店） */
export function removeBranchStaff(
  state: GameState,
  branchId: string,
  staffId: string,
): { nextState: GameState; ok: boolean } {
  const branches = (Array.isArray(state.branches) ? state.branches : []).map((b) =>
    b.id === branchId ? { ...b, staffIds: b.staffIds.filter((id) => id !== staffId) } : b,
  );
  return { nextState: { ...state, branches }, ok: true };
}

// === 特殊客人判定（純函式，便於測試重現）===

/** 1A 靈媒：須同時滿足午夜事件與鏡迷宮組合才可有效驚嚇 */
export function canScareMedium(midnightEventActive: boolean, mirrorMazeActive: boolean): boolean {
  return midnightEventActive && mirrorMazeActive;
}

/** 1D 學生團結算：刺頭被壓制／嚇到 → 全團加分；否則帶頭起哄全團差評 */
export function studentPartyVerdict(troublemakerScared: boolean): 'satisfied' | 'disappointed' {
  return troublemakerScared ? 'satisfied' : 'disappointed';
}

/** 1B 記者偷拍得手判定：保安跟監與廣告引流降低得手機率；回傳 0..1 得手機率 */
export function reporterSnatchChance(securityLevel: number, adsTier: number): number {
  let chance = 0.45;
  const security = Math.max(0, finite(securityLevel, 0));
  const tier = Math.max(0, finite(adsTier, 0));
  chance -= Math.min(0.3, security * 0.08);
  if (tier >= 2) chance -= 0.1; // 人流注意力被廣告引開
  return Math.max(0.05, Math.min(0.9, Number.isFinite(chance) ? chance : 0.45));
}

// === 特殊客群到場抽樣（純函式，便於測試重現）===

/** 單名客人的特殊覆寫標記；null 表示沿用一般預約團設定 */
export interface SpecialGuestPlan {
  segment?: GuestSegmentId;
  timid?: boolean;
  partyId?: string;
  troublemakerId?: string;
  reporterState?: 'observing' | 'snapping' | 'leaving';
}

function makeRng(seed: number): () => number {
  let s = Math.max(1, Math.floor(seed) >>> 0);
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export interface SpecialPartyContext {
  reporterRisk: number;
  adsTier: number;
  securityLevel: number;
  hasVipMember: boolean;
}

/**
 * 依種子與營運脈絡規劃本團特殊客人標記。
 * 後期場次（sessionNumber >= 3）才會出現靈媒／記者／膽小情侶／學生團／VIP；
 * 回傳與傳入客人數等量的陣列，索引對應，null 為一般客人。
 */
export function planSpecialGuests(
  count: number,
  seed: number,
  sessionNumber: number,
  ctx: SpecialPartyContext,
): { plans: (SpecialGuestPlan | null)[]; nextSeed: number } {
  const safeCount = Math.max(0, Math.round(finite(count, 0)));
  const safeSession = Math.max(0, Math.round(finite(sessionNumber, 0)));
  const plans: (SpecialGuestPlan | null)[] = new Array(safeCount).fill(null);
  const rng = makeRng(seed);
  const occupied = new Set<number>();

  const pickIndex = (): number => {
    for (let tries = 0; tries < safeCount * 3; tries++) {
      const idx = Math.floor(rng() * safeCount);
      if (!occupied.has(idx)) {
        occupied.add(idx);
        return idx;
      }
    }
    for (let i = 0; i < safeCount; i++) {
      if (!occupied.has(i)) {
        occupied.add(i);
        return i;
      }
    }
    return -1;
  };

  if (safeCount > 0 && safeSession >= 3) {
    // 1A 靈媒：低機率單名
    if (rng() < 0.18) {
      const idx = pickIndex();
      if (idx >= 0) plans[idx] = { segment: 'medium' };
    }
    // 1B 記者：風險越高越容易混入；高檔廣告引流略降混入
    const reporterChance = Math.max(0.05, Math.min(0.6, 0.2 + ctx.reporterRisk - ctx.adsTier * 0.05));
    if (rng() < reporterChance) {
      const idx = pickIndex();
      if (idx >= 0) plans[idx] = { segment: 'reporter', reporterState: 'observing' };
    }
    // 1C 膽小情侶：成對進出
    if (count >= 2 && rng() < 0.3) {
      const a = pickIndex();
      const b = pickIndex();
      if (a >= 0) plans[a] = { segment: 'couple', timid: true };
      if (b >= 0) plans[b] = { segment: 'couple', timid: true };
    }
    // 4B VIP：既有會員回訪，或低機率新面孔
    if (ctx.hasVipMember || rng() < 0.2) {
      const idx = pickIndex();
      if (idx >= 0) plans[idx] = { segment: 'vip' };
    }
    // 1D 學生團：連續數名同團，其中一名為刺頭
    if (rng() < 0.3) {
      const partySize = Math.max(0, Math.min(safeCount - occupied.size, STUDENT_PARTY_SIZE[0] + Math.floor(rng() * (STUDENT_PARTY_SIZE[1] - STUDENT_PARTY_SIZE[0] + 1))));
      if (partySize >= 2) {
        const partyId = `party_${safeSession}_${Math.floor(rng() * 1000)}`;
        const troubleIdx = pickIndex();
        const troublemakerId = troubleIdx >= 0 ? `g_${safeSession}_${troubleIdx}` : undefined;
        if (troubleIdx >= 0) {
          plans[troubleIdx] = { segment: 'night_student', partyId, troublemakerId };
        }
        for (let k = 1; k < partySize; k++) {
          const idx = pickIndex();
          if (idx < 0) break;
          plans[idx] = { segment: 'night_student', partyId, troublemakerId };
        }
      }
    }
  }

  const nextSeed = (seed + Math.floor(rng() * 1e9)) >>> 0;
  return { plans, nextSeed };
}

// === 結算疊加（在既有 applyMultiplex／applyV15 結算之後呼叫）===

interface StreamOutcome {
  highlights: number;
  streamerCount: number;
  badReviews: number;
  tipRevenue: number;
  followerLoss: number;
}

function evaluateStream(guests: GuestState[], satisfaction: number, wasForcedStop: boolean): StreamOutcome {
  const list = Array.isArray(guests) ? guests : [];
  const streamers = list.filter((g) => g && (g.streamer || g.segment === 'influencer'));
  if (streamers.length === 0) return { highlights: 0, streamerCount: 0, badReviews: 0, tipRevenue: 0, followerLoss: 0 };
  if (wasForcedStop) return { highlights: 0, streamerCount: streamers.length, badReviews: 0, tipRevenue: 0, followerLoss: 0 };

  const highlights = streamers.reduce((acc, g) => acc + Math.min(3, Math.max(0, finite(g.scareCount, 0))), 0);
  const satisfied = finite(satisfaction, 0) >= STREAM_SATISFACTION_OK;
  if (!satisfied) {
    // 冷場：差評依在場主播數縮放，並流失少量粉絲
    const badReviews = Math.min(3, Math.max(1, streamers.length));
    const followerLoss = streamers.length * FOLLOWER_LOSS_PER_BAD;
    return { highlights, streamerCount: streamers.length, badReviews, tipRevenue: 0, followerLoss };
  }
  // 精彩鏡頭越多抖內越高：人數基礎 + 鏡頭加成
  const tipRevenue = streamers.length * TIP_PER_GUEST + highlights * TIP_PER_HIGHLIGHT;
  return { highlights, streamerCount: streamers.length, badReviews: 0, tipRevenue, followerLoss: 0 };
}

/**
 * v17 結算疊加：直播粉絲經濟、VIP 晚間更新、分店被動收入、廣告風險衰減。
 * 強制停場不計直播收益；分店收入不受主店停業連鎖波及。
 */
export function applyV16SettlementEffects(
  state: GameState,
  report: SessionReport,
  wasForcedStop: boolean,
): GameState {
  let next: GameState = { ...state };

  // --- 基礎欄位守門：非有限值回落 0，陣列缺省為空 ---
  const guests = Array.isArray(state.guests) ? state.guests : [];
  next.followers = nonNegFinite(next.followers, 0);
  next.streamRevenue = nonNegFinite(next.streamRevenue, 0);
  next.badReviewCount = nonNegInt(next.badReviewCount, 0);
  next.reputation = Math.max(0, Math.min(100, finite(next.reputation, 0)));
  report.satisfaction = Math.max(0, Math.min(100, finite(report.satisfaction, 0)));
  report.souvenirRevenue = nonNegFinite(report.souvenirRevenue, 0);
  report.netProfit = finite(report.netProfit, 0);

  // --- 主播直播與粉絲經濟 ---
  const stream = evaluateStream(guests, report.satisfaction, wasForcedStop);
  if (stream.streamerCount > 0) {
    const followerGain = stream.highlights * Math.floor(
      (FOLLOWER_PER_HIGHLIGHT[0] + FOLLOWER_PER_HIGHLIGHT[1]) / 2,
    );
    next = {
      ...next,
      followers: Math.max(0, next.followers + followerGain - stream.followerLoss),
      streamRevenue: next.streamRevenue + stream.tipRevenue,
      badReviewCount: next.badReviewCount + stream.badReviews,
    };
    if (stream.tipRevenue > 0) {
      report.souvenirRevenue += stream.tipRevenue;
      report.netProfit += stream.tipRevenue;
      next.cash = finite(next.cash, 0) + stream.tipRevenue;
      next.totalEarned = finite(next.totalEarned, 0) + stream.tipRevenue;
    }
    if (stream.badReviews > 0) {
      next.reputation = Math.max(0, next.reputation - BAD_REVIEW_REP_DROP);
    }
  }

  // --- 4B VIP 晚間更新 ---
  if (!wasForcedStop) {
    const scaredVipIds = new Set(
      guests.filter((g) => g.segment === 'vip' && finite(g.scareCount, 0) > 0).map((g) => g.id),
    );
    const survivors: VipMember[] = [];
    let vipRenewalCash = 0;
    for (const member of Array.isArray(next.vipMembers) ? next.vipMembers : []) {
      const nightsActive = nonNegInt(member.nightsActive, 0) + 1;
      if (scaredVipIds.has(member.id)) {
        // 被嚇視為值回票價：主動續卡，未嚇晚數歸零
        survivors.push({
          ...member,
          nightsActive,
          unscaredNights: 0,
          renewals: nonNegInt(member.renewals, 0) + 1,
        });
        vipRenewalCash += VIP_CARD_COST;
      } else {
        const unscaredNights = nonNegInt(member.unscaredNights, 0) + 1;
        if (unscaredNights >= VIP_UNSCARED_LIMIT) {
          // 連續 3 晚未嚇 → 退卡離隊並留負評（不保留在列表）
          next.badReviewCount = next.badReviewCount + 1;
          next.reputation = Math.max(0, next.reputation - 1);
        } else {
          survivors.push({ ...member, nightsActive, unscaredNights });
        }
      }
    }
    next = { ...next, vipMembers: survivors };
    if (vipRenewalCash > 0) {
      next.cash = finite(next.cash, 0) + vipRenewalCash;
      next.totalEarned = finite(next.totalEarned, 0) + vipRenewalCash;
    }
  }

  // --- 4D 分店被動收入（不受主店午夜事件／停業連鎖波及）---
  let branchIncome = 0;
  next.branches = (Array.isArray(next.branches) ? next.branches : []).map((b) => {
    if (!b.unlocked) return b;
    branchIncome += nonNegFinite(b.nightlyIncome, 0);
    return { ...b, nightsRun: nonNegInt(b.nightsRun, 0) + 1 };
  });
  if (branchIncome > 0) {
    report.franchiseRevenue = nonNegFinite(report.franchiseRevenue ?? 0, 0) + branchIncome;
    report.netProfit += branchIncome;
    next.cash = finite(next.cash, 0) + branchIncome;
    next.totalEarned = finite(next.totalEarned, 0) + branchIncome;
  }

  // --- 4C 廣告風險緩慢衰減 ---
  const ads = next.ads ?? createInitialV16Fields().ads;
  next = {
    ...next,
    ads: {
      ...ads,
      reporterRisk: Math.max(0, clampNum(ads.reporterRisk, 0, 0, 1) - 0.01),
    },
  };

  return next;
}
