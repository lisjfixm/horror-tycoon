import React from 'react';
import { VENUE_META, WEATHER_CATALOG } from '../game/catalog';
import { computeBrandStarRating, computePowerLoad, formatNightHour } from '../game/simulation';
import { computeGlobalRank } from '../game/v9Systems';
import { getAnomalyEntry, getNightModifierDef } from '../game/v16_2Systems';
import { countClaimableMissions } from '../game/v16_3Systems';
import { getNightCrisisDef, getShowtimeTierInfo } from '../game/v16_4Systems';
import type { GameState, SpeedMultiplier, VenueMetrics, VenueThemeId } from '../game/types';
import { IconAlert, IconPause, IconSearch, IconVolumeOff, IconVolumeOn } from './Icons';

interface TopHudProps {
  state: GameState;
  metrics: VenueMetrics;
  muted: boolean;
  onSetSpeed: (speed: SpeedMultiplier) => void;
  onToggleAutoAssist: () => void;
  onToggleMute: () => void;
  onPause: () => void;
  onOpenHelp: () => void;
  onOpenCommandPalette: () => void;
  onCaptureAnomaly: (anomalyId: string, x: number, z: number) => void;
  onOpenDirectorDrawer: () => void;
  autoTour: boolean;
  onToggleAutoTour: () => void;
  onEmergencyFixIncident: (incidentId: string) => void;
  onOpenCrisisModal: () => void;
  cinemaTour: boolean;
  onToggleCinemaTour: () => void;
  onTriggerGrandFinale: () => void;
  onStrikeRiftBoss: () => void;
}

const STATUS_META: Record<GameState['venueStatus'], { label: string; colorClass: string; dotClass: string }> = {
  running: { label: '運行中', colorClass: 'text-[#34d399]', dotClass: 'bg-[#34d399]' },
  intermission: { label: '空檔中', colorClass: 'text-[#f59e0b]', dotClass: 'bg-[#f59e0b]' },
  stopping: { label: '待離場停工', colorClass: 'text-[#fbbf24]', dotClass: 'bg-[#fbbf24]' },
  construction: { label: '施工中', colorClass: 'text-[#7dd3fc]', dotClass: 'bg-[#7dd3fc]' },
};

const BALANCE_STYLE: Record<
  VenueMetrics['balanceStatus'],
  { textClass: string; pillClass: string; desc: string }
> = {
  剛好: { textClass: 'text-[#34d399]', pillClass: 'bg-[#183329] border-[#34d399]/50', desc: '平衡剛好' },
  太嚇: { textClass: 'text-[#f87171]', pillClass: 'bg-[#2a1515] border-[#ef4444]/50', desc: '太嚇' },
  太卡: { textClass: 'text-[#fbbf24]', pillClass: 'bg-[#1a1811] border-[#f59e0b]/50', desc: '太卡' },
};

export function TopHud({
  state,
  metrics,
  muted,
  onSetSpeed,
  onToggleMute,
  onPause,
  onOpenHelp,
  onOpenCommandPalette,
  onCaptureAnomaly,
  onOpenDirectorDrawer,
  autoTour,
  onToggleAutoTour,
  onEmergencyFixIncident,
  onToggleAutoAssist,
  onOpenCrisisModal,
  cinemaTour,
  onToggleCinemaTour,
  onTriggerGrandFinale,
  onStrikeRiftBoss,
}: TopHudProps) {
  const activeVenue: VenueThemeId = state.activeVenue ?? 'hospital';
  const claimableMissions = countClaimableMissions(state.v16_3);
  const venueMeta = VENUE_META[activeVenue] ?? VENUE_META.hospital;
  const isHospital = activeVenue === 'hospital';
  const activeStatus = isHospital
    ? state.venueStatus
    : (state.expansionRuns?.[activeVenue]?.status ?? 'running');
  const statusInfo = STATUS_META[activeStatus] ?? STATUS_META.running;
  const balanceInfo = BALANCE_STYLE[metrics.balanceStatus];
  const activeGuestCount = isHospital
    ? (state.guests ?? []).filter((g) => !g.exited).length
    : (state.expansionRuns?.[activeVenue]?.guests ?? []).filter((g) => !g.exited).length;

  const brandRating = computeBrandStarRating(state);
  const globalRank = computeGlobalRank(state);
  const powerLoad = computePowerLoad(state);
  const weatherMeta = WEATHER_CATALOG.find((w) => w.id === (state.weather ?? 'clear')) ?? WEATHER_CATALOG[0];
  const nightMod = getNightModifierDef(state.v16_2?.nightModifier);
  const activeAnomaly = (state.v16_2?.activeAnomalies ?? []).find((a) => a.venueTheme === activeVenue)
    ?? state.v16_2?.activeAnomalies?.[0]
    ?? null;
  const activeIncident = state.activeIncidents?.[0] ?? null;
  const activeCrisis = state.v16_4?.activeCrisis ?? null;
  const activeCrisisDef = activeCrisis ? getNightCrisisDef(activeCrisis.crisisId) : undefined;
  const showtimeChain = state.v16_4?.showtimeChain ?? 0;
  const showtimeTier = getShowtimeTierInfo(showtimeChain);
  const harmonyCharge = state.v16_5?.harmonyCharge ?? 0;
  const grandFinaleTimer = state.v16_5?.grandFinaleTimer ?? 0;
  const overdriveTimer = state.v16_8?.overdriveTimer ?? 0;
  const finaleReady = harmonyCharge >= 100 && grandFinaleTimer <= 0;
  const activeRiftBoss = state.v16_6?.activeRiftBoss ?? null;

  return (
    <div className="fixed top-0 left-0 right-0 z-20 pointer-events-none px-4 pt-3">
      <div className="mx-auto max-w-[1440px] flex flex-wrap items-center justify-between gap-2.5">
        {/* Top-Left: Streamlined Venue Identity & Live Status */}
        <div
          className={`pointer-events-auto hud-glass flex items-center gap-3.5 px-4 py-2 rounded-xl border border-[#315046]/80 ${overdriveTimer > 0 || grandFinaleTimer > 0 ? "hud-shimmer-ring" : ""}`}
          style={{ borderLeft: `3px solid ${venueMeta.accentHex}` }}
        >
          <div className="flex flex-col">
            <span className="text-[10px] text-[#8ba59b] tracking-wider">
              {venueMeta.doorCode} · {formatNightHour(state.nightHour ?? 19)} · {weatherMeta.label}
            </span>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-[#eef5f2] whitespace-nowrap" data-testid="active-venue-name">
                {venueMeta.shortName}
              </span>
              <span
                role="img"
                className="inline-flex items-center gap-0.5"
                title={`${brandRating.title}（品牌評分 ${brandRating.score}/100）`}
                aria-label={`${brandRating.stars} 星級品牌`}
              >
                {[1, 2, 3, 4, 5].map((i) => (
                  <svg
                    key={i}
                    aria-hidden="true"
                    className={`w-2.5 h-2.5 ${i <= brandRating.stars ? 'text-[#f59e0b]' : 'text-[#22342e]'}`}
                    viewBox="0 0 24 24"
                    fill={i <= brandRating.stars ? 'currentColor' : 'none'}
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                ))}
              </span>
            </div>
          </div>

          <div className="h-7 w-px bg-[#22342e]" aria-hidden="true" />

          <div className="flex items-center gap-2.5 text-xs whitespace-nowrap">
            <span
              className={`inline-flex items-center gap-1.5 font-medium ${statusInfo.colorClass}`}
              data-testid="venue-status"
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${statusInfo.dotClass} ${activeStatus === 'running' ? 'hud-status-pulse' : ''}`}
                aria-hidden="true"
              />
              {statusInfo.label}
            </span>
            <span className="text-[#8ba59b] font-mono-nums tabular-nums">
              {activeStatus === 'running' || activeStatus === 'stopping'
                ? `${activeGuestCount} 人`
                : activeStatus === 'intermission'
                  ? `${Math.ceil(
                      isHospital
                        ? state.intermissionTimer
                        : (state.expansionRuns?.[activeVenue]?.intermissionTimer ?? 0),
                    )}s`
                  : '可升級'}
            </span>
            <span
              className={`hidden sm:inline-flex items-center rounded border px-1.5 py-0.5 text-[10px] font-medium whitespace-nowrap ${balanceInfo.pillClass} ${balanceInfo.textClass}`}
              title={metrics.balanceNote}
              data-testid="balance-status"
            >
              {balanceInfo.desc}
            </span>
            {grandFinaleTimer > 0 && (
              <span
                data-testid="hud-finale-active"
                className="inline-flex items-center gap-1 rounded border border-[#facc15]/80 bg-[#2a2108] px-1.5 py-0.5 text-[10px] font-mono-nums font-bold text-[#fde047]"
                title="終章大合奏演奏中：全館票房 +35%"
              >
                終章 {Math.ceil(grandFinaleTimer)}s
              </span>
            )}
            {overdriveTimer > 0 && (
              <span
                data-testid="hud-overdrive-active"
                className="inline-flex items-center gap-1 rounded border border-[#38bdf8]/80 bg-[#0d2230] px-1.5 py-0.5 text-[10px] font-mono-nums font-bold text-[#7dd3fc]"
                title="靈質超頻生效中：全館票房 +40%"
              >
                超頻 {Math.ceil(overdriveTimer)}s
              </span>
            )}
            {showtimeChain >= 2 && (
              <button
                type="button"
                onClick={onOpenDirectorDrawer}
                data-testid="hud-showtime-pill"
                className="inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-mono-nums font-bold cursor-pointer"
                style={{
                  borderColor: `${showtimeTier.colorHex}80`,
                  backgroundColor: `${showtimeTier.colorHex}1e`,
                  color: showtimeTier.colorHex,
                }}
                title={`${showtimeTier.label}：票房 ${showtimeTier.revMult.toFixed(2)}x`}
              >
                <span>狂熱 x{showtimeChain}</span>
              </button>
            )}
            {nightMod.id !== 'standard' && (
              <span
                className="hidden lg:inline-flex items-center gap-1 rounded border border-[#2c423b] bg-[#101816] px-1.5 py-0.5 text-[10px] font-medium text-[#dce7e2]"
                title={`${nightMod.name}：${nightMod.description}`}
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: nightMod.accentHex }} />
                <span>{nightMod.name}</span>
              </span>
            )}
          </div>
        </div>

        {/* Center: Single Smart Contextual Alert Pill (Zero clutter when calm!) */}
        {activeCrisis && activeCrisisDef ? (
          <button
            type="button"
            onClick={onOpenCrisisModal}
            data-testid="smart-crisis-pill"
            className="pointer-events-auto hud-glass hud-btn-press hud-modal-in inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#f59e0b]/85 text-xs font-semibold text-[#fef3c7] bg-[#2a1a07]/90 hover:bg-[#3d250a] shadow-lg"
            title="點擊開啟午夜突發危機戰術決策"
          >
            <span className="w-2 h-2 rounded-full bg-[#f59e0b] hud-status-pulse" aria-hidden="true" />
            <span>午夜危機：{activeCrisisDef.title}</span>
            <span className="font-mono-nums text-[#fbbf24]">{Math.ceil(activeCrisis.remainingSec)}s</span>
          </button>
        ) : activeRiftBoss ? (
          <button
            type="button"
            onClick={onStrikeRiftBoss}
            data-testid="smart-rift-boss-pill"
            className="pointer-events-auto hud-glass hud-btn-press hud-modal-in inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#fb7185]/85 text-xs font-semibold text-[#ffe4e6] bg-[#2c0d16]/90 hover:bg-[#3f1320] shadow-lg"
            title="點擊反制 3D 裂隙首領核心"
          >
            <span className="w-2 h-2 rounded-full bg-[#fb7185] hud-status-pulse" aria-hidden="true" />
            <span>裂隙首領：{activeRiftBoss.name}</span>
            <span className="font-mono-nums text-[#fde047]">HP {activeRiftBoss.hp}/{activeRiftBoss.maxHp}</span>
          </button>
        ) : finaleReady ? (
          <button
            type="button"
            onClick={onTriggerGrandFinale}
            data-testid="smart-finale-pill"
            className="pointer-events-auto hud-glass hud-btn-press hud-modal-in inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#c084fc]/85 text-xs font-semibold text-[#f3e8ff] bg-[#211033]/90 hover:bg-[#31184d] shadow-lg"
            title="按 [G] 釋放 18 秒終章大合奏（票房 +35% · 靈質 +5 · 技能冷卻 -6s）"
          >
            <span className="w-2 h-2 rounded-full bg-[#c084fc] hud-status-pulse" aria-hidden="true" />
            <span>終章大合奏就緒 [G]</span>
            <span className="font-mono-nums text-[#fde047]">+35%</span>
          </button>
        ) : activeAnomaly ? (
          <button
            type="button"
            onClick={() => onCaptureAnomaly(activeAnomaly.id, activeAnomaly.x, activeAnomaly.z)}
            data-testid="smart-anomaly-pill"
            className="pointer-events-auto hud-glass hud-btn-press hud-modal-in inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#38bdf8]/75 text-xs font-semibold text-[#7dd3fc] hover:bg-[#162b33] shadow-lg"
            title="點擊立即定位並捕獲 3D 靈異異常現象"
          >
            <span className="w-2 h-2 rounded-full bg-[#38bdf8] hud-status-pulse" aria-hidden="true" />
            <span>靈異異常：{getAnomalyEntry(activeAnomaly.kind).name}</span>
            <span className="font-mono-nums text-[#34d399]">+${activeAnomaly.rewardCash}</span>
          </button>
        ) : activeIncident ? (
          <button
            type="button"
            onClick={() => onEmergencyFixIncident(activeIncident.id)}
            className="pointer-events-auto hud-glass hud-btn-press inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#ef4444]/80 text-xs font-semibold text-[#f87171] hover:bg-[#3a1d1d]"
            title="點擊花費 $120 遠端緊急修復故障機關"
          >
            <IconAlert className="w-3.5 h-3.5" />
            <span>緊急故障搶修 ($120)</span>
          </button>
        ) : powerLoad.overloaded && !state.powerGrid?.backupGeneratorOwned ? (
          <div className="pointer-events-auto hud-glass inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#ef4444]/70 text-xs font-semibold text-[#f87171]">
            <IconAlert className="w-3.5 h-3.5" />
            <span>配電過載 ({powerLoad.loadKw}/{powerLoad.capacityKw} kW)</span>
          </div>
        ) : state.vipInspectionActive ? (
          <div className="pointer-events-auto hud-glass inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#f59e0b]/70 text-xs font-semibold text-[#fbbf24]">
            <span>VIP 評審私訪中</span>
          </div>
        ) : claimableMissions > 0 ? (
        <div className="flex justify-center mt-1.5 pointer-events-auto">
          <button
            type="button"
            onClick={onOpenDirectorDrawer}
            className="hud-btn-press inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-[#112a22]/95 border border-[#34d399]/75 text-[#6ee7b7] shadow-lg"
          >
            <span className="w-2 h-2 rounded-full bg-[#34d399] animate-pulse" />
            <span>有 {claimableMissions} 張導演任務卡已完成，點擊領獎</span>
          </button>
        </div>
      ) : null}

        {/* Top-Right: Core Economy Metrics & Sleek Controls */}
        <div className="pointer-events-auto hud-glass flex items-center gap-3 px-4 py-2 rounded-xl border border-[#315046]/80">
          {/* Cash */}
          <div className="flex flex-col items-end">
            <span className="text-[10px] text-[#8ba59b] tracking-wider">現金</span>
            <span
              className="text-sm font-semibold text-[#f59e0b] font-mono-nums tabular-nums leading-tight whitespace-nowrap"
              data-testid="hud-cash"
            >
              ${Math.round(state.cash).toLocaleString()}
            </span>
          </div>

          <div className="h-6 w-px bg-[#22342e]" aria-hidden="true" />

          {/* Reputation */}
          <div className="flex flex-col items-end">
            <span className="text-[10px] text-[#8ba59b] tracking-wider">口碑</span>
            <span
              className="text-sm font-semibold text-[#34d399] font-mono-nums tabular-nums leading-tight whitespace-nowrap"
              data-testid="hud-reputation"
            >
              {Math.round(state.reputation)}
              <span className="text-[10px] text-[#5e746c] font-normal">/100</span>
            </span>
          </div>

          <div className="h-6 w-px bg-[#22342e] hidden sm:block" aria-hidden="true" />

          {/* Session Counter & Rank */}
          <div className="hidden sm:flex flex-col items-end">
            <span className="text-[10px] text-[#8ba59b] tracking-wider">場次 · 排行</span>
            <span
              className="text-sm font-semibold text-[#dce7e2] font-mono-nums tabular-nums leading-tight whitespace-nowrap"
              data-testid="hud-sessions"
            >
              {state.sessionCount ?? 0}{' '}
              <span className="text-[11px] text-[#7dd3fc]">#{globalRank.rank}</span>
            </span>
          </div>

          <div className="h-6 w-px bg-[#22342e] hidden sm:block" aria-hidden="true" />

          {/* Compact Speed Control */}
          <div className="flex items-center gap-1" role="group" aria-label="模擬倍速控制">
            {(() => {
              const ALL_SPEEDS: SpeedMultiplier[] = [1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024];
              const curIdx = Math.max(0, ALL_SPEEDS.indexOf(state.speedMultiplier));
              const canSlow = curIdx > 0;
              const canFast = curIdx < ALL_SPEEDS.length - 1;
              return (
                <>
                  <button
                    type="button"
                    tabIndex={-1}
                    disabled={!canSlow}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      if (canSlow) onSetSpeed(ALL_SPEEDS[curIdx - 1]);
                    }}
                    aria-label="降低模擬倍速"
                    className="hud-btn-press w-6 h-7 flex items-center justify-center rounded border border-[#2c423b] bg-[#121c19] text-xs font-semibold text-[#dce7e2] hover:bg-[#1a2824] disabled:text-[#5e746c]"
                  >
                    -
                  </button>
                  <select
                    aria-label="選擇模擬倍速"
                    value={state.speedMultiplier}
                    onChange={(e) => {
                      e.currentTarget.blur();
                      onSetSpeed(Number(e.target.value) as SpeedMultiplier);
                    }}
                    className={`h-7 px-1.5 rounded border text-xs font-mono-nums tabular-nums font-semibold cursor-pointer ${
                      state.speedMultiplier >= 16
                        ? 'bg-[#1a1811] text-[#fbbf24] border-[#f59e0b]/70'
                        : 'bg-[#183329] text-[#6ee7b7] border-[#34d399]/60'
                    }`}
                  >
                    {ALL_SPEEDS.map((spd) => (
                      <option key={spd} value={spd} className="bg-[#101816] text-[#eef5f2]">
                        {spd}x
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    tabIndex={-1}
                    disabled={!canFast}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      if (canFast) onSetSpeed(ALL_SPEEDS[curIdx + 1]);
                    }}
                    aria-label="提高模擬倍速"
                    className="hud-btn-press w-6 h-7 flex items-center justify-center rounded border border-[#2c423b] bg-[#121c19] text-xs font-semibold text-[#dce7e2] hover:bg-[#1a2824] disabled:text-[#5e746c]"
                  >
                    +
                  </button>
                </>
              );
            })()}
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleAutoAssist();
              }}
              aria-label="AI 中控託管開關"
              aria-pressed={Boolean(state.autoAssistEnabled)}
              title="AI 中控託管：高倍速時自動救援卡關與觸發驚嚇連擊"
              className={`hud-btn-press ml-0.5 px-2 h-7 text-[11px] rounded border transition-colors whitespace-nowrap ${
                state.autoAssistEnabled
                  ? 'bg-[#1a1811] text-[#fbbf24] border-[#f59e0b]/70 font-semibold'
                  : 'bg-[#121c19] text-[#8ba59b] border-[#2c423b] hover:text-[#eef5f2]'
              }`}
            >
              {state.autoAssistEnabled ? '託管中' : '託管'}
            </button>
          </div>

          {/* Utility Buttons: Command Palette [K], Tour [T], Mute [M], Help [?], Pause [P] */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenCommandPalette();
              }}
              aria-label="全域快速指令面板 (K)"
              title="全域快速指令面板 [K / Ctrl+K]"
              data-testid="open-command-palette-btn"
              className="hud-btn-press inline-flex items-center gap-1 px-2 h-7 rounded border border-[#34d399]/50 bg-[#142620] hover:bg-[#1b352c] text-[#6ee7b7] text-[11px] font-medium whitespace-nowrap"
            >
              <IconSearch className="w-3.5 h-3.5" />
              <span className="hidden md:inline font-mono-nums">K</span>
            </button>
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleAutoTour();
              }}
              aria-label="自動巡房鏡頭導覽 (T)"
              aria-pressed={autoTour}
              title={autoTour ? '停止自動巡房 [T]' : '自動巡房導覽 [T]'}
              className={`hud-btn-press px-2 h-7 flex items-center justify-center rounded border transition-colors text-[11px] font-medium whitespace-nowrap ${
                autoTour
                  ? 'bg-[#183329] text-[#6ee7b7] border-[#34d399]/70'
                  : 'bg-[#121c19] hover:bg-[#1a2824] text-[#dce7e2] border-[#2c423b]'
              }`}
            >
              {autoTour ? '巡房中' : '巡房'}
            </button>
            <button
              type="button"
              tabIndex={-1}
              data-testid="btn-cinema-tour"
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleCinemaTour();
              }}
              aria-label="3D 電影環繞巡禮"
              aria-pressed={cinemaTour}
              title="3D 電影環繞巡禮 [T]：隱藏介面平滑環繞觀賞 3D 場館模型"
              className={`hud-btn-press hidden md:inline-flex items-center px-2 h-7 text-[11px] rounded border transition-colors whitespace-nowrap ${
                cinemaTour
                  ? 'bg-[#1a2c26] text-[#34d399] border-[#34d399]/70 font-semibold'
                  : 'bg-[#121c19] text-[#8ba59b] border-[#2c423b] hover:text-[#eef5f2]'
              }`}
            >
              巡禮
            </button>
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleMute();
              }}
              aria-label={muted ? '開啟音效 (M)' : '靜音 (M)'}
              aria-pressed={muted}
              title={muted ? '開啟音效 [M]' : '靜音 [M]'}
              className="hud-btn-press w-7 h-7 flex items-center justify-center rounded border border-[#2c423b] bg-[#121c19] text-[#dce7e2] hover:bg-[#1a2824]"
            >
              {muted ? <IconVolumeOff className="w-3.5 h-3.5 text-[#f87171]" /> : <IconVolumeOn className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenHelp();
              }}
              aria-label="快捷鍵速查表 (?)"
              title="快捷鍵速查表 [?]"
              className="hud-btn-press w-7 h-7 flex items-center justify-center rounded border border-[#2c423b] bg-[#121c19] text-[#dce7e2] hover:bg-[#1a2824] font-mono-nums text-xs font-semibold"
            >
              ?
            </button>
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onPause();
              }}
              aria-label="暫停遊戲 (P)"
              title="暫停 [P / Esc]"
              className="hud-btn-press w-7 h-7 flex items-center justify-center rounded border border-[#2c423b] bg-[#121c19] text-[#dce7e2] hover:bg-[#1a2824]"
            >
              <IconPause className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
