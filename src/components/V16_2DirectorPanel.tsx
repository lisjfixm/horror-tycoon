import { IconCrown, IconCube, IconSpark } from './Icons';
import React, { useMemo, useState } from 'react';
import type { GameState, VenueThemeId } from '../game/types';
import {
  DIRECTOR_SKILLS,
  DIRECTOR_BLUEPRINTS,
  NIGHT_MODIFIERS,
  PHANTOM_CODEX,
  type DirectorSkillId,
  type DirectorBlueprintId,
  type NightModifierId,
  computeCodexRevenueBonus, getAnomalyEntry,
} from '../game/v16_2Systems';
import {
  getCodexCrystalHex,
  getMissionTemplate,
  getVenueForCodexEntry,
} from '../game/v16_3Systems';
import {
  ALL_VENUE_IDS_V16_4,
  CURSED_RELIC_CATALOG,
  VENUE_MASTERY_THRESHOLDS,
  computeMasterySummary,
  computeV16_4RelicBonuses,
  getNightCrisisDef,
  getRelicDef,
  getShowtimeTierInfo,
} from '../game/v16_4Systems';
import { VENUE_META } from '../game/catalog';
import {
  CATHEDRAL_SEALS,
  SYMPHONY_MOVEMENTS,
  computeCathedralSealBonusPct,
  getLiveVenuePulseTip,
  getSymphonyMovementDef,
  type SymphonyMovementId,
} from '../game/v16_5Systems';
import {
  MIDNIGHT_SCHEDULE_PRESETS,
  OPTIMIZE_PRESETS,
  RIFT_BOSS_CATALOG,
  WING_SYNC_CONTRACTS,
  evaluateScheduleSynergy,
  getRiftSlayerRevenueBonusPct,
  type OptimizePresetId,
} from '../game/v16_6Systems';
import {
  DIRECTOR_BOUNTIES,
  PHANTOM_RESONANCES,
  computeActiveResonances,
  countClaimableBounties,
} from '../game/v16_7Systems';
import {
  NOCTURNE_FESTIVALS,
  OVERDRIVE_SHARD_COST,
  canSelectFestival,
  computeEmpireLegendRank,
  type NocturneFestivalId,
} from '../game/v16_8Systems';
import { IconAlert, IconBolt, IconCheck, IconClipboard, IconFlame, IconStar } from './Icons';

export type DirectorSubTab = 'overview' | 'symphony' | 'relics' | 'mastery' | 'codex';

interface V16_2DirectorPanelProps {
  state: GameState;
  initialSubTab?: DirectorSubTab;
  onCastSkill: (skillId: DirectorSkillId) => void;
  onCaptureAnomaly: (anomalyId: string, x: number, z: number) => void;
  onSelectNightModifier: (modId: NightModifierId) => void;
  onApplyBlueprint: (blueprintId: DirectorBlueprintId) => void;
  onClaimMission: (templateId: string) => void;
  onRerollMissions: () => void;
  onLocateVenue: (venueId: VenueThemeId) => void;
  onForgeRelic: (relicId: string) => void;
  onSocketRelic: (venueId: VenueThemeId, relicId: string | null) => void;
  onAutoSocketRelics: () => void;
  onOpenCrisisModal: () => void;
  onSetSymphonyMovement: (movId: SymphonyMovementId) => void;
  onTriggerGrandFinale: () => void;
  onSmartOptimize: () => void;
  onSetOptimizePreset: (preset: OptimizePresetId) => void;
  onToggleSchedule: (enabled: boolean) => void;
  onApplySchedulePreset: (presetId: string) => void;
  onSummonRiftBoss: () => void;
  onStrikeRiftBoss: () => void;
  onSelectWingContract: (contractId: string) => void;
  onClaimBounty: (bountyId: string) => void;
  onClaimAllBounties: () => void;
  onSetFestival: (festId: NocturneFestivalId) => void;
  onTriggerOverdrive: () => void;
}

const RARITY_LABEL: Record<string, { text: string; cls: string }> = {
  ethereal: { text: '異界', cls: 'text-[#6ee7b7] border-[#245344] bg-[#0f261f]' },
  arcane: { text: '秘傳', cls: 'text-[#7dd3fc] border-[#224b66] bg-[#0f2230]' },
  forbidden: { text: '禁斷', cls: 'text-[#d8b4fe] border-[#4c2e6b] bg-[#1e122b]' },
  celestial: { text: '創世', cls: 'text-[#fde047] border-[#665219] bg-[#29200b]' },
};

export function V16_2DirectorPanel({
  state,
  initialSubTab = 'overview',
  onCastSkill,
  onCaptureAnomaly,
  onSelectNightModifier,
  onApplyBlueprint,
  onClaimMission,
  onRerollMissions,
  onLocateVenue,
  onForgeRelic,
  onSocketRelic,
  onAutoSocketRelics,
  onOpenCrisisModal,
  onSetSymphonyMovement,
  onTriggerGrandFinale,
  onSmartOptimize,
  onSetOptimizePreset,
  onToggleSchedule,
  onApplySchedulePreset,
  onSummonRiftBoss,
  onStrikeRiftBoss,
  onSelectWingContract,
  onClaimBounty,
  onClaimAllBounties,
  onSetFestival,
  onTriggerOverdrive,
}: V16_2DirectorPanelProps) {
  const [subTab, setSubTab] = useState<DirectorSubTab>(initialSubTab);
  const [codexFilter, setCodexFilter] = useState<'all' | 'anomaly' | 'guest' | 'milestone'>('all');

  const v16_2 = state.v16_2;
  const v16_3 = state.v16_3;
  const v16_4 = state.v16_4;
  const v16_5 = state.v16_5;
  const v16_6 = state.v16_6;
  const schedSynergy = v16_6?.schedule ? evaluateScheduleSynergy(v16_6.schedule) : null;
  const riftBonusPct = getRiftSlayerRevenueBonusPct(state);
  const resonanceInfo = computeActiveResonances(state);
  const activeResSet = useMemo(() => new Set(resonanceInfo.activeIds), [resonanceInfo.activeIds]);
  const claimedBountySet = useMemo(() => new Set(state.v16_7?.claimedBountyIds ?? []), [state.v16_7?.claimedBountyIds]);
  const claimableBountyCount = countClaimableBounties(state);
  const v16_8 = state.v16_8;
  const legendRank = computeEmpireLegendRank(state);
  const overdriveActive = (v16_8?.overdriveTimer ?? 0) > 0;
  const canOverdrive = !overdriveActive && (v16_4?.ectoplasmShards ?? 0) >= OVERDRIVE_SHARD_COST;
  const sealSet = useMemo(() => new Set(v16_5?.unlockedSealIds ?? []), [v16_5?.unlockedSealIds]);
  const sealBonusPct = computeCathedralSealBonusPct(v16_5);
  const activeMov = getSymphonyMovementDef(v16_5?.activeMovement);
  const pulseTip = getLiveVenuePulseTip(state);

  const codexBonusPct = Math.max(0, Math.round((computeCodexRevenueBonus(v16_2) - 1) * 100));
  const unlockedSet = useMemo(() => new Set(v16_2?.codexUnlockedIds ?? []), [v16_2?.codexUnlockedIds]);
  const forgedSet = useMemo(() => new Set(v16_4?.forgedRelicIds ?? []), [v16_4?.forgedRelicIds]);

  const showtimeInfo = getShowtimeTierInfo(v16_4?.showtimeChain ?? 0);
  const masterySummary = computeMasterySummary(state);
  const relicSummary = computeV16_4RelicBonuses(state);
  const activeCrisisDef = v16_4?.activeCrisis ? getNightCrisisDef(v16_4.activeCrisis.crisisId) : undefined;

  const filteredCodex = useMemo(
    () =>
      codexFilter === 'all'
        ? PHANTOM_CODEX
        : PHANTOM_CODEX.filter((c) => c.category === codexFilter),
    [codexFilter],
  );

  const codexPct = Math.round((unlockedSet.size / Math.max(1, PHANTOM_CODEX.length)) * 100);
  const rerollCost = (v16_3?.missionRerollsUsed ?? 0) === 0 ? 0 : 120;

  return (
    <div className="space-y-4">
      {/* Compact Header Summary Card */}
      <div className="rounded-xl border border-[#243d35] bg-[#0e1a17]/95 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-mono-nums text-[#34d399] tracking-widest">
            GRAND ATELIER · v16.9
          </div>
          <h3 className="text-base font-bold text-[#f0f6f3] mt-0.5">
            導演總控中心 · 聖物工坊與九館殿堂
          </h3>
          <p className="text-xs text-[#8ba59b] mt-0.5">
            串聯狂熱連擊鏈、鍛造共鳴聖物、化解午夜危機並推進九館精通。
          </p>
        </div>

        <div className="grid grid-cols-4 gap-2 text-center">
          <div className="rounded-lg border border-[#32284a] bg-[#141022] px-2.5 py-1.5">
            <div className="text-sm font-mono-nums font-bold text-[#c084fc]">
              {v16_4?.ectoplasmShards ?? 0}
            </div>
            <div className="text-[10px] text-[#a79bc4]">靈質結晶</div>
          </div>
          <div className="rounded-lg border border-[#243b34] bg-[#0b1412] px-2.5 py-1.5">
            <div className="text-sm font-mono-nums font-bold text-[#f59e0b]">
              x{v16_4?.bestShowtimeChain ?? 0}
            </div>
            <div className="text-[10px] text-[#8ba59b]">最高連擊</div>
          </div>
          <div className="rounded-lg border border-[#243b34] bg-[#0b1412] px-2.5 py-1.5">
            <div className="text-sm font-mono-nums font-bold text-[#34d399]">
              +{codexBonusPct}%
            </div>
            <div className="text-[10px] text-[#8ba59b]">圖鑑收益</div>
          </div>
          <div className="rounded-lg border border-[#243b34] bg-[#0b1412] px-2.5 py-1.5">
            <div className="text-sm font-mono-nums font-bold text-[#38bdf8]">
              {forgedSet.size}/{CURSED_RELIC_CATALOG.length}
            </div>
            <div className="text-[10px] text-[#8ba59b]">已鍛聖物</div>
          </div>
        </div>
      </div>

      {/* Clean 4-Section Sub-Tab Strip */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#1e312b] bg-[#0a1311] p-1.5">
        {(
          [
            { id: 'overview', label: '總覽與任務', testId: 'director-subtab-overview' },
            { id: 'symphony', label: `幻影交響 (${Math.floor(v16_5?.harmonyCharge ?? 0)}%)`, testId: 'director-subtab-symphony' },
            { id: 'relics', label: `聖物工坊 (${forgedSet.size}/12)`, testId: 'director-subtab-relics' },
            {
              id: 'mastery',
              label: `九館精通 (Lv.${masterySummary.totalLevels})`,
              testId: 'director-subtab-mastery',
            },
            {
              id: 'codex',
              label: `靈異圖鑑 (${unlockedSet.size}/${PHANTOM_CODEX.length})`,
              testId: 'director-subtab-codex',
            },
          ] as const
        ).map((tab) => {
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              data-testid={tab.testId}
              onClick={() => setSubTab(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                active
                  ? 'bg-[#34d399] text-[#071510] shadow-sm'
                  : 'text-[#9ab4a9] hover:text-[#f0f6f3] hover:bg-[#14231e]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ================================================================= */}
      {/* SUBTAB 1: OVERVIEW, SHOWTIME, MISSIONS, SKILLS, ANOMALIES         */}
      {/* ================================================================= */}
      {subTab === 'overview' && (
        <div className="space-y-4">
          {/* v16.5 Live Venue Pulse Tip + One-Click Smart Optimize */}
          <div className="rounded-xl border border-[#224036] bg-[#0c1a16]/95 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
            <div className="text-xs text-[#b7d6c9] flex items-center gap-2 min-w-0">
              <span className="inline-block w-2 h-2 rounded-full bg-[#34d399] shrink-0" />
              <span className="truncate">{pulseTip}</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 shrink-0" data-testid="optimize-preset-bar">
              {OPTIMIZE_PRESETS.map((p) => {
                const active = (v16_6?.optimizePreset ?? 'balanced') === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    data-testid={`opt-preset-${p.id}`}
                    onClick={() => onSetOptimizePreset(p.id)}
                    title={p.desc}
                    className={`px-2 py-1 rounded text-[10px] font-medium border transition cursor-pointer ${
                      active
                        ? 'bg-[#122d24] text-[#6ee7b7] border-[#34d399]'
                        : 'bg-[#0b1412] text-[#7f9c91] border-[#1f332c] hover:text-[#dce7e2]'
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
              <button
                type="button"
                data-testid="btn-smart-optimize"
                onClick={onSmartOptimize}
                className="px-3 py-1 rounded-lg text-[11px] font-bold bg-[#17362b] text-[#6ee7b7] border border-[#2d6954] hover:bg-[#1e4738] transition cursor-pointer shrink-0"
              >
                一鍵智慧優化
              </button>
            </div>
          </div>

          {/* v16.9 Elevated Empire Legend Rank & Phantom Overdrive Showcase */}
          <div
            data-testid="legend-overdrive-bar"
            className={`hud-card-gold rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 ${
              overdriveActive ? 'hud-shimmer-ring' : ''
            }`}
          >
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold text-[#eef5f2] flex flex-wrap items-center gap-2">
                <IconCrown className="w-4 h-4 text-[#fbbf24] shrink-0" />
                <span>帝國傳奇階級</span>
                <span
                  data-testid="legend-rank-title"
                  className="px-2.5 py-0.5 rounded-md border text-[11px] font-bold tracking-wide"
                  style={{
                    color: legendRank.accentHex,
                    borderColor: `${legendRank.accentHex}77`,
                    backgroundColor: `${legendRank.accentHex}20`,
                  }}
                >
                  Lv.{legendRank.rankIndex} {legendRank.title}
                </span>
                <span className="text-[11px] font-mono-nums text-[#6ee7b7] bg-[#102921] border border-[#34d399]/35 px-2 py-0.5 rounded-md">
                  永久票房 +{legendRank.revenueBonusPct}%
                </span>
              </div>
              <div className="text-[11px] text-[#a2bab0] mt-1">
                聲望積分 {legendRank.score}{legendRank.nextScore ? ` / ${legendRank.nextScore}` : '（已達最高傳奇階級）'} · 消耗 {OVERDRIVE_SHARD_COST} 靈質啟動 24 秒靈質超頻（+40% 票房）
              </div>
              <div className="mt-2 h-1.5 w-full max-w-md rounded-full bg-[#131d1a] overflow-hidden border border-[#2a3f38]">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${legendRank.nextScore ? Math.min(100, Math.round((legendRank.score / legendRank.nextScore) * 100)) : 100}%`,
                    background: 'linear-gradient(90deg, #34d399 0%, #fbbf24 100%)',
                  }}
                />
              </div>
            </div>
            <button
              type="button"
              data-testid="btn-phantom-overdrive"
              disabled={!canOverdrive}
              onClick={onTriggerOverdrive}
              className={`hud-btn-press inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition shrink-0 ${
                overdriveActive
                  ? 'bg-[#0f293a] text-[#7dd3fc] border border-[#38bdf8]/70 cursor-default'
                  : canOverdrive
                    ? 'hud-cta-gold cursor-pointer'
                    : 'bg-[#121e1c] text-[#5e7870] border border-[#1f332d] cursor-not-allowed'
              }`}
            >
              <IconSpark className="w-3.5 h-3.5" />
              <span>
                {overdriveActive
                  ? `靈質超頻中 (${Math.ceil(v16_8?.overdriveTimer ?? 0)}s)`
                  : `啟動靈質超頻 (${OVERDRIVE_SHARD_COST} 靈質)`}
              </span>
            </button>
          </div>

          {/* v16.9 Grand Atelier 3D Architectural & Centerpiece Craftsmanship Card */}
          <div
            data-testid="grand-atelier-showcase"
            className="hud-card rounded-xl p-3.5 space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#eef5f2]">
                <IconCube className="w-4 h-4 text-[#34d399]" />
                <span>v16.9 3D 建築與動態雕塑工坊（Grand Atelier）</span>
              </div>
              <span className="text-[10px] font-mono-nums px-2 py-0.5 rounded bg-[#142c24] border border-[#34d399]/40 text-[#6ee7b7]">
                10 組高精動態模型啟用中
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-[11px]">
              {[
                { name: '主大廳迎賓拱門', sub: '雙銅燈塔與三環星盤' },
                { name: '全息九館沙盤台', sub: '胡桃木接待台動態投影' },
                { name: '廣場流光燈廊', sub: '12 盞逐波霓虹與維多利亞街燈' },
                { name: '停屍間／古宅', sub: '冷凍標本艙 · 擺錘座鐘' },
                { name: '實驗室／老戲院', sub: '雙線圈特斯拉 · 35mm 放映機' },
                { name: '地鐵／郵輪', sub: '機械臂號誌塔 · 八輻黃銅舵輪' },
                { name: '天文台／遊樂園', sub: '四行星渾天儀 · 旋轉木馬亭' },
                { name: '空間電力導管', sub: '三翼負載即時變色監測' },
                { name: '哥德六燭主吊燈', sub: '慶典色相與超頻同步脈動' },
                { name: '八館威望尖碑', sub: '懸浮晶體動態旋轉信標' },
              ].map((item) => (
                <div
                  key={item.name}
                  className="rounded-lg bg-[#0d1815]/90 border border-[#243c34] px-2.5 py-1.5"
                >
                  <div className="font-semibold text-[#dcebe4] truncate">{item.name}</div>
                  <div className="text-[10px] text-[#83a095] truncate">{item.sub}</div>
                </div>
              ))}
            </div>
          </div>

          {/* v16.6 Rift Boss Sentinel Card */}
          <div
            data-testid="rift-boss-card"
            className={`rounded-xl border p-3.5 flex flex-wrap items-center justify-between gap-3 ${
              v16_6?.activeRiftBoss
                ? 'border-[#fb7185]/70 bg-[#241018]/90'
                : 'border-[#233731] bg-[#0c1614]'
            }`}
          >
            <div className="min-w-0">
              <div className="text-xs font-bold text-[#f0f6f3] flex items-center gap-2">
                <span>
                  {v16_6?.activeRiftBoss
                    ? `3D 裂隙首領現身：${v16_6.activeRiftBoss.name}（HP ${v16_6.activeRiftBoss.hp}/${v16_6.activeRiftBoss.maxHp} · ${Math.ceil(v16_6.activeRiftBoss.timeLeft)}s）`
                    : `裂隙守望記錄（已擊破 ${v16_6?.riftBossesDefeated ?? 0} 次 · 永久票房 +${riftBonusPct}%）`}
                </span>
                {v16_6?.activeRiftBoss?.exposed && (
                  <span className="px-1.5 py-0.5 rounded bg-[#423208] text-[#fde047] text-[10px] font-semibold">
                    弱點破盾 · 2x 傷害
                  </span>
                )}
              </div>
              <div className="text-[11px] text-[#9bb3a9] mt-0.5">
                {v16_6?.activeRiftBoss
                  ? `弱點技能：${RIFT_BOSS_CATALOG.find((b) => b.id === v16_6.activeRiftBoss?.defId)?.weakSkillLabel ?? '導演技能'}，擊破獎金 +$820 起與 +6 靈質結晶。`
                  : '定期出現於場館 3D 核心的強大靈異裂隙，或可主動召喚提前挑戰以累積永久票房加成。'}
              </div>
            </div>
            {v16_6?.activeRiftBoss ? (
              <button
                type="button"
                data-testid="btn-strike-rift-boss"
                onClick={onStrikeRiftBoss}
                className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-[#fb7185] text-[#1f060c] hover:bg-[#fda4af] transition cursor-pointer shrink-0"
              >
                反制裂隙核心
              </button>
            ) : (
              <button
                type="button"
                data-testid="btn-summon-rift-boss"
                onClick={onSummonRiftBoss}
                className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-[#1a2233] text-[#7dd3fc] border border-[#2c4266] hover:bg-[#223047] transition cursor-pointer shrink-0"
              >
                主動召喚裂隙首領
              </button>
            )}
          </div>

          {/* v16.6 Compact One-Page Settlement Visual Breakdown */}
          {v16_6?.lastSettlementBreakdown && (
            <div
              data-testid="compact-settlement-card"
              className="rounded-xl border border-[#223831] bg-[#0b1513] p-3.5 space-y-2"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#eef5f2]">上回場次精簡戰報</span>
                <span className="text-[11px] text-[#6ee7b7]">{v16_6.lastSettlementBreakdown.satisfactionKeyFactor}</span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-[11px] font-mono-nums">
                <div className="rounded bg-[#0f1d19] border border-[#1d312a] px-2.5 py-1.5">
                  <div className="text-[#7e9a8f] text-[10px]">基礎票房</div>
                  <div className="text-[#eef5f2] font-bold">${v16_6.lastSettlementBreakdown.baseRevenue.toLocaleString()}</div>
                </div>
                <div className="rounded bg-[#0f1d19] border border-[#1d312a] px-2.5 py-1.5">
                  <div className="text-[#7e9a8f] text-[10px]">幻影交響貢獻</div>
                  <div className="text-[#c084fc] font-bold">+${v16_6.lastSettlementBreakdown.symphonyBonus.toLocaleString()}</div>
                </div>
                <div className="rounded bg-[#0f1d19] border border-[#1d312a] px-2.5 py-1.5">
                  <div className="text-[#7e9a8f] text-[10px]">聖物與精通</div>
                  <div className="text-[#38bdf8] font-bold">+${v16_6.lastSettlementBreakdown.relicAndMasteryBonus.toLocaleString()}</div>
                </div>
                <div className="rounded bg-[#0f1d19] border border-[#1d312a] px-2.5 py-1.5">
                  <div className="text-[#7e9a8f] text-[10px]">裂隙與三翼合約</div>
                  <div className="text-[#fbbf24] font-bold">+${v16_6.lastSettlementBreakdown.riftAndContractBonus.toLocaleString()}</div>
                </div>
              </div>
            </div>
          )}
          {/* Active Night Crisis Banner (only visible when crisis active) */}
          {activeCrisisDef && v16_4?.activeCrisis && (
            <div className="rounded-xl border border-[#f59e0b]/60 bg-[#24190a]/90 p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <IconAlert className="w-5 h-5 text-[#fbbf24] shrink-0" />
                <div>
                  <div className="text-xs font-bold text-[#fef3c7]">
                    午夜突發危機：{activeCrisisDef.title}（剩餘 {Math.ceil(v16_4.activeCrisis.remainingSec)}s）
                  </div>
                  <div className="text-[11px] text-[#e5c583]">{activeCrisisDef.description}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenCrisisModal}
                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#f59e0b] text-[#1a1104] hover:bg-[#fbbf24] transition cursor-pointer"
              >
                立即決策
              </button>
            </div>
          )}

          {/* Live Director Showtime Chain Meter */}
          <div className="rounded-xl border border-[#243933] bg-[#0c1614] p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <IconFlame className="w-5 h-5" style={{ color: showtimeInfo.colorHex }} />
              <div>
                <div className="text-xs font-bold text-[#f0f6f3] flex items-center gap-2">
                  <span>導演狂熱連擊鏈</span>
                  <span
                    className="font-mono-nums text-[11px] px-1.5 py-0.5 rounded border"
                    style={{
                      color: showtimeInfo.colorHex,
                      borderColor: `${showtimeInfo.colorHex}55`,
                      backgroundColor: `${showtimeInfo.colorHex}18`,
                    }}
                  >
                    {showtimeInfo.label} · 票房 {showtimeInfo.revMult.toFixed(2)}x
                  </span>
                </div>
                <div className="text-[11px] text-[#8ba59b] mt-0.5">
                  施放技能、捕獲異常或特寫直播可疊加連擊；每達 10 連擊觸發傳奇爆發（現金＋靈質 +3）。
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 text-right font-mono-nums">
              <div>
                <div className="text-base font-bold" style={{ color: showtimeInfo.colorHex }}>
                  {v16_4?.showtimeChain ?? 0} 連擊
                </div>
                <div className="text-[10px] text-[#7c978c]">
                  {(v16_4?.showtimeTimer ?? 0) > 0
                    ? `維持 ${Math.ceil(v16_4?.showtimeTimer ?? 0)}s`
                    : `累計爆發 ${v16_4?.totalShowtimeBursts ?? 0} 次`}
                </div>
              </div>
            </div>
          </div>

          {/* Director Night Mission Cards */}
          <section
            className="rounded-xl border border-[#223932] bg-[#0c1714]/90 p-4 space-y-3"
            data-testid="director-missions-section"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <IconCheck className="w-4 h-4 text-[#34d399]" />
                <div>
                  <h4 className="text-sm font-bold text-[#f0f6f3]">
                    本場導演任務卡（已完成 {v16_3?.completedMissionCount ?? 0} 項 · 獎金 +$
                    {(v16_3?.missionBonusCashEarned ?? 0).toLocaleString()}）
                  </h4>
                  <p className="text-[11px] text-[#8ba59b]">
                    每完成一項立即發放現金、口碑與 4 顆靈質結晶，並自動派發下一張任務卡。
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onRerollMissions}
                disabled={state.cash < rerollCost}
                className="px-2.5 py-1 rounded-lg text-[11px] font-medium border border-[#2c4a40] bg-[#12221d] text-[#c7dfd5] hover:border-[#34d399] disabled:opacity-40 transition cursor-pointer"
              >
                {rerollCost === 0 ? '免費刷新任務' : `刷新任務 ($${rerollCost})`}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {(v16_3?.activeMissions ?? []).map((m) => {
                const tpl = getMissionTemplate(m.templateId);
                const pct = Math.min(100, Math.round((m.progress / Math.max(1, m.target)) * 100));
                return (
                  <div
                    key={m.templateId}
                    className={`rounded-lg border p-3 transition ${
                      m.completed
                        ? 'border-[#34d399]/70 bg-[#102820]'
                        : 'border-[#1f332c] bg-[#0a1311]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span
                            className="inline-block w-2 h-2 rounded-full"
                            style={{ backgroundColor: tpl.accentHex }}
                          />
                          <span className="text-xs font-bold text-[#f0f6f3]">{tpl.title}</span>
                        </div>
                        <div className="text-[11px] text-[#92aba0] mt-0.5">{tpl.description}</div>
                      </div>
                      <div className="text-right font-mono-nums text-[10px] shrink-0">
                        <div className="text-[#fbbf24]">+${tpl.rewardCash} · 口碑+{tpl.rewardRep}</div>
                        <div className="text-[#c084fc]">靈質 +4</div>
                      </div>
                    </div>

                    <div className="mt-2.5 flex items-center gap-2">
                      <div className="flex-1">
                        <div className="flex justify-between text-[10px] font-mono-nums text-[#88a398] mb-1">
                          <span>
                            進度 {m.progress} / {m.target}
                          </span>
                          <span>{pct}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[#162420] overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: m.completed ? '#34d399' : tpl.accentHex,
                            }}
                          />
                        </div>
                      </div>
                      {m.completed && !m.claimed && (
                        <button
                          type="button"
                          onClick={() => onClaimMission(m.templateId)}
                          className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-[#34d399] text-[#071510] hover:bg-[#6ee7b7] transition cursor-pointer shrink-0"
                        >
                          領取獎勵
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 4 Director Tactical Skills */}
          <section className="rounded-xl border border-[#223932] bg-[#0c1714]/90 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <IconBolt className="w-4 h-4 text-[#fbbf24]" />
                <h4 className="text-sm font-bold text-[#f0f6f3]">四大導演戰術技能（快捷鍵 Q / Z / X / C）</h4>
              </div>
              <span className="text-[11px] text-[#8ba59b]">即時聯動 3D 光影與狂熱連擊</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {DIRECTOR_SKILLS.map((sk) => {
                const cd = v16_2?.skillCooldowns?.[sk.id] ?? 0;
                const activeSec = v16_2?.skillActiveTimers?.[sk.id] ?? 0;
                const disabled = cd > 0 || activeSec > 0;
                return (
                  <div
                    key={sk.id}
                    className="rounded-lg border border-[#1f332c] bg-[#0a1311] p-3 flex flex-col justify-between gap-2.5"
                    style={{ borderLeftColor: sk.accentHex, borderLeftWidth: '3px' }}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#f0f6f3]">{sk.name}</span>
                        <span className="text-[10px] font-mono-nums px-1.5 py-0.5 rounded bg-[#14221e] text-[#9eb8ad] border border-[#253c34]">
                          [{sk.hotkey}]
                        </span>
                      </div>
                      <p className="text-[11px] text-[#8ea89d] mt-1 leading-relaxed">{sk.description}</p>
                    </div>
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => onCastSkill(sk.id)}
                      className={`w-full py-1.5 rounded-lg text-xs font-semibold transition ${
                        activeSec > 0
                          ? 'bg-[#2a1f0b] text-[#fbbf24] border border-[#f59e0b]/60'
                          : cd > 0
                          ? 'bg-[#121d1a] text-[#6a8279] border border-[#1d2e28] cursor-not-allowed'
                          : 'bg-[#142c24] text-[#6ee7b7] border border-[#2a5948] hover:bg-[#1a3a2f] cursor-pointer'
                      }`}
                    >
                      {activeSec > 0
                        ? `生效中 (${Math.ceil(activeSec)}s)`
                        : cd > 0
                        ? `冷卻中 (${Math.ceil(cd)}s)`
                        : `施放 ${sk.name}`}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Active 3D Phantom Anomalies Radar */}
          {(v16_2?.activeAnomalies?.length ?? 0) > 0 && (
            <section className="rounded-xl border border-[#4c2e6b] bg-[#161024]/90 p-3.5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#e9d5ff]">
                <IconStar className="w-4 h-4 text-[#c084fc]" />
                <span>3D 場內活躍靈異異常（捕獲贈 +3 靈質與 +2 狂熱連擊）</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {(v16_2?.activeAnomalies ?? []).map((an) => (
                  <div
                    key={an.id}
                    className="rounded-lg border border-[#3d2954] bg-[#0e0a17] p-2.5 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="text-xs font-semibold text-[#f3e8ff]">{getAnomalyEntry(an.kind).name}</div>
                      <div className="text-[10px] text-[#b8a3d1] font-mono-nums">
                        {VENUE_META[an.venueTheme]?.shortName ?? an.venueTheme} · +${an.rewardCash} · 剩{' '}
                        {Math.ceil(an.remainingSec)}s
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onCaptureAnomaly(an.id, an.x, an.z)}
                      className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-[#a855f7] text-white hover:bg-[#c084fc] transition cursor-pointer"
                    >
                      立即捕獲
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* One-Click Blueprints & Night Modifiers */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <section className="rounded-xl border border-[#223932] bg-[#0c1714]/90 p-3.5 space-y-2.5">
              <h4 className="text-xs font-bold text-[#f0f6f3]">一鍵營運預設方案</h4>
              <div className="grid grid-cols-2 gap-2">
                {DIRECTOR_BLUEPRINTS.map((bp) => (
                  <button
                    key={bp.id}
                    type="button"
                    onClick={() => onApplyBlueprint(bp.id)}
                    className="text-left rounded-lg border border-[#213831] bg-[#0a1311] hover:border-[#34d399]/70 p-2.5 transition cursor-pointer"
                  >
                    <div className="text-xs font-bold text-[#e5f2ec]">{bp.name}</div>
                    <div className="text-[10px] text-[#849f94] mt-0.5 line-clamp-2">{bp.description}</div>
                  </button>
                ))}
              </div>
            </section>

            <section className="rounded-xl border border-[#223932] bg-[#0c1714]/90 p-3.5 space-y-2.5">
              <h4 className="text-xs font-bold text-[#f0f6f3]">當夜主題詞綴（影響風險與收益）</h4>
              <div className="grid grid-cols-2 gap-1.5">
                {NIGHT_MODIFIERS.map((mod) => {
                  const active = (v16_2?.nightModifier ?? 'standard') === mod.id;
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => onSelectNightModifier(mod.id)}
                      className={`text-left rounded-lg border p-2 transition cursor-pointer ${
                        active
                          ? 'border-[#34d399] bg-[#122b23]'
                          : 'border-[#1d312a] bg-[#0a1311] hover:border-[#2f5246]'
                      }`}
                    >
                      <div className="text-[11px] font-bold text-[#e5f2ec]">{mod.name}</div>
                      <div className="text-[10px] text-[#849f94] truncate">{mod.description}</div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* ================================================================= */}

      {/* ================================================================= */}
      {/* SUBTAB 1.5: PHANTOM SYMPHONY & CATHEDRAL SEALS (v16.5)            */}
      {/* ================================================================= */}
      {subTab === 'symphony' && (
        <section className="space-y-4" data-testid="phantom-symphony-section">
          {/* Harmony Charge & Grand Finale Encore Card */}
          <div className="rounded-xl border border-[#3c2b59] bg-[#140e21]/95 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-[#f3e8ff] flex items-center gap-2">
                  <span>幻影交響和弦能量 · 當前樂章：{activeMov.name}</span>
                  {(v16_5?.grandFinaleTimer ?? 0) > 0 && (
                    <span className="px-2 py-0.5 rounded bg-[#423208] text-[#fde047] font-mono-nums text-[10px]">
                      終章大合奏演奏中 {Math.ceil(v16_5?.grandFinaleTimer ?? 0)}s
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-[#b4a4d1] mt-0.5">
                  營運、施放技能與捕獲異常將持續充能；滿 100% 可按 [G] 釋放 18 秒終章大合奏（票房 +35% · 靈質 +5 · 全技能冷卻 -6s）。
                </div>
              </div>
              <button
                type="button"
                data-testid="btn-grand-finale"
                disabled={(v16_5?.harmonyCharge ?? 0) < 100 || (v16_5?.grandFinaleTimer ?? 0) > 0}
                onClick={onTriggerGrandFinale}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold transition ${
                  (v16_5?.harmonyCharge ?? 0) >= 100 && (v16_5?.grandFinaleTimer ?? 0) <= 0
                    ? 'bg-[#c084fc] text-[#140821] hover:bg-[#d8b4fe] cursor-pointer shadow-md'
                    : 'bg-[#1c162b] text-[#7c6d99] border border-[#2d2445] cursor-not-allowed'
                }`}
              >
                {(v16_5?.grandFinaleTimer ?? 0) > 0
                  ? `終章生效中 (${Math.ceil(v16_5?.grandFinaleTimer ?? 0)}s)`
                  : `釋放終章大合奏 [G] (${Math.floor(v16_5?.harmonyCharge ?? 0)}%)`}
              </button>
            </div>

            <div className="h-2 rounded-full bg-[#1f1830] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${Math.min(100, Math.round(v16_5?.harmonyCharge ?? 0))}%`,
                  backgroundColor: (v16_5?.grandFinaleTimer ?? 0) > 0 ? '#facc15' : activeMov.accentHex,
                }}
              />
            </div>
          </div>

          {/* 5 Symphony Movements */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {SYMPHONY_MOVEMENTS.map((mov) => {
              const selected = (v16_5?.activeMovement ?? 'serene_overture') === mov.id;
              return (
                <button
                  key={mov.id}
                  type="button"
                  data-testid={`symphony-mov-${mov.id}`}
                  onClick={() => onSetSymphonyMovement(mov.id)}
                  className={`text-left rounded-xl border p-3 transition cursor-pointer ${
                    selected
                      ? 'border-[#34d399] bg-[#10241d]'
                      : 'border-[#1f312b] bg-[#0a1311] hover:border-[#345449]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#f0f6f3] flex items-center gap-1.5">
                      <span
                        className="inline-block w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: mov.accentHex }}
                      />
                      {mov.name}
                    </span>
                    {selected && (
                      <span className="text-[10px] font-semibold text-[#34d399]">演奏中</span>
                    )}
                  </div>
                  <div className="text-[10px] text-[#8ba59b] mt-0.5">{mov.subtitle}</div>
                  <div className="text-[11px] text-[#b4cbc1] mt-1.5 leading-snug">{mov.description}</div>
                </button>
              );
            })}
          </div>

          {/* v16.8 Nocturne Festival Nights Selector */}
          <div
            data-testid="nocturne-festival-section"
            className="rounded-xl border border-[#2a3f3a] bg-[#0c1714]/95 p-4 space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-[#f0f6f3]">
                永夜節慶主題（已舉辦 {v16_8?.festivalSessionsCompleted ?? 0} 場專場）
              </h4>
              <span className="text-[10px] text-[#fbbf24]">聯動大廳吊燈與節慶羅盤光色</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {NOCTURNE_FESTIVALS.map((fest) => {
                const selected = (v16_8?.activeFestival ?? 'fest_standard_night') === fest.id;
                const gate = canSelectFestival(state, fest.id);
                return (
                  <button
                    key={fest.id}
                    type="button"
                    data-testid={`fest-${fest.id}`}
                    disabled={!gate.ok}
                    onClick={() => onSetFestival(fest.id)}
                    title={gate.ok ? fest.description : gate.reason}
                    className={`text-left rounded-lg border p-2.5 transition ${
                      selected
                        ? 'border-[#facc15] bg-[#211b09] cursor-pointer'
                        : gate.ok
                          ? 'border-[#1f312b] bg-[#0a1311] hover:border-[#345449] cursor-pointer'
                          : 'border-[#182420] bg-[#080f0d] opacity-55 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold text-[#eef5f2] flex items-center gap-1.5">
                        <span
                          className="inline-block w-2 h-2 rounded-full"
                          style={{ backgroundColor: fest.accentHex }}
                        />
                        {fest.name}
                      </span>
                      {selected ? (
                        <span className="text-[10px] font-semibold text-[#fde047]">舉辦中</span>
                      ) : !gate.ok ? (
                        <span className="text-[10px] text-[#64748b]">未解鎖</span>
                      ) : null}
                    </div>
                    <div className="text-[10px] text-[#8ba59b] mt-0.5">{fest.subtitle}</div>
                    <div className="text-[10px] text-[#b4cbc1] mt-1 leading-snug">{fest.description}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* v16.6 Midnight Feature 3-Act Schedule */}
          <div
            data-testid="midnight-schedule-section"
            className="rounded-xl border border-[#243a33] bg-[#0c1714]/95 p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-[#f0f6f3] flex items-center gap-2">
                  <span>午夜特映 · 三段式劇目排程</span>
                  {v16_6?.schedule.enabled && (
                    <span className="px-2 py-0.5 rounded bg-[#143328] text-[#6ee7b7] text-[10px] font-mono-nums">
                      進行中 · 第 {v16_6.schedule.currentAct} 幕（票房 +{schedSynergy?.revenueBonusPct ?? 0}%）
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-[#8ba59b] mt-0.5">
                  場次內自動依進度切換「暖場 → 高潮 → 終章安可」三幕樂章，套用經典三部曲享最高 +14% 票房與 +2 靈質。
                </div>
              </div>
              <button
                type="button"
                data-testid="btn-toggle-schedule"
                onClick={() => onToggleSchedule(!(v16_6?.schedule.enabled ?? false))}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                  v16_6?.schedule.enabled
                    ? 'bg-[#17362b] text-[#6ee7b7] border-[#34d399]'
                    : 'bg-[#111c19] text-[#9bb3a9] border-[#263d35] hover:text-[#eef5f2]'
                }`}
              >
                {v16_6?.schedule.enabled ? '排程已啟用' : '啟用自動排程'}
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {MIDNIGHT_SCHEDULE_PRESETS.map((preset) => {
                const isCurrent =
                  v16_6?.schedule.enabled &&
                  v16_6.schedule.act1 === preset.act1 &&
                  v16_6.schedule.act2 === preset.act2 &&
                  v16_6.schedule.act3 === preset.act3;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    data-testid={`sched-preset-${preset.id}`}
                    onClick={() => onApplySchedulePreset(preset.id)}
                    className={`text-left rounded-lg border p-2.5 transition cursor-pointer ${
                      isCurrent
                        ? 'border-[#34d399] bg-[#10261e]'
                        : 'border-[#1f312b] bg-[#0a1311] hover:border-[#345449]'
                    }`}
                  >
                    <div className="text-xs font-bold text-[#eef5f2]">{preset.name}</div>
                    <div className="text-[10px] text-[#8ba59b] mt-0.5">
                      {getSymphonyMovementDef(preset.act1).name} → {getSymphonyMovementDef(preset.act2).name} → {getSymphonyMovementDef(preset.act3).name}
                    </div>
                    <div className="text-[10px] text-[#6ee7b7] mt-1 font-mono-nums">{preset.bonusText}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* v16.6 3-Wing Synchronization Contracts */}
          <div
            data-testid="wing-contracts-section"
            className="rounded-xl border border-[#243a33] bg-[#0c1714]/95 p-4 space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-[#f0f6f3]">
                三翼同步營運合約（累計完成 {v16_6?.wingContractsCompleted ?? 0} 筆）
              </h4>
              <span className="text-[10px] text-[#7dd3fc]">結算達標立即發放高額現金與靈質</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {WING_SYNC_CONTRACTS.map((c) => {
                const selected = v16_6?.activeWingContractId === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    data-testid={`wing-contract-${c.id}`}
                    onClick={() => onSelectWingContract(c.id)}
                    className={`text-left rounded-lg border p-2.5 transition cursor-pointer ${
                      selected
                        ? 'border-[#38bdf8] bg-[#0f2230]'
                        : 'border-[#1f312b] bg-[#0a1311] hover:border-[#2f5246]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold text-[#eef5f2]">{c.title}</span>
                      {selected && <span className="text-[10px] text-[#38bdf8] font-semibold">執行中</span>}
                    </div>
                    <div className="text-[10px] text-[#8ba59b] mt-0.5 leading-snug">{c.description}</div>
                    <div className="text-[10px] text-[#fbbf24] mt-1 font-mono-nums">
                      +${c.rewardCash} · +{c.rewardShards} 靈質 · +{c.rewardRep} 口碑
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* v16.7 Phantom Resonance Matrix */}
          <div
            data-testid="phantom-resonance-section"
            className="rounded-xl border border-[#2a3f3a] bg-[#0b1614]/95 p-4 space-y-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-xs font-bold text-[#f0f6f3]">
                幻影共鳴矩陣（已啟動 {resonanceInfo.activeIds.length}/{PHANTOM_RESONANCES.length} · 票房 +{resonanceInfo.revenueBonusPct}% · 省電 -{resonanceInfo.powerSavePct}%）
              </h4>
              <span className="text-[10px] text-[#6ee7b7]">跨系統連動自動生效</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {PHANTOM_RESONANCES.map((res) => {
                const active = activeResSet.has(res.id);
                return (
                  <div
                    key={res.id}
                    data-testid={`resonance-${res.id}`}
                    className={`rounded-lg border p-2.5 transition ${
                      active
                        ? 'border-[#34d399]/75 bg-[#10261e]'
                        : 'border-[#1d2e28] bg-[#091210] opacity-70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold text-[#eef5f2] flex items-center gap-1.5">
                        <span
                          className="inline-block w-2 h-2 rounded-full"
                          style={{ backgroundColor: active ? res.accentHex : '#334155' }}
                        />
                        {res.title}
                      </span>
                      <span className={`text-[10px] font-semibold ${active ? 'text-[#6ee7b7]' : 'text-[#64748b]'}`}>
                        {active ? '共鳴中' : '待啟動'}
                      </span>
                    </div>
                    <div className="text-[10px] text-[#8ba59b] mt-0.5 leading-snug">{res.conditionText}</div>
                    <div className="text-[10px] text-[#7dd3fc] mt-1 font-mono-nums">
                      票房 +{res.revenueBonusPct}% · 滿意 +{res.satisfactionBonus} · 省電 -{res.powerSavePct}%
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* v16.7 Director Milestone Bounties */}
          <div
            data-testid="director-bounties-section"
            className="rounded-xl border border-[#2a3f3a] bg-[#0b1614]/95 p-4 space-y-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-xs font-bold text-[#f0f6f3]">
                總監進階里程碑懸賞（已領取 {claimedBountySet.size}/{DIRECTOR_BOUNTIES.length}）
              </h4>
              {claimableBountyCount > 0 && (
                <button
                  type="button"
                  data-testid="btn-claim-all-bounties"
                  onClick={onClaimAllBounties}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[#eab308] text-[#1a1304] hover:bg-[#facc15] transition cursor-pointer"
                >
                  一鍵領取 {claimableBountyCount} 項懸賞
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {DIRECTOR_BOUNTIES.map((b) => {
                const claimed = claimedBountySet.has(b.id);
                const ready = !claimed && b.check(state);
                return (
                  <div
                    key={b.id}
                    data-testid={`bounty-${b.id}`}
                    className={`rounded-lg border p-2.5 flex items-center justify-between gap-2 ${
                      claimed
                        ? 'border-[#254238] bg-[#0d1c17]'
                        : ready
                          ? 'border-[#eab308]/75 bg-[#211a08]'
                          : 'border-[#1c2d27] bg-[#091210]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#eef5f2] truncate">{b.title}</div>
                      <div className="text-[10px] text-[#8ba59b] truncate">{b.description}</div>
                      <div className="text-[10px] text-[#fbbf24] font-mono-nums mt-0.5">
                        +${b.rewardCash} · +{b.rewardShards} 靈質 · +{b.rewardRep} 口碑
                      </div>
                    </div>
                    {claimed ? (
                      <span className="text-[10px] font-semibold text-[#34d399] shrink-0">已領取</span>
                    ) : ready ? (
                      <button
                        type="button"
                        data-testid={`btn-claim-${b.id}`}
                        onClick={() => onClaimBounty(b.id)}
                        className="px-2.5 py-1 rounded text-[11px] font-bold bg-[#f59e0b] text-[#1a1104] hover:bg-[#fbbf24] transition cursor-pointer shrink-0"
                      >
                        領取
                      </button>
                    ) : (
                      <span className="text-[10px] text-[#64748b] shrink-0">進行中</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 10 Cathedral Seals */}
          <div className="rounded-xl border border-[#223932] bg-[#0c1714]/90 p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-[#f0f6f3]">
                大聖堂殿堂印記（{sealSet.size}/{CATHEDRAL_SEALS.length} · 永久票房 +{sealBonusPct}%）
              </h4>
              <span className="text-[10px] text-[#c084fc]">每解鎖 1 枚贈 +5 靈質與 +2% 永久收益</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {CATHEDRAL_SEALS.map((seal) => {
                const unlocked = sealSet.has(seal.id);
                return (
                  <div
                    key={seal.id}
                    className={`rounded-lg border p-2.5 flex items-center justify-between gap-2 ${
                      unlocked
                        ? 'border-[#eab308]/60 bg-[#1a170b]'
                        : 'border-[#1c2d27] bg-[#091210]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#f0f6f3] flex items-center gap-1.5">
                        <span
                          className="inline-block w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: unlocked ? seal.accentHex : '#334155' }}
                        />
                        <span className="truncate">{seal.title}</span>
                      </div>
                      <div className="text-[10px] text-[#8ba59b] mt-0.5 truncate">{seal.description}</div>
                    </div>
                    <span
                      className={`text-[10px] font-mono-nums shrink-0 ${
                        unlocked ? 'text-[#facc15] font-bold' : 'text-[#5e746c]'
                      }`}
                    >
                      {unlocked ? '已獲得 +2%' : '未解鎖'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* SUBTAB 2: CURSED RELIC ATELIER (12 RELICS & RESONANCE SOCKETS)    */}
      {/* ================================================================= */}
      {subTab === 'relics' && (
        <section className="space-y-3" data-testid="relic-atelier-section">
          <div className="rounded-xl border border-[#32284a] bg-[#120e1e]/90 p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-[#f3e8ff]">
                靈異聖物工坊（已共鳴 {relicSummary.resonatedCount} 館 · 全局節電 -{relicSummary.globalPowerSavePct}%）
              </div>
              <div className="text-[11px] text-[#b4a7cf] mt-0.5">
                消耗靈質結晶與現金鍛造聖物；鑲嵌於契合分館祭壇時觸發 1.5x 共鳴並點亮 3D 浮空光晶！
              </div>
            </div>
            <button
              type="button"
              onClick={onAutoSocketRelics}
              disabled={forgedSet.size === 0}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#a855f7] text-white hover:bg-[#c084fc] disabled:opacity-40 transition cursor-pointer"
            >
              一鍵最佳共鳴配置
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {CURSED_RELIC_CATALOG.map((relic) => {
              const isForged = forgedSet.has(relic.id);
              const rarityMeta = RARITY_LABEL[relic.rarity] ?? RARITY_LABEL.ethereal;
              const resVenueName = VENUE_META[relic.resonanceVenue]?.shortName ?? relic.resonanceVenue;
              const socketedVenue = ALL_VENUE_IDS_V16_4.find(
                (vid) => v16_4?.venueRelicSockets?.[vid] === relic.id,
              );
              const isResonated = socketedVenue === relic.resonanceVenue;
              const canForge =
                !isForged &&
                (v16_4?.ectoplasmShards ?? 0) >= relic.costShards &&
                state.cash >= relic.costCash;

              return (
                <div
                  key={relic.id}
                  className={`rounded-xl border p-3 space-y-2 transition ${
                    isForged
                      ? 'border-[#3a2f59] bg-[#120f1e]'
                      : 'border-[#1f312b] bg-[#0a1311]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {/* Pure SVG Diamond Gem Swatch */}
                      <svg viewBox="0 0 20 20" className="w-5 h-5 shrink-0" aria-hidden="true">
                        <polygon
                          points="10,1 18,10 10,19 2,10"
                          fill={isForged ? relic.colorHex : 'transparent'}
                          fillOpacity={isForged ? 0.35 : 0}
                          stroke={relic.colorHex}
                          strokeWidth="1.6"
                        />
                        <circle cx="10" cy="10" r="2.6" fill={relic.colorHex} />
                      </svg>
                      <div>
                        <div className="text-xs font-bold text-[#f0f6f3] flex items-center gap-1.5">
                          <span>{relic.name}</span>
                          <span className={`text-[9px] px-1.5 py-0.5 rounded border ${rarityMeta.cls}`}>
                            {rarityMeta.text}
                          </span>
                        </div>
                        <div className="text-[10px] text-[#8ba59b]">
                          共鳴分館：{resVenueName}
                          {isResonated && (
                            <span className="ml-1.5 text-[#34d399] font-semibold">· 已共鳴 1.5x</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <p className="text-[11px] text-[#9bb3a8] leading-snug">{relic.description}</p>

                  <div className="flex flex-wrap gap-1.5 text-[10px] font-mono-nums">
                    <span className="px-1.5 py-0.5 rounded bg-[#13231e] text-[#6ee7b7]">
                      票房 +{relic.revenueBonusPct}%
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-[#12202a] text-[#7dd3fc]">
                      滿意 +{relic.satisfactionBonus}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-[#1e1b2c] text-[#d8b4fe]">
                      節電 -{relic.powerSavePct}%
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-[#241d11] text-[#fcd34d]">
                      防護 +{relic.durabilityShieldPct}%
                    </span>
                  </div>

                  {!isForged ? (
                    <button
                      type="button"
                      disabled={!canForge}
                      onClick={() => onForgeRelic(relic.id)}
                      className={`w-full py-1.5 rounded-lg text-xs font-semibold font-mono-nums transition ${
                        canForge
                          ? 'bg-[#a855f7] text-white hover:bg-[#c084fc] cursor-pointer'
                          : 'bg-[#121c19] text-[#667d74] border border-[#1f302a] cursor-not-allowed'
                      }`}
                    >
                      鍛造（靈質 {relic.costShards} · ${relic.costCash.toLocaleString()}）
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 pt-0.5">
                      <select
                        value={socketedVenue ?? ''}
                        onChange={(e) => {
                          const nextV = e.target.value as VenueThemeId | '';
                          if (nextV === '') {
                            if (socketedVenue) onSocketRelic(socketedVenue, null);
                          } else {
                            onSocketRelic(nextV, relic.id);
                          }
                        }}
                        className="flex-1 rounded-lg border border-[#2d453d] bg-[#0d1916] px-2 py-1 text-[11px] text-[#e5f2ec] focus:outline-none focus:border-[#34d399]"
                      >
                        <option value="">未鑲嵌（點擊選擇分館祭壇）</option>
                        {state.unlockedVenues.map((vid) => (
                          <option key={vid} value={vid}>
                            鑲嵌至：{VENUE_META[vid]?.shortName ?? vid}
                            {vid === relic.resonanceVenue ? '（共鳴 1.5x）' : ''}
                          </option>
                        ))}
                      </select>
                      {socketedVenue && (
                        <button
                          type="button"
                          onClick={() => onLocateVenue(socketedVenue)}
                          className="px-2 py-1 rounded-lg text-[10px] font-semibold border border-[#2d4c42] bg-[#12241e] text-[#6ee7b7] hover:border-[#34d399] cursor-pointer"
                        >
                          查看 3D
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* SUBTAB 3: 9-VENUE MASTERY HALL                                    */}
      {/* ================================================================= */}
      {subTab === 'mastery' && (
        <section className="space-y-3" data-testid="venue-mastery-section">
          <div className="rounded-xl border border-[#243d35] bg-[#0c1714] p-3.5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-[#f0f6f3]">
                九館精通殿堂（總等級 Lv.{masterySummary.totalLevels} / {masterySummary.maxPossibleLevels} · 滿級分館{' '}
                {masterySummary.masteredVenues}/9）
              </div>
              <div className="text-[11px] text-[#8ba59b] mt-0.5">
                每升 1 級精通永久提供該館 +4% 票房與靈質結晶獎勵；達 Lv.5 解鎖金冠認證。
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {ALL_VENUE_IDS_V16_4.map((vid) => {
              const unlocked = state.unlockedVenues.includes(vid);
              const rec = v16_4?.venueMastery?.[vid] ?? { xp: 0, level: 0 };
              const nextThreshold =
                rec.level < 5 ? VENUE_MASTERY_THRESHOLDS[rec.level + 1] : VENUE_MASTERY_THRESHOLDS[5];
              const prevThreshold = VENUE_MASTERY_THRESHOLDS[rec.level];
              const pct =
                rec.level >= 5
                  ? 100
                  : Math.min(
                      100,
                      Math.round(((rec.xp - prevThreshold) / Math.max(1, nextThreshold - prevThreshold)) * 100),
                    );
              const socketedRelicId = v16_4?.venueRelicSockets?.[vid];
              const socketedRelic = socketedRelicId ? getRelicDef(socketedRelicId) : undefined;

              return (
                <div
                  key={vid}
                  className={`rounded-xl border p-3 space-y-2 ${
                    rec.level >= 5
                      ? 'border-[#eab308]/70 bg-[#1c180b]'
                      : unlocked
                      ? 'border-[#213831] bg-[#0a1412]'
                      : 'border-[#182420] bg-[#080f0d] opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold text-[#f0f6f3]">
                      {VENUE_META[vid]?.shortName ?? vid}
                    </span>
                    <span
                      className={`text-[10px] font-mono-nums px-1.5 py-0.5 rounded font-semibold ${
                        rec.level >= 5
                          ? 'bg-[#423208] text-[#fde047]'
                          : 'bg-[#142520] text-[#6ee7b7]'
                      }`}
                    >
                      Lv.{rec.level}
                    </span>
                  </div>

                  <div className="h-1.5 rounded-full bg-[#152420] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: rec.level >= 5 ? '#facc15' : '#34d399',
                      }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[10px] font-mono-nums text-[#88a398]">
                    <span>票房 +{rec.level * 4}%</span>
                    <span>
                      {rec.level >= 5 ? '已達殿堂滿級' : `${rec.xp} / ${nextThreshold} XP`}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <span className="text-[10px] text-[#a79bc4] truncate">
                      {socketedRelic ? `聖物：${socketedRelic.name}` : '未鑲嵌聖物'}
                    </span>
                    {unlocked && (
                      <button
                        type="button"
                        onClick={() => onLocateVenue(vid)}
                        className="px-2 py-0.5 rounded text-[10px] font-semibold border border-[#2a493f] bg-[#12241e] text-[#6ee7b7] hover:border-[#34d399] cursor-pointer shrink-0"
                      >
                        定位
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* SUBTAB 4: PHANTOM CODEX (16 ENTRIES + SVG SWATCHES + LOCATE)      */}
      {/* ================================================================= */}
      {subTab === 'codex' && (
        <section className="rounded-xl border border-[#223932] bg-[#0c1714]/90 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <IconClipboard className="w-4 h-4 text-[#34d399]" />
              <div>
                <h4 className="text-sm font-bold text-[#f0f6f3]">
                  靈異檔案圖鑑（{unlockedSet.size}/{PHANTOM_CODEX.length} · {codexPct}%）
                </h4>
                <p className="text-[11px] text-[#8ba59b]">
                  每解鎖 1 筆永久提升全館門票收益 +1%（目前永久加成 +{codexBonusPct}%）。
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {(
                [
                  { id: 'all', label: '全部' },
                  { id: 'anomaly', label: '異常' },
                  { id: 'guest', label: '客群' },
                  { id: 'milestone', label: '殿堂' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setCodexFilter(f.id)}
                  className={`px-2 py-1 rounded text-[11px] font-medium transition cursor-pointer ${
                    codexFilter === f.id
                      ? 'bg-[#34d399] text-[#071510] font-bold'
                      : 'bg-[#12201c] text-[#8ba59b] hover:text-[#f0f6f3]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="h-1.5 rounded-full bg-[#152420] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#34d399] transition-all duration-300"
              style={{ width: `${codexPct}%` }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {filteredCodex.map((entry) => {
              const unlocked = unlockedSet.has(entry.id);
              const hex = getCodexCrystalHex(entry.id);
              const targetVenue = getVenueForCodexEntry(entry.id);
              const canLocate = state.unlockedVenues.includes(targetVenue);
              return (
                <div
                  key={entry.id}
                  className={`rounded-lg border p-2.5 transition ${
                    unlocked
                      ? 'border-[#2c5e4d] bg-[#0f221c]'
                      : 'border-[#1c2d27] bg-[#091210]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
                        <polygon
                          points="8,1 14,8 8,15 2,8"
                          fill={unlocked ? hex : 'none'}
                          fillOpacity={unlocked ? 0.35 : 0}
                          stroke={hex}
                          strokeWidth="1.5"
                        />
                      </svg>
                      <span className="text-xs font-bold text-[#f0f6f3] truncate">
                        {unlocked ? entry.title : '未收錄檔案'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {canLocate && (
                        <button
                          type="button"
                          onClick={() => onLocateVenue(targetVenue)}
                          className="px-1.5 py-0.5 rounded text-[10px] border border-[#2a4a3f] bg-[#11221c] text-[#8fd9be] hover:border-[#34d399] cursor-pointer"
                        >
                          定位 · {VENUE_META[targetVenue]?.shortName ?? targetVenue}
                        </button>
                      )}
                      <span
                        className={`text-[10px] font-mono-nums ${
                          unlocked ? 'text-[#34d399]' : 'text-[#6c857b]'
                        }`}
                      >
                        {unlocked ? '已收錄 +1%' : '未解鎖'}
                      </span>
                    </div>
                  </div>
                  <p className="text-[11px] text-[#8ba59b] mt-1 leading-snug">
                    {unlocked ? entry.lore : `線索：${entry.hint}`}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
