import type { GameState, SessionReport } from './types';

export type V15CategoryId =
  | 'wing_a_craft'
  | 'wing_b_craft'
  | 'wing_c_craft'
  | 'multiplex_halls'
  | 'street_queue'
  | 'crew_welfare'
  | 'overclock_grid'
  | 'sensory_fx'
  | 'merch_retail'
  | 'global_corp';

export interface V15CategoryMeta {
  id: V15CategoryId;
  label: string;
  shortLabel: string;
  accentHex: string;
}

export interface V15UpgradeDef {
  id: string;
  category: V15CategoryId;
  name: string;
  cost: number;
  cashPerSession: number;
  satisfactionBonus: number;
  wearReductionPct: number;
  powerSavedKw: number;
  corridorBoostPct: number;
}

export interface V15State {
  ownedIds: string[];
}

export const V15_CATEGORIES: V15CategoryMeta[] = [
  { id: 'wing_a_craft', label: 'A 翼・醫療禁區精修', shortLabel: 'A翼精修', accentHex: '#34d399' },
  { id: 'wing_b_craft', label: 'B 翼・古宅劇院精修', shortLabel: 'B翼精修', accentHex: '#f59e0b' },
  { id: 'wing_c_craft', label: 'C 翼・深淵星界精修', shortLabel: 'C翼精修', accentHex: '#38bdf8' },
  { id: 'multiplex_halls', label: '三翼走廊與岔口導引', shortLabel: '三翼走廊', accentHex: '#6ee7b7' },
  { id: 'street_queue', label: '門外街道與候場體驗', shortLabel: '門外候場', accentHex: '#93c5fd' },
  { id: 'crew_welfare', label: '演職團隊與安全福利', shortLabel: '團隊福利', accentHex: '#4ade80' },
  { id: 'overclock_grid', label: '超頻調度與能源節省', shortLabel: '超頻節能', accentHex: '#fbbf24' },
  { id: 'sensory_fx', label: '沉浸香氛與聲光細節', shortLabel: '聲光香氛', accentHex: '#c4b5fd' },
  { id: 'merch_retail', label: '周邊文創與聯名零售', shortLabel: '文創零售', accentHex: '#fda4af' },
  { id: 'global_corp', label: '集團資本與全球營運', shortLabel: '全球營運', accentHex: '#fb7185' },
];

const CATEGORY_SPECS: Record<
  V15CategoryId,
  {
    prefix: string;
    baseCost: number;
    costStep: number;
    baseCash: number;
    cashStep: number;
    satEach: number;
    wearEach: number;
    powerEach: number;
    corridorEach: number;
    names: string[];
  }
> = {
  wing_a_craft: {
    prefix: 'v15_a',
    baseCost: 520,
    costStep: 110,
    baseCash: 28,
    cashStep: 6,
    satEach: 0.12,
    wearEach: 0.2,
    powerEach: 0,
    corridorEach: 0,
    names: [
      '急診輪床靜音培林', '手術室冷光頻閃校準', '藥劑櫃防震磁吸門扣', '病歷牆泛黃背光燈箱',
      '隔離廊防滑微紋地磚', '點滴架電磁微擺模組', '重症監護假警報音箱', '布草間氣動落幕簾',
      '停屍櫃銅牌夜光塗層', '解剖室低溫模擬霧管', '無影燈色溫瞬切晶片', '冷庫門防夾氣囊緩衝',
      '培養槽恆壓氣泡幫浦', '洗消通道藍紫光柵', '離心室警示紅燈矩陣', '零號密室氣閘減壓閥',
      '檔案室紫外線密碼墨', '護理站老座機自動鈴', '地下管線滴水共鳴器', 'A 翼全區防潮除霧機',
    ],
  },
  wing_b_craft: {
    prefix: 'v15_b',
    baseCost: 620,
    costStep: 120,
    baseCash: 34,
    cashStep: 7,
    satEach: 0.14,
    wearEach: 0.2,
    powerEach: 0,
    corridorEach: 0,
    names: [
      '天井青石苔蘚光影貼', '木廊紅燈籠磁浮擺軸', '雕花窗紙掠影投影盒', '書齋古琴無弦共鳴器',
      '祠堂電子香燭防風罩', '八卦銅鏡偏光顯像膜', '繡房梳妝銅鈴感應器', '戲台水袖全息紗幕',
      '藏寶檀木暗格滑軌', '後院古井回音擴音筒', '老戲院光柵變臉海報', '復古售票口銅鈴閘',
      '爆米花懷舊焦香噴霧', '階梯觀眾席螢光號碼', '35mm 放映機齒輪擬音', '絨布座椅觸覺震動墊',
      '後台化妝鏡雙向燈箱', '衣帽間戲服慢轉底座', '樂池管風琴低音箱', 'B 翼全區天鵝絨吸音簾',
    ],
  },
  wing_c_craft: {
    prefix: 'v15_c',
    baseCost: 780,
    costStep: 145,
    baseCash: 44,
    cashStep: 9,
    satEach: 0.16,
    wearEach: 0.2,
    powerEach: 0,
    corridorEach: 0,
    names: [
      '地鐵閘門異常蜂鳴器', '月台翻牌時刻表馬達', '站內投幣電話語音盒', '月台屏蔽門氣動半開',
      '末班車廂吊環齊擺軸', '車窗隧道流光投影幕', '深軌枕木動態追光燈', '行控室磁力轉轍拉桿',
      '排水涵洞滴水擴散板', '隧道逃生螢光導引線', '郵輪傾斜甲板防滑條', '黃銅舷窗深海巨影幕',
      '大宴會廳水晶防墜索', '輪機室雙鍋爐安全霧', '艦橋黃銅船舵感應器', '聲納低頻脈衝喇叭',
      '觀測塔星座發光地坪', '黃銅星象儀靜音齒輪', '折射鏡目鏡微投影組', 'C 翼全區星空極光投影',
    ],
  },
  multiplex_halls: {
    prefix: 'v15_m',
    baseCost: 580,
    costStep: 115,
    baseCash: 30,
    cashStep: 6,
    satEach: 0.15,
    wearEach: 0.15,
    powerEach: 0,
    corridorEach: 1.25,
    names: [
      'A 翼主門發光拱框', 'B 翼主門發光拱框', 'C 翼主門發光拱框', '大廳領牌後分流地貼',
      '岔路口雙語方向燈箱', '防迷路轉角感應箭頭', '領路員無線骨傳導耳機', '金色導覽棒高亮度燈頭',
      '走廊人流紅外線計數', '擁擠時段自動分流閘門', '三翼走廊吸音地毯鋪設', '轉折牆面圓角防撞條',
      '備用緊急指引應急燈', '團客號碼牌反光掛繩', '領路員快步專用側道', '岔口電子場次倒數屏',
      '大廳至三翼無障礙斜坡', '走廊恆溫微風換氣扇', '三翼聯票自動驗票柱', '多廳電影院級中控看板',
    ],
  },
  street_queue: {
    prefix: 'v15_q',
    baseCost: 540,
    costStep: 105,
    baseCash: 32,
    cashStep: 6,
    satEach: 0.15,
    wearEach: 0.1,
    powerEach: 0,
    corridorEach: 0,
    names: [
      '門外騎樓防滑花崗岩', '雨天加寬伸縮遮雨棚', '自動傘袋與烘傘架', '熱薑茶免費奉茶機',
      '門外智慧排隊叫號柱', '復古鑄鐵街燈亮度增幅', '臨街恐怖預告電子海報', '門口乾冰迎賓地霧槽',
      '候客區復古長椅加裝', '夜場排隊區暖風加熱柱', '打卡霓虹骷髏相框', '街邊無障礙引導坡道',
      '夜間計程車專用停靠牌', '接駁巴士電子到站牌', '門面紅磚古牆洗牆燈', '單一正門自動感應門簾',
      '門外雙向除濕氣簾機', '街區巡守聯防對講鈴', '雨夜霓虹倒影防護塗層', '城市夜街地標投射光束',
    ],
  },
  crew_welfare: {
    prefix: 'v15_w',
    baseCost: 600,
    costStep: 115,
    baseCash: 30,
    cashStep: 7,
    satEach: 0.16,
    wearEach: 0.3,
    powerEach: 0,
    corridorEach: 0,
    names: [
      '演員人體工學防滑靴', '快拆特效化妝工作檯', '後台恆溫休憩按摩椅', '技師可攜式診斷平板',
      '戲服臭氧殺菌烘乾櫃', '夜間專車接駁補貼', '熱食宵夜茶水補給站', '恐懼心理安全培訓課',
      '演員嗓音保護潤喉飲', '無塵面具內襯更換組', '暗道夜視輔助微光鏡', '技師快速備品推車',
      '跨館支援演藝津貼', '特技安全吊帶定期檢驗', '員工儲物智慧電子櫃', '年度金牌劇組獎金池',
      '實習領路員實戰模擬室', '後台空調獨立溫控區', '緊急醫療急救包升級', '驚魂演藝學院獎學金',
    ],
  },
  overclock_grid: {
    prefix: 'v15_o',
    baseCost: 700,
    costStep: 135,
    baseCash: 38,
    cashStep: 8,
    satEach: 0.1,
    wearEach: 0.65,
    powerEach: 2,
    corridorEach: 0,
    names: [
      '低損耗固態繼電器組', '氣動閥餘壓回收管線', '變頻空壓機靜音外罩', 'LED 場燈恒流驅動器',
      '高倍速路徑預判緩存', '自動潤滑耐溫軸承油', '電網尖峰負載平抑電容', '屋頂太陽能微逆變器',
      '不斷電備援電池平衡器', '機關歸零 0.3 秒伺服', '銅線低阻重配幹線', '防突波工業級穩壓器',
      '智能休眠無人區斷電器', '雙迴路熱備援配電盤', '磁浮無刷馬達替換包', '高頻切換散熱鋁鰭片',
      '遠端電流異常預警晶片', '夜間離峰儲能電芯組', '超頻運算冷卻風道', '零故障全自動巡檢系統',
    ],
  },
  sensory_fx: {
    prefix: 'v15_f',
    baseCost: 660,
    costStep: 125,
    baseCash: 36,
    cashStep: 7,
    satEach: 0.18,
    wearEach: 0.15,
    powerEach: 0,
    corridorEach: 0,
    names: [
      '陳舊消毒水定點香氛', '檀香古廟微煙擴散器', '深海鹹風冷感噴霧器', '舊書紙張懷舊氣味盒',
      '18Hz 次聲波壓迫共振', '定點定向超音波低語', '安全食用級濃密白霧', '地板微震觸覺模擬板',
      '冷風驟吹氣動噴嘴', 'UV 紫外線隱藏壁畫漆', '全場雷聲閃電同步器', '玻璃水珠擬真投影燈',
      '走廊盡頭鏡面無限延伸', '心跳頻率感測燈光變速', '雙聲道環繞腳步追蹤', '門縫透光閃影遮斷片',
      '天花板星塵光纖點陣', '水波紋動態焦散投射', '復古留聲機雜訊濾波', '全館杜比空間聲場調校',
    ],
  },
  merch_retail: {
    prefix: 'v15_r',
    baseCost: 680,
    costStep: 130,
    baseCash: 45,
    cashStep: 9,
    satEach: 0.14,
    wearEach: 0.1,
    powerEach: 0,
    corridorEach: 0,
    names: [
      '八館限定金屬壓印幣', '幽靈醫護人員徽章組', '古宅紅燈籠造型夜燈', '地下實驗室變色馬克杯',
      '百年停屍間冰鎮冷飲', '老戲院復古票根書籤', '廢棄地鐵紀念悠遊卡套', '深海郵輪黃銅羅盤吊飾',
      '天文觀測塔夜光星圖傘', '封院真相精裝設定集', '驚魂館原聲黑膠唱片', '實境解謎桌遊盒裝版',
      '客製化驚嚇瞬間拍立得', '暗黑主題特調氣泡飲', '限定盲盒鬼屋公仔架', '防水紀念帆布托特包',
      '聯名恐怖小說閱讀角落', 'VIP 專屬黑色通行證套', '企業伴手禮禮盒包裝站', '自動無人結帳文創櫃',
    ],
  },
  global_corp: {
    prefix: 'v15_g',
    baseCost: 900,
    costStep: 180,
    baseCash: 55,
    cashStep: 12,
    satEach: 0.15,
    wearEach: 0.25,
    powerEach: 1,
    corridorEach: 0,
    names: [
      '線上票務動態定價引擎', '旅遊平台五星精選直連', '企業團建包場業務部', '高校社團聯名包場專案',
      '萬聖節全年檔期預售系統', '社群短影音自動授權牆', '城市觀光局推薦認證', '飯店民宿異業套票合作',
      '海外加盟標準作業手冊', '影視劇組白晝取景租賃', '原創鬼屋音效串流版稅', '跨城快閃貨櫃巡展車隊',
      '頂級黑卡年度會員會籍', '品牌聯名密室訂閱禮盒', '政府夜間觀光補助專案', '企業永續節能綠色標章',
      '商業不動產長期租約鎖定', '娛樂創投策略投資基金', '跨國沉浸式樂園專利授權', '驚魂娛樂控股上市敲鐘',
    ],
  },
};

/** Exactly 200 distinct v15.0 items (10 categories x 20 items) */
export const V15_ITEMS: V15UpgradeDef[] = V15_CATEGORIES.flatMap((cat) => {
  const spec = CATEGORY_SPECS[cat.id];
  return spec.names.map((name, idx) => ({
    id: `${spec.prefix}${String(idx + 1).padStart(2, '0')}`,
    category: cat.id,
    name,
    cost: spec.baseCost + idx * spec.costStep,
    cashPerSession: spec.baseCash + idx * spec.cashStep,
    satisfactionBonus: spec.satEach,
    wearReductionPct: spec.wearEach,
    powerSavedKw: spec.powerEach,
    corridorBoostPct: spec.corridorEach,
  }));
});

export function createInitialV15State(): V15State {
  return { ownedIds: [] };
}

/** 有限數字守門：非有限值（NaN / Infinity / 字串）回落 fallback */
function finiteNum(raw: unknown, fallback: number): number {
  const n = Number(raw);
  return Number.isFinite(n) ? n : fallback;
}

export function migrateV15State(raw: Partial<V15State> | undefined): V15State {
  const valid = new Set(V15_ITEMS.map((i) => i.id));
  const ownedIds = Array.isArray(raw?.ownedIds)
    ? Array.from(new Set(raw.ownedIds.filter((id) => typeof id === 'string' && valid.has(id))))
    : [];
  return { ownedIds };
}

export function computeV15Totals(state: GameState): {
  ownedCount: number;
  totalCount: number;
  completionPct: number;
  cashPerSession: number;
  satisfactionBonus: number;
  wearReductionPct: number;
  powerSavedKw: number;
  corridorSpeedBoostMult: number;
} {
  const ownedSet = new Set(state.v15?.ownedIds ?? []);
  let cashPerSession = 0;
  let satisfactionBonus = 0;
  let wearReductionPct = 0;
  let powerSavedKw = 0;
  let corridorBoostPct = 0;

  for (const item of V15_ITEMS) {
    if (ownedSet.has(item.id)) {
      cashPerSession += finiteNum(item.cashPerSession, 0);
      satisfactionBonus += finiteNum(item.satisfactionBonus, 0);
      wearReductionPct += finiteNum(item.wearReductionPct, 0);
      powerSavedKw += finiteNum(item.powerSavedKw, 0);
      corridorBoostPct += finiteNum(item.corridorBoostPct, 0);
    }
  }

  const corridorMult = 1 + Math.min(0.25, Math.max(0, corridorBoostPct) / 100);
  return {
    ownedCount: ownedSet.size,
    totalCount: V15_ITEMS.length,
    completionPct: Math.round((ownedSet.size / Math.max(1, V15_ITEMS.length)) * 100),
    cashPerSession,
    satisfactionBonus: Math.min(15, Math.round(satisfactionBonus)),
    wearReductionPct: Math.min(35, Math.round(wearReductionPct)),
    powerSavedKw,
    corridorSpeedBoostMult: Number.isFinite(corridorMult) ? corridorMult : 1,
  };
}

export function buyV15Item(
  state: GameState,
  itemId: string,
): { nextState: GameState; ok: boolean; error?: string; item?: V15UpgradeDef } {
  const def = V15_ITEMS.find((i) => i.id === itemId);
  if (!def) return { nextState: state, ok: false, error: '找不到指定的 200 擴展項目' };
  const owned = state.v15?.ownedIds ?? [];
  if (owned.includes(def.id)) {
    return { nextState: state, ok: false, error: '此擴展項目已安裝完成', item: def };
  }
  const cash = finiteNum(state.cash, 0);
  if (cash < def.cost) {
    return { nextState: state, ok: false, error: `資金不足（需 $${def.cost.toLocaleString()}）`, item: def };
  }
  return {
    nextState: {
      ...state,
      cash: cash - def.cost,
      v15: { ownedIds: [...owned, def.id] },
    },
    ok: true,
    item: def,
  };
}

export function buyV15Batch(
  state: GameState,
  maxCount = 20,
): { nextState: GameState; ok: boolean; boughtCount: number; spent: number } {
  let cur = state;
  let boughtCount = 0;
  let spent = 0;
  const ownedSet = new Set(cur.v15?.ownedIds ?? []);
  const candidates = V15_ITEMS.filter((i) => !ownedSet.has(i.id)).sort((a, b) => a.cost - b.cost);

  for (const item of candidates) {
    if (boughtCount >= maxCount) break;
    if (finiteNum(cur.cash, 0) < item.cost) break;
    const res = buyV15Item(cur, item.id);
    if (!res.ok) break;
    cur = res.nextState;
    boughtCount += 1;
    spent += item.cost;
  }

  return { nextState: cur, ok: boughtCount > 0, boughtCount, spent };
}

export function buyV15CategoryAll(
  state: GameState,
  category: V15CategoryId,
): { nextState: GameState; ok: boolean; boughtCount: number; spent: number } {
  let cur = state;
  let boughtCount = 0;
  let spent = 0;
  const ownedSet = new Set(cur.v15?.ownedIds ?? []);
  const candidates = V15_ITEMS.filter((i) => i.category === category && !ownedSet.has(i.id)).sort(
    (a, b) => a.cost - b.cost,
  );

  for (const item of candidates) {
    if (finiteNum(cur.cash, 0) < item.cost) break;
    const res = buyV15Item(cur, item.id);
    if (!res.ok) break;
    cur = res.nextState;
    boughtCount += 1;
    spent += item.cost;
  }

  return { nextState: cur, ok: boughtCount > 0, boughtCount, spent };
}

export function applyV15SettlementEffects(
  state: GameState,
  report: SessionReport,
  wasForcedStop: boolean,
): GameState {
  if (wasForcedStop) return state;
  const totals = computeV15Totals(state);
  if (totals.ownedCount === 0) return state;

  report.souvenirRevenue = finiteNum(report.souvenirRevenue, 0) + totals.cashPerSession;
  report.netProfit = finiteNum(report.netProfit, 0) + totals.cashPerSession;
  report.satisfaction = Math.max(0, Math.min(100, finiteNum(report.satisfaction, 0) + totals.satisfactionBonus));

  return {
    ...state,
    cash: finiteNum(state.cash, 0) + totals.cashPerSession,
    totalEarned: finiteNum(state.totalEarned, 0) + totals.cashPerSession,
  };
}
