import type { GameState, SessionReport } from './types';
import { computeEmpireValuation, createInitialV3State } from './v3Systems';

export type V4DomainId = 'arch' | 'rig' | 'biz' | 'city';

export interface V4FacilityDef {
  id: string;
  domain: V4DomainId;
  name: string;
  maxLevel: number; // 1 = one-time, 3 = tiered Lv.0..3
  baseCost: number;
  stepCost: number;
  effectSummary: string;
  description: string;
}

export interface V4LegendBadgeDef {
  id: string;
  title: string;
  description: string;
  rewardCash: number;
  check: (state: GameState) => boolean;
}

export interface V4State {
  /** Map of facility id -> current level (0..maxLevel) */
  levels: Record<string, number>;
  /** One-time corporate bond issued */
  bondIssued: boolean;
  /** Annual passes issued count */
  annualPassCount: number;
  /** Unlocked v4 legend badge IDs */
  legendBadges: string[];
}

/** 40 concrete v4.0 facilities & policies across 4 domains (10 each) */
export const V4_FACILITIES: V4FacilityDef[] = [
  // === Domain 1: 建築與空間折疊工程 (1-10) ===
  { id: 'v4_soundproofing', domain: 'arch', name: '專業隔音與低頻殘響牆', maxLevel: 3, baseCost: 420, stepCost: 300, effectSummary: '每級滿意 +1.5 · 隔絕門外車流噪音', description: '高密度吸音棉與低頻共鳴夾層，讓館內極致安靜。' },
  { id: 'v4_floor_guides', domain: 'arch', name: '地面誘導光條系統', maxLevel: 1, baseCost: 560, stepCost: 0, effectSummary: '強制停工補償 -15% · 流暢度提升', description: '於走廊踢腳板埋設微光引導條，緊急疏散更迅速。' },
  { id: 'v4_hvac', domain: 'arch', name: '工業級恆溫除濕空調', maxLevel: 3, baseCost: 480, stepCost: 340, effectSummary: '每級設備耗損 -8%', description: '穩定濕度與溫度，大幅延長精密氣動機關壽命。' },
  { id: 'v4_portal_anchor', domain: 'arch', name: '空間折疊穩定錨', maxLevel: 3, baseCost: 620, stepCost: 450, effectSummary: '每級門票總收益 +4%', description: '強化總大廳與各折疊場域的空間連接穩定度。' },
  { id: 'v4_vault_storage', domain: 'arch', name: '地下備品儲藏庫', maxLevel: 1, baseCost: 680, stepCost: 0, effectSummary: '每場保養材料費 -$25', description: '大宗採購維修耗材與霧油，顯著壓低單場維護成本。' },
  { id: 'v4_antislip_mat', domain: 'arch', name: '門外防滑吸濕迎賓地墊', maxLevel: 1, baseCost: 340, stepCost: 0, effectSummary: '城外雨天／雷暴滿意 +2', description: '鋪設於正門雨遮下方，保持大廳入口乾爽安全。' },
  { id: 'v4_queue_display', domain: 'arch', name: '門外智慧叫號燈牌', maxLevel: 1, baseCost: 590, stepCost: 0, effectSummary: '門票收益 +5% · 降低排隊流失', description: '於窄門旁即時顯示各主題館下場候位時間。' },
  { id: 'v4_solar_panels', domain: 'arch', name: '屋頂太陽能輔助配電板', maxLevel: 3, baseCost: 520, stepCost: 380, effectSummary: '每級綠能供電 +15 kW', description: '為建築提供輔助綠電，減輕高壓配電箱過載壓力。' },
  { id: 'v4_fire_cert', domain: 'arch', name: '甲級消防安全認證', maxLevel: 1, baseCost: 760, stepCost: 0, effectSummary: '保費減免 20% · 口碑保護', description: '通過最高規格消防安檢，提升顧客信任度。' },
  { id: 'v4_vip_lounge', domain: 'arch', name: '大廳精品候客沙發區', maxLevel: 1, baseCost: 640, stepCost: 0, effectSummary: '每場基礎滿意度 +2', description: '為報到等候客團提供復古皮質沙發與溫馨燈光。' },

  // === Domain 2: 密室機關與演出黑科技 (11-20) ===
  { id: 'v4_hologram', domain: 'rig', name: '立體全息投影幽靈模組', maxLevel: 3, baseCost: 640, stepCost: 460, effectSummary: '每級滿意 +2 · 零磨耗驚嚇', description: '非接觸式全息人影投射，幾乎無機械磨損。' },
  { id: 'v4_infrasound', domain: 'rig', name: '18Hz 次聲波壓迫發射器', maxLevel: 1, baseCost: 820, stepCost: 0, effectSummary: '每場滿意 +3 · 強化心理恐懼', description: '以極低頻共振引發生理性不安，無需跳臉即具張力。' },
  { id: 'v4_haptic_floor', domain: 'rig', name: '地板微震動觸覺矩陣', maxLevel: 3, baseCost: 580, stepCost: 420, effectSummary: '每級滿意 +2 · 強化臨場感', description: '連動輪椅與培養槽衝擊，從腳底傳遞真實震動。' },
  { id: 'v4_adaptive_ai', domain: 'rig', name: 'AI 動態難度微調晶片', maxLevel: 1, baseCost: 1100, stepCost: 0, effectSummary: '自動壓低卡關扣分 · 滿意 +3', description: '即時偵測客團停留時間並微調場內線索亮度。' },
  { id: 'v4_oneway_mirrors', domain: 'rig', name: '雙向單面透視觀察鏡', maxLevel: 1, baseCost: 720, stepCost: 0, effectSummary: '演員執勤滿意額外 +2', description: '讓後台演員精準掌握盲區死角與出擊節奏。' },
  { id: 'v4_laser_fog', domain: 'rig', name: '煙霧雷射光束切割矩陣', maxLevel: 1, baseCost: 890, stepCost: 0, effectSummary: '周邊與寫真收益 +$35/場', description: '配合貼地冷霧營造電影級光影，大幅提升拍照率。' },
  { id: 'v4_voice_synth', domain: 'rig', name: '多語系復古廣播劇本庫', maxLevel: 3, baseCost: 440, stepCost: 320, effectSummary: '每級滿意 +1.5 · 氛圍升級', description: '動態切換失真廣播台詞，二刷玩家仍有新鮮感。' },
  { id: 'v4_auto_reset', domain: 'rig', name: '中場自動復位機械臂', maxLevel: 1, baseCost: 960, stepCost: 0, effectSummary: '保養費 -$30/場 · 減輕技師負擔', description: '客團離場後自動歸位道具與機關卡榫。' },
  { id: 'v4_heartrate_bands', domain: 'rig', name: '穿戴式心率感應手環', maxLevel: 1, baseCost: 840, stepCost: 0, effectSummary: '每位遊客額外消費 +$15', description: '紀錄客團驚嚇最高心率並印製專屬挑戰紀念卡。' },
  { id: 'v4_grand_finale', domain: 'rig', name: '四館聯動大停電壓軸彩蛋', maxLevel: 1, baseCost: 1650, stepCost: 0, effectSummary: '每場額外口碑 +1 · 滿意 +3', description: '全館尾段同步暗場 2 秒並釋放重低音收尾震懾。' },

  // === Domain 3: 商業模式、IP 授權與金融工具 (21-30) ===
  { id: 'v4_corp_tb', domain: 'biz', name: '企業團建（Team Building）專案', maxLevel: 1, baseCost: 1150, stepCost: 0, effectSummary: '每 3 場觸發企業包場 +$680', description: '承接科技業與新創公司平日包場團隊挑戰。' },
  { id: 'v4_ip_license', domain: 'biz', name: '《封院檔案》小說漫畫 IP 授權', maxLevel: 3, baseCost: 900, stepCost: 650, effectSummary: '每級每場版稅 +$110', description: '將各館原創世界觀授權出版，建立穩定文創版稅。' },
  { id: 'v4_livestream', domain: 'biz', name: '精選視角付費實境直播', maxLevel: 1, baseCost: 1050, stepCost: 0, effectSummary: '每場直播分潤 +$160', description: '經客團同意後直播精彩解謎片段，賺取線上打賞。' },
  { id: 'v4_ota_partner', domain: 'biz', name: '跨城旅遊票券平台上架', maxLevel: 3, baseCost: 680, stepCost: 520, effectSummary: '每級門票總收益 +5%', description: '串接大型旅遊電商導流外地觀光客團。' },
  { id: 'v4_board_game', domain: 'biz', name: '《驚魂館》聯名桌上遊戲', maxLevel: 1, baseCost: 920, stepCost: 0, effectSummary: '每位遊客額外周邊 +$24', description: '於出口紀念品台獨家販售同名推理桌遊。' },
  { id: 'v4_property_deed', domain: 'biz', name: '買斷臨街透天店面產權', maxLevel: 1, baseCost: 8500, stepCost: 0, effectSummary: '永久免除場次租金開支 $50/場', description: '徹底買下這扇窄門所在的城市店面，成為不動產大亨。' },
  { id: 'v4_tax_advisor', domain: 'biz', name: '文創節稅與財務顧問', maxLevel: 1, baseCost: 1280, stepCost: 0, effectSummary: '每場淨利額外留存 +4%', description: '合法規劃文創投資抵減，擴大長期資本累積。' },
  { id: 'v4_vending_matrix', domain: 'biz', name: '大廳無人周邊販賣機矩陣', maxLevel: 3, baseCost: 460, stepCost: 340, effectSummary: '每級每場純利 +$65', description: '全自動販售飲料、暖暖包與盲盒鑰匙圈。' },
  { id: 'v4_gift_voucher', domain: 'biz', name: '節慶禮物卡與企業兌換券', maxLevel: 1, baseCost: 740, stepCost: 0, effectSummary: '每場額外營收 +$95', description: '推出精裝實體禮物券，提升送禮與二刷意願。' },
  { id: 'v4_brand_docu', domain: 'biz', name: '幕後機關紀錄片串流上架', maxLevel: 1, baseCost: 1400, stepCost: 0, effectSummary: '每場都市熱度 +2 · 版稅 +$120', description: '揭秘空間折疊工藝，讓品牌躍升國際話題。' },

  // === Domain 4: 團隊文化、學院培育與門外城市聯動 (31-40) ===
  { id: 'v4_acting_academy', domain: 'city', name: '驚魂演藝培訓學院', maxLevel: 1, baseCost: 1250, stepCost: 0, effectSummary: '全員滿意貢獻 +2 · 士氣加速提升', description: '系統化訓練演員走位、呼吸聲控與即興反應。' },
  { id: 'v4_night_cafe', domain: 'city', name: '員工夜班宵夜與手沖咖啡吧', maxLevel: 1, baseCost: 580, stepCost: 0, effectSummary: '每場團隊士氣 +3', description: '深夜營運也能隨時補充熱食，士氣常保巔峰。' },
  { id: 'v4_staff_health', domain: 'city', name: '全體員工醫療與職災保障', maxLevel: 1, baseCost: 700, stepCost: 0, effectSummary: '口碑穩定 +1 · 士氣下限提高', description: '完善夜間工作防護與保險，打造幸福鬼屋團隊。' },
  { id: 'v4_store_manager', domain: 'city', name: '資深駐店總經理代理制', maxLevel: 1, baseCost: 1800, stepCost: 0, effectSummary: '每場全館滿意 +3 · 收益 +$130', description: '聘請專業經理人協助盯場調度，大幅提升營運品質。' },
  { id: 'v4_taxi_stand', domain: 'city', name: '門外深夜計程車招呼站', maxLevel: 1, baseCost: 780, stepCost: 0, effectSummary: '3D 門外立牌 · 00:00 後收益 +14%', description: '於窄門外馬路旁設專屬計程車排班站，深夜散場無憂。' },
  { id: 'v4_led_ticker', domain: 'city', name: '門外電子霓虹跑馬燈條', maxLevel: 1, baseCost: 660, stepCost: 0, effectSummary: '3D 門面燈條 · 每場都市熱度 +2', description: '於門外上方加裝流動霓虹資訊條，吸引路過車流注目。' },
  { id: 'v4_community_fund', domain: 'city', name: '窄門鄰里敦親睦鄰基金', maxLevel: 1, baseCost: 520, stepCost: 0, effectSummary: '口碑防護 · 每 4 場口碑 +1', description: '定期贊助同街區鄰里夜間照明，建立良好社區關係。' },
  { id: 'v4_film_permit', domain: 'city', name: '恐怖電影實景取景租借', maxLevel: 1, baseCost: 1350, stepCost: 0, effectSummary: '每 5 場劇組租金 +$1,200', description: '非營業時段出借逼真場景予影視劇組拍攝。' },
  { id: 'v4_multilang', domain: 'city', name: '四語系國際觀光導覽系統', maxLevel: 1, baseCost: 980, stepCost: 0, effectSummary: '門票總收益 +8%', description: '支援中、英、日、韓四語提示，吸引國際自由行旅客。' },
  { id: 'v4_intern_program', domain: 'city', name: '劇場設計系產學實習合作', maxLevel: 1, baseCost: 860, stepCost: 0, effectSummary: '人事薪資支出 -15%', description: '與藝術大學合作引進舞台與燈光實習生支援場務。' },
];

export const V4_LEGEND_BADGES: V4LegendBadgeDef[] = [
  { id: 'leg_property', title: '臨街不動產大亨', description: '買斷窄門所在的臨街透天店面產權。', rewardCash: 1500, check: (s) => (s.v4?.levels?.v4_property_deed ?? 0) >= 1 },
  { id: 'leg_valuation', title: '十萬估值驚魂帝國', description: '驚魂帝國總估值突破 $100,000。', rewardCash: 3000, check: (s) => computeEmpireValuation(s) >= 100000 },
  { id: 'leg_tech_master', title: '全維度設施制霸', description: '累計安裝至少 15 項旗艦總部設施升級。', rewardCash: 2000, check: (s) => Object.values(s.v4?.levels ?? {}).reduce((a, b) => a + b, 0) >= 15 },
  { id: 'leg_all_stars', title: '五星全館傳奇', description: '同時擁有 4 座主題館與至少 2 間特許加盟分店。', rewardCash: 2500, check: (s) => (s.unlockedVenues?.length ?? 1) >= 4 && (s.franchiseCount ?? 0) >= 2 },
  { id: 'leg_triple_award', title: '金嚇獎三連霸', description: '累計奪得 3 座年度密室「金嚇獎」。', rewardCash: 3500, check: (s) => (s.v3?.annualAwardCount ?? 0) >= 3 },
  { id: 'leg_urban_myth', title: '全城都市神話', description: '都市傳說熱度達到 100 滿值。', rewardCash: 1800, check: (s) => (s.v3?.urbanLegendHeat ?? 0) >= 100 },
];

export function createInitialV4State(): V4State {
  return {
    levels: {},
    bondIssued: false,
    annualPassCount: 0,
    legendBadges: [],
  };
}

/** 有限數字守門：非有限值（NaN / Infinity / 字串）回落 fallback */
function finiteNum(raw: unknown, fallback: number): number {
  const n = Number(raw);
  return Number.isFinite(n) ? n : fallback;
}

export function migrateV4State(partial?: Partial<V4State>): V4State {
  const base = createInitialV4State();
  if (!partial) return base;
  const catalogIds = new Set(V4_FACILITIES.map((f) => f.id));
  const levels: Record<string, number> = {};
  if (partial.levels && typeof partial.levels === 'object') {
    for (const [k, v] of Object.entries(partial.levels)) {
      const def = V4_FACILITIES.find((f) => f.id === k);
      if (!catalogIds.has(k) || !def) continue;
      levels[k] = Math.max(0, Math.min(def.maxLevel, Math.round(finiteNum(v, 0))));
    }
  }
  const legendBadges = Array.isArray(partial.legendBadges)
    ? [...new Set(partial.legendBadges.filter((id): id is string => typeof id === 'string'))]
    : [];
  return {
    levels,
    bondIssued: Boolean(partial.bondIssued),
    annualPassCount: Math.max(0, Math.round(finiteNum(partial.annualPassCount, 0))),
    legendBadges,
  };
}

export function getV4FacilityLevel(state: GameState, id: string): number {
  return state.v4?.levels?.[id] ?? 0;
}

export function getV4FacilityCost(def: V4FacilityDef, currentLevel: number): number {
  return def.baseCost + currentLevel * def.stepCost;
}

export function upgradeV4Facility(
  state: GameState,
  facilityId: string,
): { nextState: GameState; ok: boolean; cost: number; error?: string } {
  const def = V4_FACILITIES.find((f) => f.id === facilityId);
  if (!def) return { nextState: state, ok: false, cost: 0, error: '找不到設施項目' };
  const v4 = state.v4 ?? createInitialV4State();
  const curLv = Math.max(0, Math.min(def.maxLevel, Math.round(finiteNum(v4.levels[facilityId], 0))));
  if (curLv >= def.maxLevel) {
    return { nextState: state, ok: false, cost: 0, error: '已達最高等級' };
  }
  const cost = getV4FacilityCost(def, curLv);
  const cash = finiteNum(state.cash, 0);
  if (cash < cost) {
    return { nextState: state, ok: false, cost, error: `資金不足（需 $${cost.toLocaleString()}）` };
  }
  const nextLevels = { ...v4.levels, [facilityId]: curLv + 1 };
  const nextState: GameState = {
    ...state,
    cash: cash - cost,
    v4: { ...v4, levels: nextLevels },
  };
  return { nextState: evaluateV4LegendBadges(nextState), ok: true, cost };
}

export function issueCorporateBond(
  state: GameState,
): { nextState: GameState; ok: boolean; error?: string } {
  const v4 = state.v4 ?? createInitialV4State();
  if (v4.bondIssued) return { nextState: state, ok: false, error: '企業長期債券已發行過' };
  const reputation = Math.max(0, Math.min(100, finiteNum(state.reputation, 0)));
  if (reputation < 75) return { nextState: state, ok: false, error: '需口碑達 75 方可發行企業債券' };
  const cash = finiteNum(state.cash, 0);
  return {
    nextState: {
      ...state,
      cash: cash + 6000,
      v4: { ...v4, bondIssued: true },
      activeEventBanner: {
        id: `bond_${state.sessionCount}`,
        title: '企業債券募資成功！',
        description: '市場投資人踴躍認購驚魂館長期債券，一次注入大額擴張資本。',
        impactText: '立即獲得現金 +$6,000（每場票息僅 $95）',
        tone: 'positive',
        sessionNumber: state.sessionCount + 1,
      },
    },
    ok: true,
  };
}

export function launchAnnualPass(
  state: GameState,
): { nextState: GameState; ok: boolean; error?: string } {
  const v4 = state.v4 ?? createInitialV4State();
  if (v4.annualPassCount >= 3) return { nextState: state, ok: false, error: '年度限量通行證已全數售罄' };
  const reputation = Math.max(0, Math.min(100, finiteNum(state.reputation, 0)));
  if (reputation < 60) return { nextState: state, ok: false, error: '需口碑達 60 方可發行年卡' };
  const cash = finiteNum(state.cash, 0);
  return {
    nextState: {
      ...state,
      cash: cash + 1800,
      totalEarned: finiteNum(state.totalEarned, 0) + 1800,
      loyaltyMembers: Math.max(0, Math.round(finiteNum(state.loyaltyMembers ?? 0, 0))) + 15,
      v4: { ...v4, annualPassCount: v4.annualPassCount + 1 },
    },
    ok: true,
  };
}

/** Smart one-click investor: buys the cheapest affordable v4 facility */
export function autoInvestV4(
  state: GameState,
): { nextState: GameState; ok: boolean; boughtName?: string } {
  const candidates = V4_FACILITIES.map((f) => {
    const lv = getV4FacilityLevel(state, f.id);
    return { f, lv, cost: getV4FacilityCost(f, lv) };
  })
    .filter((x) => x.lv < x.f.maxLevel && state.cash >= x.cost)
    .sort((a, b) => a.cost - b.cost);

  if (candidates.length === 0) return { nextState: state, ok: false };
  const pick = candidates[0];
  const res = upgradeV4Facility(state, pick.f.id);
  return { nextState: res.nextState, ok: res.ok, boughtName: pick.f.name };
}

export function evaluateV4LegendBadges(state: GameState): GameState {
  const v4 = state.v4 ?? createInitialV4State();
  const badges = [...v4.legendBadges];
  let bonus = 0;
  for (const b of V4_LEGEND_BADGES) {
    if (!badges.includes(b.id) && b.check(state)) {
      badges.push(b.id);
      bonus += Math.max(0, finiteNum(b.rewardCash, 0));
    }
  }
  if (bonus === 0) return state;
  return {
    ...state,
    cash: finiteNum(state.cash, 0) + bonus,
    totalEarned: finiteNum(state.totalEarned, 0) + bonus,
    v4: { ...v4, legendBadges: badges },
  };
}

export function computeExecutiveGrade(state: GameState): {
  grade: 'S' | 'A' | 'B' | 'C';
  score: number;
  passivePerSession: number;
} {
  const lv = (id: string) => getV4FacilityLevel(state, id);
  const totalV4Levels = Object.values(state.v4?.levels ?? {})
    .map((n) => Math.max(0, Math.round(finiteNum(n, 0))))
    .reduce((a, b) => a + b, 0);
  const reputation = Math.max(0, Math.min(100, finiteNum(state.reputation, 0)));
  const score = Math.min(
    100,
    Math.round(
      reputation * 0.45 +
        Math.min(25, totalV4Levels * 1.2) +
        finiteNum(state.v3?.staffMorale ?? 75, 75) * 0.15 +
        finiteNum(state.v3?.urbanLegendHeat ?? 20, 20) * 0.15,
    ),
  );
  const grade: 'S' | 'A' | 'B' | 'C' = score >= 85 ? 'S' : score >= 68 ? 'A' : score >= 50 ? 'B' : 'C';
  const passivePerSession =
    lv('v4_ip_license') * 110 +
    lv('v4_livestream') * 160 +
    lv('v4_vending_matrix') * 65 +
    lv('v4_gift_voucher') * 95 +
    lv('v4_brand_docu') * 120 +
    lv('v4_store_manager') * 130 +
    (state.franchiseCount ?? 0) * 280;
  return { grade, score, passivePerSession };
}

/** Applies all v4.0 facilities' cash, satisfaction, heat, solar power, rent & legend badge effects */
export function applyV4SettlementEffects(
  state: GameState,
  report: SessionReport,
  wasForcedStop: boolean,
): GameState {
  const v4 = state.v4 ?? createInitialV4State();
  const lv = (id: string) => v4.levels[id] ?? 0;

  let cashDelta = 0;
  let satDelta = 0;
  let repDelta = 0;
  let heatDelta = 0;
  let moraleDelta = 0;

  // 結算欄位守門：非有限值回落 0
  const ticketRevenue = finiteNum(report.ticketRevenue, 0);
  const groupSize = Math.max(0, Math.round(finiteNum(report.groupSize, 0)));
  const staffSalaryCost = Math.max(0, finiteNum(report.staffSalaryCost ?? 0, 0));
  report.satisfaction = Math.max(0, Math.min(100, finiteNum(report.satisfaction, 0)));

  if (!wasForcedStop) {
    // Revenue multipliers (portal anchor + queue display + OTA + multi-lang + midnight taxi)
    const revMult =
      lv('v4_portal_anchor') * 0.04 +
      lv('v4_queue_display') * 0.05 +
      lv('v4_ota_partner') * 0.05 +
      lv('v4_multilang') * 0.08 +
      (lv('v4_taxi_stand') > 0 && (state.nightHour ?? 19) >= 24 ? 0.14 : 0);
    cashDelta += Math.round(ticketRevenue * revMult);

    // Flat & per-guest passive revenue streams
    cashDelta +=
      lv('v4_ip_license') * 110 +
      lv('v4_livestream') * 160 +
      lv('v4_vending_matrix') * 65 +
      lv('v4_gift_voucher') * 95 +
      lv('v4_brand_docu') * 120 +
      lv('v4_store_manager') * 130 +
      lv('v4_laser_fog') * 35 +
      (lv('v4_heartrate_bands') * 15 + lv('v4_board_game') * 24) * groupSize;

    // Periodic big events (Corp TB every 3 sessions, Film Location every 5 sessions)
    if (lv('v4_corp_tb') > 0 && report.sessionNumber % 3 === 0) cashDelta += 680;
    if (lv('v4_film_permit') > 0 && report.sessionNumber % 5 === 0) cashDelta += 1200;

    // Maintenance & salary reductions (Vault, Auto-Reset, Property Deed, Intern Program)
    cashDelta += lv('v4_vault_storage') * 25 + lv('v4_auto_reset') * 30 + lv('v4_property_deed') * 50;
    if (lv('v4_intern_program') > 0 && staffSalaryCost > 0) {
      cashDelta += Math.round(staffSalaryCost * 0.15);
    }

    // Corporate bond coupon
    if (v4.bondIssued) cashDelta -= 95;

    // Tax advisor net profit retention +4%
    const netProfit = finiteNum(report.netProfit, 0);
    if (lv('v4_tax_advisor') > 0 && netProfit + cashDelta > 0) {
      cashDelta += Math.round((netProfit + cashDelta) * 0.04);
    }

    // Satisfaction & Reputation bonuses
    satDelta +=
      Math.round(lv('v4_soundproofing') * 1.5) +
      lv('v4_vip_lounge') * 2 +
      lv('v4_hologram') * 2 +
      lv('v4_infrasound') * 3 +
      lv('v4_haptic_floor') * 2 +
      lv('v4_adaptive_ai') * 3 +
      lv('v4_oneway_mirrors') * 2 +
      Math.round(lv('v4_voice_synth') * 1.5) +
      lv('v4_grand_finale') * 3 +
      lv('v4_acting_academy') * 2 +
      lv('v4_store_manager') * 3;

    if (lv('v4_antislip_mat') > 0 && (state.weather === 'rain' || state.weather === 'storm')) {
      satDelta += 2;
    }

    if (lv('v4_grand_finale') > 0) repDelta += 1;
    if (lv('v4_staff_health') > 0 && report.sessionNumber % 3 === 0) repDelta += 1;
    if (lv('v4_community_fund') > 0 && report.sessionNumber % 4 === 0) repDelta += 1;

    heatDelta += lv('v4_led_ticker') * 2 + lv('v4_brand_docu') * 2;
    moraleDelta += lv('v4_night_cafe') * 3 + lv('v4_acting_academy') * 2;
  } else if (lv('v4_floor_guides') > 0 && finiteNum(report.compensationCost, 0) > 0) {
    const compensationCost = Math.max(0, finiteNum(report.compensationCost, 0));
    const saved = Math.round(compensationCost * 0.15);
    report.compensationCost = compensationCost - saved;
    cashDelta += saved;
  }

  report.satisfaction = Math.max(0, Math.min(100, report.satisfaction + satDelta));
  report.netProfit = finiteNum(report.netProfit, 0) + cashDelta;

  const prevV3 = state.v3 ?? createInitialV3State();
  const nextState: GameState = {
    ...state,
    cash: Math.max(0, finiteNum(state.cash, 0) + cashDelta),
    totalEarned: finiteNum(state.totalEarned, 0) + Math.max(0, cashDelta),
    reputation: Math.max(0, Math.min(100, finiteNum(state.reputation, 0) + repDelta)),
    v3: {
      ...prevV3,
      urbanLegendHeat: Math.max(0, Math.min(100, finiteNum(prevV3.urbanLegendHeat, 20) + heatDelta)),
      staffMorale: Math.max(0, Math.min(100, finiteNum(prevV3.staffMorale, 75) + moraleDelta)),
    },
  };
  return evaluateV4LegendBadges(nextState);
}
