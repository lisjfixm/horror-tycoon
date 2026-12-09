import type { GameState, SessionReport } from './types';
import { computeEmpireValuation } from './v3Systems';

export type V5CategoryId = 'hosp' | 'morgue' | 'manor' | 'lab' | 'street' | 'biz' | 'hr';

export interface V5UpgradeDef {
  id: string;
  category: V5CategoryId;
  name: string;
  cost: number;
  cashPerSession: number;
  satBonus: number;
  effectSummary: string;
}

export interface V5RelicDef {
  id: string;
  name: string;
  hint: string;
  check: (state: GameState) => boolean;
}

export interface V5PolicyDef {
  id: string;
  name: string;
  cashPerSession: number;
  satBonus: number;
  effectSummary: string;
}

export interface V5State {
  ownedUpgrades: string[];
  activePolicies: string[];
  unlockedRelics: string[];
}

const RAW_UPGRADES: [V5CategoryId, string, string, number, number, number][] = [
  // 1-10: 醫院主館精細機關與陳設
  ['hosp', 'v5_hosp_01', '急診室閃爍燈箱模組', 320, 28, 1],
  ['hosp', 'v5_hosp_02', '病床安全帶微震動器', 360, 32, 1],
  ['hosp', 'v5_hosp_03', '藥劑室低壓蒸氣噴閥', 410, 36, 1],
  ['hosp', 'v5_hosp_04', '檔案室冷風定向導管', 450, 40, 1],
  ['hosp', 'v5_hosp_05', '候診區復古倒轉掛鐘', 390, 34, 1],
  ['hosp', 'v5_hosp_06', '走廊感應潮濕腳印投影', 520, 46, 2],
  ['hosp', 'v5_hosp_07', '手術無影燈電流低鳴', 480, 42, 1],
  ['hosp', 'v5_hosp_08', '護士站老式轉盤電話響鈴', 440, 38, 1],
  ['hosp', 'v5_hosp_09', 'X 光片燈箱背光黑影', 560, 52, 2],
  ['hosp', 'v5_hosp_10', '標本櫃靜音微動馬達', 620, 58, 2],

  // 11-20: 停屍間／高壓翼深度低溫強化
  ['morgue', 'v5_morgue_01', '不鏽鋼滑軌靜音潤滑組', 460, 44, 1],
  ['morgue', 'v5_morgue_02', '冷庫門口結霜氣霧簾', 540, 50, 2],
  ['morgue', 'v5_morgue_03', '解剖台排水低頻共鳴', 500, 46, 1],
  ['morgue', 'v5_morgue_04', '冰櫃編號微光螢光塗層', 420, 38, 1],
  ['morgue', 'v5_morgue_05', '零下數位溫顯警示看板', 480, 44, 1],
  ['morgue', 'v5_morgue_06', '收屍推車電磁煞車定位', 560, 54, 1],
  ['morgue', 'v5_morgue_07', '防霧雙層低溫觀察窗', 520, 48, 1],
  ['morgue', 'v5_morgue_08', '低溫氣動安全電磁門鎖', 600, 58, 2],
  ['morgue', 'v5_morgue_09', '冷氣壓縮機脈衝節奏器', 580, 55, 1],
  ['morgue', 'v5_morgue_10', '無名密庫紅外線感溫燈', 680, 66, 2],

  // 21-30: 古宅深院民俗機關與聲光
  ['manor', 'v5_manor_01', '青石古井深層回音擴音', 480, 45, 1],
  ['manor', 'v5_manor_02', '西廂書齋自動翻頁機關', 540, 52, 2],
  ['manor', 'v5_manor_03', '祠堂電子香火微煙系統', 500, 46, 1],
  ['manor', 'v5_manor_04', '東廂茶室冷風木格窗', 460, 42, 1],
  ['manor', 'v5_manor_05', '摺疊屏風暗軌靜音滑輪', 580, 56, 1],
  ['manor', 'v5_manor_06', '紅木供桌暗格隱蔽磁鎖', 620, 60, 2],
  ['manor', 'v5_manor_07', '紙燈籠暖暗色溫漸變器', 440, 40, 1],
  ['manor', 'v5_manor_08', '老木門吱呀聲學共鳴箱', 490, 46, 1],
  ['manor', 'v5_manor_09', '族譜密紋紫外線揭露燈', 640, 62, 2],
  ['manor', 'v5_manor_10', '藏寶密室古銅鏡幻影', 720, 70, 2],

  // 31-40: 地下實驗室科幻驚悚升級
  ['lab', 'v5_lab_01', '培養槽氣泡變頻脈衝閥', 580, 56, 1],
  ['lab', 'v5_lab_02', '中央監控多重假警報屏', 620, 60, 2],
  ['lab', 'v5_lab_03', '生化離心機低頻共振組', 560, 54, 1],
  ['lab', 'v5_lab_04', '氣閘門紅外線掃描光幕', 680, 66, 2],
  ['lab', 'v5_lab_05', '零號樣本室低頻心跳音', 640, 62, 2],
  ['lab', 'v5_lab_06', '後台暗道單向骨傳導耳麥', 520, 50, 1],
  ['lab', 'v5_lab_07', '伺服器機櫃紅藍閃爍陣列', 540, 52, 1],
  ['lab', 'v5_lab_08', '化學霧化無害防毒濾網', 500, 48, 1],
  ['lab', 'v5_lab_09', '緊急洗眼台水壓聲效閥', 480, 45, 1],
  ['lab', 'v5_lab_10', '防爆觀察窗裂紋全息投影', 760, 75, 2],

  // 41-50: 門外城市窄街與商圈深度開發
  ['street', 'v5_street_01', '窄門鑄造青銅門牌', 380, 36, 1],
  ['street', 'v5_street_02', '街角公車站夜光廣告燈箱', 520, 50, 1],
  ['street', 'v5_street_03', '人行道雨遮紅外線暖氣燈', 560, 52, 2],
  ['street', 'v5_street_04', '門前復古投幣都市望遠鏡', 440, 42, 1],
  ['street', 'v5_street_05', '鄰棟外牆聯名藝術塗鴉', 600, 58, 1],
  ['street', 'v5_street_06', '深夜超商憑票根聯名折價', 480, 46, 1],
  ['street', 'v5_street_07', '街頭魔術師排隊區暖場', 640, 62, 2],
  ['street', 'v5_street_08', '門前智慧感應防雨傘架', 360, 34, 1],
  ['street', 'v5_street_09', '外牆立體投影午夜倒數鐘', 680, 66, 2],
  ['street', 'v5_street_10', '城外氣象感測與預報站', 540, 50, 1],

  // 51-60: 全球品牌 IP、媒體與衍生商業
  ['biz', 'v5_biz_01', '官方靈異 Podcast 廣播頻道', 720, 74, 1],
  ['biz', 'v5_biz_02', '館內原聲帶限量黑膠唱片', 840, 86, 1],
  ['biz', 'v5_biz_03', '封院秘辛精裝設定集出版', 780, 80, 1],
  ['biz', 'v5_biz_04', '深夜驚魂聯名濾掛咖啡盒', 640, 66, 1],
  ['biz', 'v5_biz_05', 'AR 實境前導解謎手機 App', 920, 96, 2],
  ['biz', 'v5_biz_06', '跨界密室機關設計顧問部', 1100, 118, 1],
  ['biz', 'v5_biz_07', '海外展覽空間折疊快閃攤', 1250, 135, 2],
  ['biz', 'v5_biz_08', '沉浸式實境劇本殺授權', 960, 102, 1],
  ['biz', 'v5_biz_09', '鬼屋聲光設計線上大師課', 880, 92, 1],
  ['biz', 'v5_biz_10', '會員專屬金屬徽章盲盒', 700, 74, 1],

  // 61-70: 團隊文化、管理制度與後勤
  ['hr', 'v5_hr_01', '演員護嗓溫潤養生茶水間', 400, 36, 1],
  ['hr', 'v5_hr_02', '技師精密氣動工具牆', 480, 46, 1],
  ['hr', 'v5_hr_03', '後台快速換裝鏡面更衣室', 440, 40, 1],
  ['hr', 'v5_hr_04', '深夜下班員工專車接送', 620, 58, 2],
  ['hr', 'v5_hr_05', '年度最佳驚嚇演出獎金池', 680, 64, 2],
  ['hr', 'v5_hr_06', '四館數位加密對講總機', 560, 54, 1],
  ['hr', 'v5_hr_07', '員工休息區物理治療推拿椅', 540, 50, 1],
  ['hr', 'v5_hr_08', '新人標準化演藝導師制度', 520, 48, 1],
  ['hr', 'v5_hr_09', '危機應變模擬沙盤演練室', 600, 56, 1],
  ['hr', 'v5_hr_10', '後台動線獨立恆溫空調', 580, 54, 1],
];

export const V5_UPGRADES: V5UpgradeDef[] = RAW_UPGRADES.map(
  ([category, id, name, cost, cashPerSession, satBonus]) => ({
    id,
    category,
    name,
    cost,
    cashPerSession,
    satBonus,
    effectSummary: `每場收益 +$${cashPerSession}${satBonus > 0 ? ` · 滿意 +${satBonus}` : ''}`,
  }),
);

// 71-80: 10 件隱藏彩蛋文物圖鑑
export const V5_RELICS: V5RelicDef[] = [
  { id: 'rel_key', name: '1984 封院萬能銅鑰', hint: '完成第 1 場營運', check: (s) => s.sessionCount >= 1 },
  { id: 'rel_tape', name: '04 號手術室母帶原盤', hint: '口碑達 55 以上', check: (s) => s.reputation >= 55 },
  { id: 'rel_compass', name: '古宅深院青銅羅盤', hint: '解封至少 2 座主題館', check: (s) => (s.unlockedVenues?.length ?? 1) >= 2 },
  { id: 'rel_tag', name: '停屍間 07 號冷櫃銘牌', hint: '解封至少 3 座主題館', check: (s) => (s.unlockedVenues?.length ?? 1) >= 3 },
  { id: 'rel_vial', name: '零號樣本密封玻璃瓶', hint: '全數解封 4 座主題館', check: (s) => (s.unlockedVenues?.length ?? 1) >= 4 },
  { id: 'rel_badge', name: '創館老技師工作證', hint: '累計招募至少 2 名人員', check: (s) => (s.staff?.length ?? 0) >= 2 },
  { id: 'rel_neon', name: '初代臨街霓虹燈管殘片', hint: '臨街招牌升至 Lv.2 以上', check: (s) => (s.signboardLevel ?? 0) >= 2 },
  { id: 'rel_deed', name: '窄門老屋原始紅契', hint: '累計總營收達 $15,000', check: (s) => s.totalEarned >= 15000 },
  { id: 'rel_trophy', name: '初代密室金嚇紀念徽章', hint: '獲得至少 1 座金嚇獎', check: (s) => (s.v3?.annualAwardCount ?? 0) >= 1 },
  { id: 'rel_crown', name: '空間折疊帝國總印', hint: '驚魂帝國總估值達 $60,000', check: (s) => computeEmpireValuation(s) >= 60000 },
];

// 81-90: 10 項高階營運政策開關
export const V5_POLICIES: V5PolicyDef[] = [
  { id: 'pol_no_glow', name: '午夜場禁戴發光手錶公約', cashPerSession: 20, satBonus: 2, effectSummary: '暗場沉浸度上升 · 滿意 +2' },
  { id: 'pol_couple_hand', name: '情侶雙人牽手通關折扣', cashPerSession: 35, satBonus: 1, effectSummary: '提升雙人回訪率 · +$35/場' },
  { id: 'pol_leaderboard', name: '硬核玩家破關計時排行榜', cashPerSession: 45, satBonus: 1, effectSummary: '激發二刷競速熱潮 · +$45/場' },
  { id: 'pol_ginger_tea', name: '雨夜免費熱薑茶暖心招待', cashPerSession: -15, satBonus: 3, effectSummary: '極致待客體驗 · 滿意 +3' },
  { id: 'pol_survey_raffle', name: '離場掃碼問卷抽周邊券', cashPerSession: 30, satBonus: 1, effectSummary: '穩定累積口碑與周邊 · +$30/場' },
  { id: 'pol_nda', name: '出口「嚴禁劇透」保密印章', cashPerSession: 25, satBonus: 2, effectSummary: '保護劇情反轉驚喜 · 滿意 +2' },
  { id: 'pol_backstage_tour', name: '非尖峰後台機關導覽時段', cashPerSession: 60, satBonus: 1, effectSummary: '額外導覽票收入 · +$60/場' },
  { id: 'pol_cosplay', name: '變裝入場享紀念拍立得優惠', cashPerSession: 40, satBonus: 2, effectSummary: '社群打卡曝光大增 · +$40/場' },
  { id: 'pol_student', name: '大學生憑證夜間包場專案', cashPerSession: 50, satBonus: 1, effectSummary: '穩定平日夜場客源 · +$50/場' },
  { id: 'pol_referral', name: '熟客帶新客專屬推薦碼', cashPerSession: 55, satBonus: 1, effectSummary: '會員裂變帶動營收 · +$55/場' },
];

export function createInitialV5State(): V5State {
  return {
    ownedUpgrades: [],
    activePolicies: [],
    unlockedRelics: [],
  };
}

/** 有限數字守門：非有限值（NaN / Infinity / 字串）回落 fallback */
function finiteNum(raw: unknown, fallback: number): number {
  const n = Number(raw);
  return Number.isFinite(n) ? n : fallback;
}

export function migrateV5State(partial?: Partial<V5State>): V5State {
  const base = createInitialV5State();
  if (!partial) return base;
  const upgradeIds = new Set(V5_UPGRADES.map((u) => u.id));
  const policyIds = new Set(V5_POLICIES.map((p) => p.id));
  const relicIds = new Set(V5_RELICS.map((r) => r.id));
  const filterIds = (raw: unknown, valid: Set<string>): string[] =>
    Array.isArray(raw)
      ? Array.from(
          new Set(raw.filter((id): id is string => typeof id === 'string' && valid.has(id))),
        )
      : [];
  return {
    ownedUpgrades: filterIds(partial.ownedUpgrades, upgradeIds),
    activePolicies: filterIds(partial.activePolicies, policyIds),
    unlockedRelics: filterIds(partial.unlockedRelics, relicIds),
  };
}

export function buyV5Upgrade(
  state: GameState,
  upgradeId: string,
): { nextState: GameState; ok: boolean; error?: string } {
  const def = V5_UPGRADES.find((u) => u.id === upgradeId);
  if (!def) return { nextState: state, ok: false, error: '找不到典藏升級項目' };
  const v5 = state.v5 ?? createInitialV5State();
  if (v5.ownedUpgrades.includes(upgradeId)) {
    return { nextState: state, ok: false, error: '已安裝此項目' };
  }
  const cash = finiteNum(state.cash, 0);
  if (cash < def.cost) {
    return { nextState: state, ok: false, error: `資金不足（需 $${def.cost}）` };
  }
  const next: GameState = {
    ...state,
    cash: cash - def.cost,
    v5: { ...v5, ownedUpgrades: [...v5.ownedUpgrades, upgradeId] },
  };
  return { nextState: evaluateV5Relics(next), ok: true };
}

export function toggleV5Policy(state: GameState, policyId: string): GameState {
  const v5 = state.v5 ?? createInitialV5State();
  const policyDef = V5_POLICIES.find((p) => p.id === policyId);
  if (!policyDef) return state;
  const exists = v5.activePolicies.includes(policyId);
  const nextPolicies = exists
    ? v5.activePolicies.filter((p) => p !== policyId)
    : [...v5.activePolicies, policyId];
  return {
    ...state,
    v5: { ...v5, activePolicies: nextPolicies },
  };
}

export function enableRecommendedPolicies(state: GameState): GameState {
  const v5 = state.v5 ?? createInitialV5State();
  const allPositive = V5_POLICIES.filter((p) => p.cashPerSession >= 0).map((p) => p.id);
  const merged = Array.from(new Set([...v5.activePolicies, ...allPositive]));
  return {
    ...state,
    v5: { ...v5, activePolicies: merged },
  };
}

export function autoInvestV5Batch(
  state: GameState,
  maxItems = 5,
): { nextState: GameState; boughtCount: number } {
  let cur = state;
  let boughtCount = 0;
  for (let i = 0; i < maxItems; i++) {
    const owned = new Set(cur.v5?.ownedUpgrades ?? []);
    const affordable = V5_UPGRADES.filter((u) => !owned.has(u.id) && cur.cash >= u.cost).sort(
      (a, b) => a.cost - b.cost,
    );
    if (affordable.length === 0) break;
    const res = buyV5Upgrade(cur, affordable[0].id);
    if (!res.ok) break;
    cur = res.nextState;
    boughtCount += 1;
  }
  return { nextState: cur, boughtCount };
}

export function evaluateV5Relics(state: GameState): GameState {
  const v5 = state.v5 ?? createInitialV5State();
  const unlocked = [...v5.unlockedRelics];
  let newlyFound = 0;
  for (const r of V5_RELICS) {
    if (!unlocked.includes(r.id) && r.check(state)) {
      unlocked.push(r.id);
      newlyFound += 1;
    }
  }
  if (newlyFound === 0) return state;
  return {
    ...state,
    v5: { ...v5, unlockedRelics: unlocked },
  };
}

export function computePrestigeMultiplier(state: GameState): number {
  const val = Math.max(0, finiteNum(computeEmpireValuation(state), 0));
  const relics = state.v5?.unlockedRelics?.length ?? 0;
  const raw = 1 + Math.min(2.5, val / 80000 + relics * 0.08);
  return Number(Number.isFinite(raw) ? raw.toFixed(2) : 1);
}

export function applyV5SettlementEffects(
  state: GameState,
  report: SessionReport,
  wasForcedStop: boolean,
): GameState {
  const evaluated = evaluateV5Relics(state);
  if (wasForcedStop) return evaluated;

  const v5 = evaluated.v5 ?? createInitialV5State();
  const ownedSet = new Set(v5.ownedUpgrades);
  const polSet = new Set(v5.activePolicies);

  let cashDelta = v5.unlockedRelics.length * 45;
  let satDelta = 0;

  for (const u of V5_UPGRADES) {
    if (ownedSet.has(u.id)) {
      cashDelta += finiteNum(u.cashPerSession, 0);
      satDelta += finiteNum(u.satBonus, 0);
    }
  }
  for (const p of V5_POLICIES) {
    if (polSet.has(p.id)) {
      cashDelta += finiteNum(p.cashPerSession, 0);
      satDelta += finiteNum(p.satBonus, 0);
    }
  }

  report.satisfaction = Math.max(0, Math.min(100, finiteNum(report.satisfaction, 0) + Math.min(18, satDelta)));
  report.netProfit = finiteNum(report.netProfit, 0) + cashDelta;

  return {
    ...evaluated,
    cash: Math.max(0, finiteNum(evaluated.cash, 0) + cashDelta),
    totalEarned: finiteNum(evaluated.totalEarned, 0) + Math.max(0, cashDelta),
  };
}
