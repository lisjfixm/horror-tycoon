import type { GameState, SessionReport } from './types';

export type V8CategoryId =
  | 'hospital_pro'
  | 'manor_pro'
  | 'lab_pro'
  | 'morgue_pro'
  | 'cinema_pro'
  | 'subway_pro'
  | 'speed_auto'
  | 'street_hub'
  | 'staff_ops'
  | 'empire_ip';

export interface V8CategoryMeta {
  id: V8CategoryId;
  label: string;
  shortLabel: string;
  accentHex: string;
}

export interface V8UpgradeDef {
  id: string;
  category: V8CategoryId;
  name: string;
  cost: number;
  cashPerSession: number;
  satisfactionBonus: number;
  wearReductionPct: number;
  powerSavedKw: number;
  summary: string;
}

export interface V8State {
  ownedIds: string[];
}

export const V8_CATEGORIES: V8CategoryMeta[] = [
  { id: 'hospital_pro', label: '01 廢棄醫院 · 進階機電', shortLabel: '醫院進階', accentHex: '#34d399' },
  { id: 'manor_pro', label: '02 嶺南古宅 · 民俗機關', shortLabel: '古宅進階', accentHex: '#f59e0b' },
  { id: 'lab_pro', label: '03 地下實驗室 · 生化光電', shortLabel: '實驗進階', accentHex: '#38bdf8' },
  { id: 'morgue_pro', label: '04 百年停屍間 · 冷鏈劇場', shortLabel: '停屍進階', accentHex: '#7dd3fc' },
  { id: 'cinema_pro', label: '05 荒廢老戲院 · 聲學影業', shortLabel: '戲院進階', accentHex: '#f43f5e' },
  { id: 'subway_pro', label: '06 廢棄地鐵站 · 幽靈軌道', shortLabel: '地鐵進階', accentHex: '#0ea5e9' },
  { id: 'speed_auto', label: '超頻倍速與 AI 中控', shortLabel: '超頻自動', accentHex: '#fbbf24' },
  { id: 'street_hub', label: '大廳與門外臨街商業', shortLabel: '臨街大廳', accentHex: '#a78bfa' },
  { id: 'staff_ops', label: '演職員工特訓與後勤', shortLabel: '演職特訓', accentHex: '#4ade80' },
  { id: 'empire_ip', label: '集團品牌 IP 與跨國資本', shortLabel: '帝國資本', accentHex: '#fb7185' },
];

type RawUpgradeSpec = [string, string, number, number, number, number, number, string];

function buildCategoryUpgrades(category: V8CategoryId, specs: RawUpgradeSpec[]): V8UpgradeDef[] {
  return specs.map(([id, name, cost, cashPerSession, satisfactionBonus, wearReductionPct, powerSavedKw, summary]) => ({
    id,
    category,
    name,
    cost,
    cashPerSession,
    satisfactionBonus,
    wearReductionPct,
    powerSavedKw,
    summary,
  }));
}

/** 120 distinct v8.0 upgrades (12 per category x 10 categories) */
export const V8_UPGRADES: V8UpgradeDef[] = [
  ...buildCategoryUpgrades('hospital_pro', [
    ['v8_h01', '急診室感應推車滑軌', 680, 42, 0.2, 0.3, 0, '客團經過急診大廳時自動滑出推車製造壓迫感'],
    ['v8_h02', '病歷室自動翻頁氣吹', 760, 48, 0.25, 0.2, 0, '暗燈瞬間讓泛黃病歷冊無風自動翻頁'],
    ['v8_h03', '手術無影燈低頻頻閃模組', 890, 56, 0.3, 0.2, 1, '手術台頂燈精準連動心跳音頻閃爍'],
    ['v8_h04', '走廊點滴架磁控搖晃陣', 980, 62, 0.25, 0.3, 0, '整排不鏽鋼點滴架依序無聲擺動'],
    ['v8_h05', '藥劑櫃玻璃震動共鳴器', 1120, 72, 0.3, 0.3, 0, '藥瓶發出清脆低頻共振強化解謎張力'],
    ['v8_h06', '護理站老式座機自動鈴響', 1240, 80, 0.35, 0.2, 0, '接起話筒即播放隱藏線索與低語音效'],
    ['v8_h07', '重症監護室心電圖驟停系統', 1380, 88, 0.35, 0.3, 1, '監護螢幕同步歸零並觸發全室紅光'],
    ['v8_h08', '布草房天花板微震落塵機', 1520, 96, 0.3, 0.4, 0, '安全無害微細光粒營造老建築震動感'],
    ['v8_h09', '檔案室紫外線隱藏病歷墨水', 1680, 108, 0.4, 0.2, 0, '手電筒照耀即顯現封院真相密碼'],
    ['v8_h10', '隔離病房單向透視觀察窗', 1850, 118, 0.4, 0.3, 1, '雙面鏡瞬切補光呈現病房內黑影'],
    ['v8_h11', '地下配藥間低溫霧幕壓抑閥', 2050, 132, 0.45, 0.4, 1, '貼地乾冰薄霧提升終段沉浸氛圍'],
    ['v8_h12', '舊院總機廣播立體環繞陣列', 2300, 150, 0.5, 0.5, 2, '全一號館 360 度定向聲波覆蓋'],
  ]),

  ...buildCategoryUpgrades('manor_pro', [
    ['v8_n01', '天井青石地磚微潮反光塗層', 920, 58, 0.25, 0.3, 0, '無需真水即可呈現陰冷青苔反光質感'],
    ['v8_n02', '紅燈籠無風自擺磁懸浮軸', 1050, 66, 0.3, 0.3, 1, '長廊燈籠隨客團步伐同步慢擺'],
    ['v8_n03', '雕花木窗紙剪影微投影機', 1180, 74, 0.3, 0.2, 0, '窗外浮現緩步掠過的古裝人影'],
    ['v8_n04', '書齋古琴無弦自動撥音器', 1340, 84, 0.35, 0.2, 0, '遊客轉身瞬間響起幽遠古琴斷弦聲'],
    ['v8_n05', '祠堂牌位微傾氣動微調組', 1480, 94, 0.35, 0.3, 0, '細微機關觸發牌位輕響提升詭譎感'],
    ['v8_n06', '八卦銅鏡偏光暗影顯像層', 1640, 104, 0.4, 0.3, 0, '特定角度照射銅鏡會映出背影輪廓'],
    ['v8_n07', '繡房梳妝台銅鈴感應連動', 1820, 116, 0.4, 0.3, 1, '踏入繡房門檻即響起清脆雙鈴'],
    ['v8_n08', '戲台水袖全息投影飄帶', 1980, 126, 0.45, 0.3, 1, '中堂半空浮現若隱若現的戲服水袖'],
    ['v8_n09', '藏寶密室檀木暗格液壓鎖', 2180, 140, 0.45, 0.4, 0, '解開詩籤後無聲彈開隱藏暗門'],
    ['v8_n10', '後院枯井低頻回聲擴音筒', 2400, 154, 0.45, 0.3, 1, '井底傳出層層疊疊的遠處呼喚'],
    ['v8_n11', '古宅樑柱暗道高速通風降溫', 2650, 170, 0.5, 0.5, 2, '進門瞬間帶來 3 度陰涼體感溫差'],
    ['v8_n12', '嶺南大宅全域燭火智能控場', 2950, 192, 0.55, 0.5, 2, '全古宅百盞電子燭火一鍵熄滅復燃'],
  ]),

  ...buildCategoryUpgrades('lab_pro', [
    ['v8_l01', '洗消通道藍光紫外線掃描幕', 1150, 72, 0.25, 0.3, 1, '進場即觸發生化檢疫語音與掃描光柵'],
    ['v8_l02', '培養槽恆溫氣泡變頻控制閥', 1300, 82, 0.3, 0.3, 1, '氣泡速率隨客團心跳感測同步加速'],
    ['v8_l03', '不鏽鋼實驗台電磁震動儀', 1460, 92, 0.3, 0.3, 0, '金屬器械在燈滅瞬間集體輕微位移'],
    ['v8_l04', '生化離心機高頻警報脈衝燈', 1620, 102, 0.35, 0.3, 1, '離心室轉速飆升並觸發紅光急閃'],
    ['v8_l05', '中央監控牆多屏失真雜訊卡', 1790, 114, 0.35, 0.2, 1, '十二面螢幕同時切入零號樣本視角'],
    ['v8_l06', '防爆氣閘門雙段延遲減壓閥', 1960, 126, 0.4, 0.4, 0, '氣閘開門前噴出安全白霧並發出泄壓聲'],
    ['v8_l07', '標本冷櫃霧化液晶透視玻璃', 2150, 138, 0.4, 0.3, 1, '一鍵由霧白切換全透明揭露內部樣本'],
    ['v8_l08', '通風管道金屬爬行聲定位陣', 2380, 152, 0.45, 0.3, 0, '頭頂風管依客團位置追蹤播放爬行聲'],
    ['v8_l09', '零號密室紅外線雷射迷宮網', 2620, 168, 0.45, 0.4, 1, '觸碰無害紅光線即觸發全室封鎖演繹'],
    ['v8_l10', '備用電池室電弧閃光模擬器', 2880, 186, 0.5, 0.4, 2, '安全冷光模擬高壓短路火花爆閃'],
    ['v8_l11', '演員後台熱成像客團定位屏', 3150, 204, 0.5, 0.5, 1, '後台演員精準掌握遊客轉身時機'],
    ['v8_l12', '地下實驗室主腦全息終極鎖', 3480, 226, 0.55, 0.5, 2, '壓軸撤離倒數聲光與全區氣閘聯動'],
  ]),

  ...buildCategoryUpgrades('morgue_pro', [
    ['v8_m01', '收屍登記台復古打字機自動敲擊', 1020, 64, 0.25, 0.2, 0, '無人操作時自動打出訪客代號'],
    ['v8_m02', '不鏽鋼停屍櫃銅牌微震系統', 1160, 74, 0.3, 0.3, 0, '整面冰櫃編號牌依序敲響製造壓迫'],
    ['v8_m03', '解剖台排水口低頻水滴共振', 1320, 84, 0.3, 0.3, 0, '放大空曠冰室中的細微滴水回音'],
    ['v8_m04', '零下冷庫擬真結霜光學玻璃', 1490, 95, 0.35, 0.3, 1, '視覺呈現厚重冰霜卻維持舒適室溫'],
    ['v8_m05', '法醫檢驗燈色溫驟變控制器', 1660, 106, 0.35, 0.3, 1, '由暖白瞬間轉為冷屍青光強化視覺衝擊'],
    ['v8_m06', '遺體清洗間防滑霧面地坪升級', 1840, 118, 0.4, 0.4, 0, '兼顧真實濕冷反光與極高步行安全'],
    ['v8_m07', '冷凍庫門氣動緩衝安全反彈鎖', 2040, 130, 0.4, 0.4, 0, '營造門扉自動合上卻 100% 防夾手'],
    ['v8_m08', '停屍袋氣壓微動起伏模擬囊', 2250, 144, 0.45, 0.3, 0, '遊客靠近瞬間呈現極細微呼吸起伏'],
    ['v8_m09', '無名密庫螢光編號紫外線線索', 2480, 160, 0.45, 0.3, 1, '解謎過程需對照冰櫃隱藏螢光密碼'],
    ['v8_m10', '冷霧循環節能回收壓縮機', 2720, 176, 0.45, 0.5, 2, '全館寒霧濃度倍增且耗電顯著降低'],
    ['v8_m11', '解剖室雙層隔音吸波牆板', 2980, 192, 0.5, 0.4, 1, '強化低頻震撼卻完全不外洩噪音'],
    ['v8_m12', '百年停屍間全櫃同步氣動震撼', 3300, 214, 0.55, 0.5, 2, '十二座冰櫃依波浪序彈開半吋'],
  ]),

  ...buildCategoryUpgrades('cinema_pro', [
    ['v8_c01', '復古售票口老海報光柵變臉框', 1450, 92, 0.3, 0.2, 0, '走過海報時劇照人物眼神隨之轉動'],
    ['v8_c02', '大廳爆米花機懷舊焦香霧化器', 1620, 104, 0.3, 0.2, 0, '前段營造溫馨懷舊感反襯後段恐懼'],
    ['v8_c03', '階梯地燈紅藍訊號追逐導引', 1800, 115, 0.35, 0.3, 1, '黑暗觀眾席中清楚引導安全台階'],
    ['v8_c04', '35mm 膠捲齒輪真實轉動擬音', 1990, 128, 0.35, 0.3, 0, '頭頂放映室傳來節奏漸快的機械咔嗒聲'],
    ['v8_c05', '觀眾席椅背超低音觸覺震動器', 2200, 142, 0.4, 0.3, 1, '大銀幕驚嚇節拍直接傳導至椅背'],
    ['v8_c06', '後台化妝鏡雙層半透顯影燈箱', 2420, 156, 0.4, 0.3, 0, '燈滅復亮時鏡中浮現昔日名伶剪影'],
    ['v8_c07', '衣帽間戲服假人磁控緩轉底座', 2660, 172, 0.45, 0.3, 0, '遊客回頭瞬間整排戲服面向客團'],
    ['v8_c08', '樂池管風琴低頻次聲波共鳴箱', 2920, 190, 0.45, 0.4, 1, '莊嚴卻壓迫的劇院低音包覆全場'],
    ['v8_c09', '大銀幕雙面紗幕穿透全息系統', 3200, 208, 0.5, 0.3, 1, '影像彷彿從銀幕內直接走出至舞台'],
    ['v8_c10', '二樓包廂紅絨帷幕自動開合軌', 3500, 228, 0.5, 0.4, 1, '閃電瞬間掀開包廂帷幕露出神祕看客'],
    ['v8_c11', '劇院穹頂星空墜落光纖特效', 3850, 250, 0.55, 0.4, 2, '謝幕前夕打造震撼沉浸視覺反轉'],
    ['v8_c12', '百年老戲院杜比全景聲母帶', 4250, 278, 0.6, 0.5, 2, '頂級劇院級聲場讓口碑直衝滿星'],
  ]),

  ...buildCategoryUpgrades('subway_pro', [
    ['v8_s01', '自動驗票閘門感應誤報蜂鳴組', 1650, 106, 0.3, 0.3, 0, '刷卡通過時偶發詭異無效站點提示音'],
    ['v8_s02', '月台老式翻牌時刻表自動跳字', 1840, 118, 0.35, 0.3, 0, '終點站名突然翻轉為未知幽靈站'],
    ['v8_s03', '站內公用電話投幣口暗語機關', 2040, 132, 0.35, 0.3, 0, '聽筒內播放地下隧道逃生關鍵密碼'],
    ['v8_s04', '月台安全門氣動半開故障演出', 2260, 146, 0.4, 0.4, 1, '屏蔽門反覆開合閃爍警示紅燈'],
    ['v8_s05', '末班車廂吊環磁控齊擺系統', 2490, 162, 0.4, 0.3, 0, '無列車行駛卻呈現加速煞車擺動'],
    ['v8_s06', '車廂窗外隧道高速流光投影幕', 2740, 178, 0.45, 0.3, 1, '讓靜止車廂瞬間產生時速百公里錯覺'],
    ['v8_s07', '深軌枕木間紅外線動態軌旁燈', 3000, 196, 0.45, 0.4, 1, '模擬遠處幽靈列車逐步逼近的光浪'],
    ['v8_s08', '車長廣播室失真無線電對講機', 3280, 214, 0.5, 0.3, 0, '與行控台雙向連動強化互動解謎感'],
    ['v8_s09', '地下排水涵洞滴水聲學擴散板', 3580, 234, 0.5, 0.4, 1, '還原深層地底濕冷空曠的建築混響'],
    ['v8_s10', '行控室磁力轉轍盤實體互動台', 3900, 256, 0.55, 0.4, 1, '客團協力扳動轉轍器切換逃生軌道'],
    ['v8_s11', '隧道緊急疏散螢光逃生標線', 4250, 280, 0.55, 0.5, 2, '大幅減少深軌迷航並提升翻台效率'],
    ['v8_s12', '幽靈末班車全車廂聯動聲光陣', 4680, 310, 0.6, 0.5, 2, '頭燈、氣笛、車門與行控紅光同步爆發'],
  ]),

  ...buildCategoryUpgrades('speed_auto', [
    ['v8_a01', '場次交接零延遲預檢清單', 850, 55, 0.2, 0.4, 0, '壓縮入場核對流程提升整體營運節奏'],
    ['v8_a02', '高倍速防抖動路徑預判演算法', 1080, 70, 0.25, 0.4, 1, '在 16x 以上高倍速維持極致流暢體驗'],
    ['v8_a03', 'AI 中控驚嚇節拍微調晶片', 1320, 86, 0.3, 0.3, 1, '強化託管模式自動觸發時的驚嚇評價'],
    ['v8_a04', '對講機語音即時語意救援系統', 1580, 102, 0.35, 0.3, 0, '自動偵測微卡關並瞬間推送最佳提示'],
    ['v8_a05', '全館氣動閥自動歸零復位模組', 1860, 120, 0.3, 0.6, 1, '每場結束 0.5 秒內完成全機關復歸'],
    ['v8_a06', '多館並行排班負載平衡核心', 2180, 142, 0.35, 0.5, 2, '六館同步運作時自動分配最佳客流'],
    ['v8_a07', '超頻配電穩壓電容矩陣', 2520, 164, 0.35, 0.6, 3, '大幅削減高倍速連續運作時的電力峰值'],
    ['v8_a08', '自動潤滑耐高溫伺服軸承組', 2900, 188, 0.4, 0.8, 1, '全館機關耐久耗損持續下降'],
    ['v8_a09', '雲端票務與即時動態清場看板', 3320, 216, 0.45, 0.4, 1, '零空窗銜接下一組高消費客團'],
    ['v8_a10', '32x 超頻專用冷卻散熱風道', 3780, 246, 0.45, 0.7, 2, '維持長時間 32x 營運穩定無故障'],
    ['v8_a11', '64x 極限倍速量子排程中樞', 4300, 280, 0.5, 0.7, 3, '極速模式下每場自動放大現金流收益'],
    ['v8_a12', '128x 極光超頻全館自動神經網', 4950, 325, 0.6, 1.0, 4, '終極自動化核心，全館效率與節能拉滿'],
  ]),

  ...buildCategoryUpgrades('street_hub', [
    ['v8_u01', '門外騎樓防滑透水石板翻修', 780, 50, 0.25, 0.2, 0, '雨天街道候客區乾爽安全且提升第一印象'],
    ['v8_u02', '臨街復古鑄鐵暖光門廊燈', 940, 60, 0.25, 0.2, 1, '夜色街景中讓單一正門成為視覺焦點'],
    ['v8_u03', '門外智慧電子排隊叫號柱', 1120, 72, 0.3, 0.2, 0, '減少街道候客焦慮並提升尖峰進場率'],
    ['v8_u04', '大廳入口高速除濕氣簾機', 1320, 85, 0.3, 0.4, 1, '徹底隔絕門外雨水濕氣，確保館內 100% 乾燥'],
    ['v8_u05', '總大廳復古黃銅鑰匙寄存牆', 1540, 98, 0.35, 0.2, 0, '提供免費置物並成為遊客必拍打卡點'],
    ['v8_u06', '大廳免費熱茶與壓驚薄荷糖吧', 1780, 114, 0.4, 0.2, 0, '剛走出傳送門的遊客口碑大幅提升'],
    ['v8_u07', '六門折疊傳送陣專屬徽章燈箱', 2040, 132, 0.4, 0.3, 1, '01 至 06 號門頂部發光徽章一目了然'],
    ['v8_u08', '門外街道自動收傘烘乾機組', 2320, 150, 0.45, 0.3, 0, '雨天顧客進門免手忙腳亂，滿意度飆升'],
    ['v8_u09', '大廳沉浸式前導短片投影牆', 2640, 170, 0.45, 0.2, 1, '候場 1 分鐘即可完整帶入六館世界觀'],
    ['v8_u10', '臨街聯名咖啡外帶窗合作點', 2980, 194, 0.45, 0.2, 0, '善用門外黃金騎樓創造穩定副業分潤'],
    ['v8_u11', '總大廳無障礙全平緩動線改造', 3360, 218, 0.5, 0.3, 1, '擴大客群覆蓋並獲得城市友善場館加分'],
    ['v8_u12', '旗艦門面夜間光雕建築投射', 3800, 248, 0.55, 0.3, 2, '成為整條城市夜街最具代表性的打卡地標'],
  ]),

  ...buildCategoryUpgrades('staff_ops', [
    ['v8_p01', '演職員人體工學防滑靜音鞋', 820, 52, 0.25, 0.3, 0, '演員在暗道伏擊移動完全無聲且不易疲勞'],
    ['v8_p02', '後台無線骨傳導調度耳麥', 990, 64, 0.3, 0.3, 0, '中控與現場演員秒級協同演出節拍'],
    ['v8_p03', '好萊塢級快拆特效化妝工作站', 1180, 76, 0.3, 0.2, 0, '縮短換妝時間並大幅提高恐怖逼真度'],
    ['v8_p04', '技師快速診斷平板與備品箱', 1390, 90, 0.3, 0.5, 0, '故障搶修效率翻倍，減少停機損失'],
    ['v8_p05', '後台恆溫休息室與按摩椅組', 1620, 104, 0.35, 0.3, 1, '演職員體力恢復加快、服務熱忱常駐高檔'],
    ['v8_p06', '恐懼心理學與安全邊界實戰課', 1880, 120, 0.4, 0.3, 0, '精準拿捏「剛好」驚嚇尺度，零客訴'],
    ['v8_p07', '多館跨角色輪調劇本認證', 2160, 138, 0.4, 0.4, 0, '資深演員可隨時支援六大主題館演出'],
    ['v8_p08', '夜間通勤專車與餐飲津貼制度', 2460, 158, 0.45, 0.3, 0, '吸引頂尖劇團人才常駐，口碑穩定成長'],
    ['v8_p09', '特技吊威亞與機關安全年檢證', 2800, 180, 0.45, 0.5, 0, '解鎖更高張力的立體伏擊動作'],
    ['v8_p10', '全自動戲服臭氧殺菌烘乾櫃', 3160, 204, 0.45, 0.4, 1, '每晚場次結束自動清新戲服與道具'],
    ['v8_p11', '員工分紅激勵與年度金牌劇組', 3560, 230, 0.5, 0.4, 0, '團隊凝聚力拉滿，單場演出品質再升級'],
    ['v8_p12', '驚魂館演藝學院培訓中心', 4020, 262, 0.55, 0.5, 1, '源源不絕產出大師級驚嚇演員與機電技師'],
  ]),

  ...buildCategoryUpgrades('empire_ip', [
    ['v8_e01', '官方限定金屬紀念幣販賣機', 1100, 72, 0.25, 0.2, 0, '每座主題館專屬壓印幣深受收藏客喜愛'],
    ['v8_e02', '六館世界觀精裝設定集出版', 1340, 88, 0.3, 0.2, 0, '將封院秘辛與地鐵傳說轉化為高毛利商品'],
    ['v8_e03', '沉浸式實境解謎桌遊聯名版', 1600, 106, 0.3, 0.2, 0, '把驚魂館熱度延伸至客廳與線下桌遊店'],
    ['v8_e04', '企業團建包場專案銷售團隊', 1900, 126, 0.35, 0.2, 0, '平日離峰時段也能穩定承接高價包場'],
    ['v8_e05', '旅遊平台五星精選直連介面', 2240, 148, 0.35, 0.2, 0, '吸引大量外地觀光客專程前來打卡'],
    ['v8_e06', '原創恐怖配樂數位專輯授權', 2620, 174, 0.4, 0.2, 0, '串流版稅每場穩定回流集團現金庫'],
    ['v8_e07', '跨城快閃驚魂貨櫃巡迴計畫', 3040, 202, 0.4, 0.3, 0, '以輕資產巡展持續放大品牌全國知名度'],
    ['v8_e08', '影視劇組實景取景授權聯盟', 3500, 232, 0.45, 0.3, 0, '休館白晝出租六館實景賺取高額租金'],
    ['v8_e09', '頂級黑卡終身榮譽會員俱樂部', 4020, 268, 0.45, 0.3, 0, '鎖定核心鐵粉並提供獨家彩蛋場次'],
    ['v8_e10', '跨國恐怖主題樂園技術輸出', 4600, 308, 0.5, 0.4, 1, '對海外同業授權空間折疊動線與機電專利'],
    ['v8_e11', '沉浸式原創驚悚電影共同投資', 5250, 352, 0.55, 0.3, 0, '院線上映帶動本館門票與周邊全面暴漲'],
    ['v8_e12', '全球驚魂娛樂集團控股上市', 6000, 410, 0.6, 0.5, 2, '登頂產業霸主，每場持續進帳鉅額資本回報'],
  ]),
];

export function createInitialV8State(): V8State {
  return { ownedIds: [] };
}

/** 有限數字守門：非有限值（NaN / Infinity / 字串）回落 fallback */
function finiteNum(raw: unknown, fallback: number): number {
  const n = Number(raw);
  return Number.isFinite(n) ? n : fallback;
}

export function migrateV8State(raw: Partial<V8State> | undefined): V8State {
  const validSet = new Set(V8_UPGRADES.map((u) => u.id));
  const ownedIds = Array.isArray(raw?.ownedIds)
    ? Array.from(new Set(raw.ownedIds.filter((id) => typeof id === 'string' && validSet.has(id))))
    : [];
  return { ownedIds };
}

export function computeV8Totals(state: GameState): {
  ownedCount: number;
  totalCount: number;
  completionPct: number;
  cashPerSession: number;
  satisfactionBonus: number;
  wearReductionPct: number;
  powerSavedKw: number;
} {
  const ownedSet = new Set(state.v8?.ownedIds ?? []);
  let cashPerSession = 0;
  let satisfactionBonus = 0;
  let wearReductionPct = 0;
  let powerSavedKw = 0;

  for (const u of V8_UPGRADES) {
    if (ownedSet.has(u.id)) {
      cashPerSession += finiteNum(u.cashPerSession, 0);
      satisfactionBonus += finiteNum(u.satisfactionBonus, 0);
      wearReductionPct += finiteNum(u.wearReductionPct, 0);
      powerSavedKw += finiteNum(u.powerSavedKw, 0);
    }
  }

  return {
    ownedCount: ownedSet.size,
    totalCount: V8_UPGRADES.length,
    completionPct: Math.round((ownedSet.size / Math.max(1, V8_UPGRADES.length)) * 100),
    cashPerSession,
    satisfactionBonus: Math.min(18, Math.round(satisfactionBonus)),
    wearReductionPct: Math.min(45, Math.round(wearReductionPct)),
    powerSavedKw,
  };
}

export function buyV8Upgrade(
  state: GameState,
  upgradeId: string,
): { nextState: GameState; ok: boolean; error?: string; upgrade?: V8UpgradeDef } {
  const def = V8_UPGRADES.find((u) => u.id === upgradeId);
  if (!def) {
    return { nextState: state, ok: false, error: '找不到指定的進階升級項目' };
  }
  const owned = state.v8?.ownedIds ?? [];
  if (owned.includes(def.id)) {
    return { nextState: state, ok: false, error: '此升級項目已安裝完成', upgrade: def };
  }
  const cash = finiteNum(state.cash, 0);
  if (cash < def.cost) {
    return { nextState: state, ok: false, error: `資金不足（需 $${def.cost.toLocaleString()}）`, upgrade: def };
  }
  return {
    nextState: {
      ...state,
      cash: cash - def.cost,
      v8: { ownedIds: [...owned, def.id] },
    },
    ok: true,
    upgrade: def,
  };
}

export function buyV8Batch(
  state: GameState,
  maxCount = 10,
): { nextState: GameState; ok: boolean; boughtCount: number; spent: number } {
  let cur = state;
  let boughtCount = 0;
  let spent = 0;
  const ownedSet = new Set(cur.v8?.ownedIds ?? []);
  const candidates = V8_UPGRADES.filter((u) => !ownedSet.has(u.id)).sort((a, b) => a.cost - b.cost);

  for (const item of candidates) {
    if (boughtCount >= maxCount) break;
    if (finiteNum(cur.cash, 0) < item.cost) break;
    const res = buyV8Upgrade(cur, item.id);
    if (!res.ok) break;
    cur = res.nextState;
    boughtCount += 1;
    spent += item.cost;
  }

  return { nextState: cur, ok: boughtCount > 0, boughtCount, spent };
}

export function buyV8CategoryAll(
  state: GameState,
  category: V8CategoryId,
): { nextState: GameState; ok: boolean; boughtCount: number; spent: number } {
  let cur = state;
  let boughtCount = 0;
  let spent = 0;
  const ownedSet = new Set(cur.v8?.ownedIds ?? []);
  const candidates = V8_UPGRADES.filter((u) => u.category === category && !ownedSet.has(u.id)).sort(
    (a, b) => a.cost - b.cost,
  );

  for (const item of candidates) {
    if (finiteNum(cur.cash, 0) < item.cost) break;
    const res = buyV8Upgrade(cur, item.id);
    if (!res.ok) break;
    cur = res.nextState;
    boughtCount += 1;
    spent += item.cost;
  }

  return { nextState: cur, ok: boughtCount > 0, boughtCount, spent };
}

export function applyV8SettlementEffects(
  state: GameState,
  report: SessionReport,
  wasForcedStop: boolean,
): GameState {
  if (wasForcedStop) return state;
  const totals = computeV8Totals(state);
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
