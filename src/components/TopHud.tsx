import React from 'react';
import { VENUE_META, WEATHER_CATALOG } from '../game/catalog';
import { computeBrandStarRating, computePowerLoad, formatNightHour } from '../game/simulation';
import { computeGlobalRank } from '../game/v9Systems';
import { computeWingLiveStats, MULTIPLEX_WINGS } from '../game/multiplexSystem';
import type { GameState, SpeedMultiplier, VenueMetrics, VenueThemeId } from '../game/types';
import { IconPause, IconVolumeOff, IconVolumeOn } from './Icons';

interface TopHudProps {
  state: GameState;
  metrics: VenueMetrics;
  muted: boolean;
  onSetSpeed: (speed: SpeedMultiplier) => void;
  onToggleAutoAssist: () => void;
  onToggleMute: () => void;
  onPause: () => void;
  onOpenHelp: () => void;
  autoTour: boolean;
  onToggleAutoTour: () => void;
  onEmergencyFixIncident: (incidentId: string) => void;
}

const STATUS_META: Record<GameState['venueStatus'], { label: string; colorClass: string }> = {
  running: { label: '場次運行中', colorClass: 'text-[#34d399]' },
  intermission: { label: '場次空檔', colorClass: 'text-[#f59e0b]' },
  stopping: { label: '待本團離場停工', colorClass: 'text-[#fbbf24]' },
  construction: { label: '停工施工中', colorClass: 'text-[#60a5fa]' },
};

const BALANCE_STYLE: Record<VenueMetrics['balanceStatus'], { textClass: string; desc: string }> = {
  剛好: { textClass: 'text-[#34d399]', desc: '平衡剛好' },
  太嚇: { textClass: 'text-[#f87171]', desc: '驚嚇偏高（太嚇）' },
  太卡: { textClass: 'text-[#fbbf24]', desc: '引導不足（太卡）' },
};

export function TopHud({
  state,
  metrics,
  muted,
  onSetSpeed,
  onToggleMute,
  onPause,
  onOpenHelp,
  autoTour,
  onToggleAutoTour,
  onEmergencyFixIncident,
  onToggleAutoAssist,
}: TopHudProps) {
  const activeVenue: VenueThemeId = state.activeVenue ?? 'hospital';
  const venueMeta = VENUE_META[activeVenue];
  const isHospital = activeVenue === 'hospital';
  const activeStatus = isHospital
    ? state.venueStatus
    : (state.expansionRuns?.[activeVenue]?.status ?? 'running');
  const statusInfo = STATUS_META[activeStatus];
  const activeVenueStaffCount = (state.staff ?? []).filter(
    (s) => !s.resting && s.assignedVenue === activeVenue,
  ).length;
  const balanceInfo = BALANCE_STYLE[metrics.balanceStatus];
  const activeGuestCount = isHospital
    ? state.guests.filter((g) => !g.exited).length
    : (state.expansionRuns?.[activeVenue]?.guests.filter((g) => !g.exited).length ?? 0);
  // m-05: 僅計算實際 running 的館（醫院＋各擴充分館），不把解鎖但停工施工中的館算入
  const runningVenueCount = (() => {
    let count = 0;
    if (state.venueStatus === 'running') count += 1;
    for (const run of Object.values(state.expansionRuns ?? {})) {
      if (run?.status === 'running') count += 1;
    }
    return count;
  })();
  const brandRating = computeBrandStarRating(state);
  const globalRank = computeGlobalRank(state);
  const powerLoad = computePowerLoad(state);
  const wingLive = computeWingLiveStats(state);
  const weatherMeta = WEATHER_CATALOG.find((w) => w.id === (state.weather ?? 'clear')) ?? WEATHER_CATALOG[0];

  return (
    <div className="fixed top-0 left-0 right-0 z-20 pointer-events-none px-4 pt-3">
      <div className="mx-auto max-w-[1400px] flex flex-wrap items-center justify-between gap-3">
        {/* Top-Left Venue Identity & Live Status Strip (unboxed clean typography, no static pills) */}
        <div
          className="pointer-events-auto hud-glass flex items-center gap-4 px-4 py-2 rounded-lg border border-[#263c34]"
          style={{ borderLeft: `3px solid ${venueMeta.accentHex}` }}
        >
          <div className="flex flex-col">
            <span className="text-[11px] text-[#7f988f] tracking-wider">
              {venueMeta.tierLabel} · {venueMeta.doorCode}
            </span>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-[#eef5f2] whitespace-nowrap" data-testid="active-venue-name">
                {venueMeta.shortName}
              </span>
              <span
                className="inline-flex items-center gap-0.5"
                title={`${brandRating.title}（品牌評分 ${brandRating.score}/100）`}
                aria-label={`${brandRating.stars} 星級品牌`}
              >
                {[1, 2, 3, 4, 5].map((i) => (
                  <svg
                    key={i}
                    className={`w-2.5 h-2.5 ${i <= brandRating.stars ? 'text-[#f59e0b]' : 'text-[#243630]'}`}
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

          <div className="h-7 w-px bg-[#20302b]" aria-hidden="true" />

          <div className="flex items-center gap-3 text-xs whitespace-nowrap">
            <span className={`font-medium ${statusInfo.colorClass}`} data-testid="venue-status">
              {statusInfo.label}
            </span>
            <span className="text-[#4a635b]" aria-hidden="true">·</span>
            <span className="text-[#a8beb5] font-mono-nums">
              {activeStatus === 'running' || activeStatus === 'stopping'
                ? `場內 ${activeGuestCount} 人`
                : activeStatus === 'intermission'
                  ? `下團倒數 ${Math.ceil(
                      isHospital
                        ? state.intermissionTimer
                        : (state.expansionRuns?.[activeVenue]?.intermissionTimer ?? 0),
                    )} 秒`
                  : '硬體升級已解鎖'}
            </span>
            {runningVenueCount > 1 && (
              <>
                <span className="text-[#4a635b] hidden md:inline" aria-hidden="true">·</span>
                <span className="text-[#7dd3fc] font-mono-nums hidden md:inline">
                  同步運行 {runningVenueCount} 館
                </span>
              </>
            )}
            <span className="text-[#4a635b] hidden sm:inline" aria-hidden="true">·</span>
            <span
              className={`hidden sm:inline font-medium ${balanceInfo.textClass}`}
              title={metrics.balanceNote}
              data-testid="balance-status"
            >
              體驗狀態：{balanceInfo.desc}
            </span>
            {activeVenueStaffCount > 0 && (
              <>
                <span className="text-[#4a635b] hidden lg:inline" aria-hidden="true">·</span>
                <span className="text-[#9ee0c8] font-mono-nums hidden lg:inline">
                  執勤 {activeVenueStaffCount} 人
                </span>
              </>
            )}
            <span className="text-[#4a635b] hidden xl:inline" aria-hidden="true">·</span>
            <span
              className={`font-mono-nums hidden lg:inline ${
                (state.nightHour ?? 19) >= 22 && (state.nightHour ?? 19) <= 24
                  ? 'text-[#fbbf24] font-semibold'
                  : 'text-[#a8beb5]'
              }`}
              title="夜場時鐘（22:00–00:00 為午夜黃金尖峰時段，門票收益 +12%）"
            >
              {formatNightHour(state.nightHour ?? 19)}
            </span>
            <span className="text-[#4a635b] hidden xl:inline" aria-hidden="true">·</span>
            <span className="text-[#93c5fd] hidden xl:inline" title={weatherMeta.description}>
              {weatherMeta.label}
            </span>
            <span className="text-[#4a635b] hidden 2xl:inline" aria-hidden="true">·</span>
            <span
              className={`hidden 2xl:inline font-mono-nums ${
                (state.usherEscortLevel ?? 0) > 0 ? 'text-[#6ee7b7]' : 'text-[#fbbf24]'
              }`}
              title="大廳領路帶位員等級"
            >
              {(state.usherEscortLevel ?? 0) > 0 ? `領路 Lv.${state.usherEscortLevel}` : '無領路'}
            </span>
            {powerLoad.overloaded && !state.powerGrid?.backupGeneratorOwned && (
              <>
                <span className="text-[#4a635b]" aria-hidden="true">·</span>
                <span className="px-1.5 py-0.5 rounded bg-[#361616] border border-[#ef4444]/70 text-[#fca5a5] text-[10px] font-semibold">
                  配電過載
                </span>
              </>
            )}
            {(state.activeIncidents?.length ?? 0) > 0 && (
              <>
                <span className="text-[#4a635b]" aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => onEmergencyFixIncident(state.activeIncidents[0].id)}
                  className="px-2 py-0.5 rounded bg-[#3b1515] hover:bg-[#521d1d] border border-[#ef4444]/80 text-[#fecaca] text-[10px] font-semibold"
                  title="點擊花費 $120 遠端緊急修復故障機關（或等待現場技師自動搶修）"
                >
                  故障搶修 ($120)
                </button>
              </>
            )}
            {/* v21.0 Compact 3-Wing Multiplex Live Strip */}
            <div className="hidden 2xl:flex items-center gap-1.5 pl-1">
              {MULTIPLEX_WINGS.map((w) => {
                const st = wingLive[w.id];
                return (
                  <span
                    key={w.id}
                    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono-nums border ${
                      st.lostCount > 0
                        ? 'bg-[#2c1510] border-[#f97316]/70 text-[#fdba74]'
                        : 'bg-[#0d1714] border-[#21352e] text-[#9eb8ae]'
                    }`}
                    title={`${w.code}（${w.name}）：場內 ${st.guestCount} 客團 · 迷航 ${st.lostCount} 人`}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: w.accentHex }}
                    />
                    <span>{w.code.replace(' 翼', '')}:{st.guestCount}</span>
                  </span>
                );
              })}
            </div>
            {state.vipInspectionActive && (
              <>
                <span className="text-[#4a635b]" aria-hidden="true">·</span>
                <span className="px-1.5 py-0.5 rounded bg-[#2e210e] border border-[#f59e0b]/70 text-[#fcd34d] text-[10px] font-semibold">
                  VIP 評審私訪中
                </span>
              </>
            )}
          </div>
        </div>

        {/* Top-Right Core Economy Metrics & Utility Controls */}
        <div className="pointer-events-auto hud-glass flex items-center gap-4 px-4 py-2 rounded-lg border border-[#263c34]">
          {/* Cash */}
          <div className="flex flex-col items-end">
            <span className="text-[10px] text-[#7f988f] tracking-wider">現金資金</span>
            <span
              className="text-base font-semibold text-[#f59e0b] font-mono-nums leading-tight"
              data-testid="hud-cash"
            >
              ${Math.round(state.cash).toLocaleString()}
            </span>
          </div>

          <div className="h-7 w-px bg-[#20302b]" aria-hidden="true" />

          {/* v22.0 Power Load % */}
          <div className="hidden xl:flex flex-col items-end" title={`配電負載 ${powerLoad.loadKw} / ${powerLoad.capacityKw} kW`}>
            <span className="text-[10px] text-[#7f988f] tracking-wider">電力負載</span>
            {(() => {
              const pct = Math.round((powerLoad.loadKw / Math.max(1, powerLoad.capacityKw)) * 100);
              const cls =
                pct >= 95 ? 'text-[#f87171]' : pct >= 75 ? 'text-[#fbbf24]' : 'text-[#6ee7b7]';
              return <span className={`text-base font-semibold font-mono-nums leading-tight ${cls}`}>{pct}%</span>;
            })()}
          </div>

          <div className="h-7 w-px bg-[#20302b] hidden xl:block" aria-hidden="true" />

          {/* Reputation */}
          <div className="flex flex-col items-end">
            <span className="text-[10px] text-[#7f988f] tracking-wider">口碑評價</span>
            <span
              className="text-base font-semibold text-[#34d399] font-mono-nums leading-tight"
              data-testid="hud-reputation"
            >
              {Math.round(state.reputation)}
              <span className="text-xs text-[#6f8980] font-normal">/100</span>
            </span>
          </div>

          <div className="h-7 w-px bg-[#20302b] hidden sm:block" aria-hidden="true" />

          {/* Session Counter */}
          <div className="hidden sm:flex flex-col items-end">
            <span className="text-[10px] text-[#7f988f] tracking-wider">累計場次 · 排名</span>
            <span
              className="text-base font-semibold text-[#dce7e2] font-mono-nums leading-tight"
              data-testid="hud-sessions"
            >
              {state.sessionCount}{' '}
              <span className="text-xs text-[#7dd3fc]">#{globalRank.rank}</span>
            </span>
          </div>

          <div className="h-7 w-px bg-[#20302b]" aria-hidden="true" />

          {/* v12.0 Responsive Time Speed Control (Compact Stepper + Select + Quick Presets for Desktop/iPad/Mobile) */}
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
                    title="降速 [[]"
                    className="w-7 h-7 flex items-center justify-center rounded bg-[#15201d] hover:bg-[#1e2f2a] disabled:opacity-35 text-[#c3d5ce] border border-[#243731] text-xs font-semibold"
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
                    className={`h-7 px-2 rounded text-xs font-mono-nums font-semibold border focus:outline-none cursor-pointer ${
                      state.speedMultiplier >= 16
                        ? 'bg-[#2a210f] text-[#fcd34d] border-[#f59e0b]/70'
                        : 'bg-[#142a22] text-[#6ee7b7] border-[#34d399]/60'
                    }`}
                  >
                    {ALL_SPEEDS.map((spd) => (
                      <option key={spd} value={spd} className="bg-[#0c1412] text-[#eef5f2]">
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
                    title="加速 []]"
                    className="w-7 h-7 flex items-center justify-center rounded bg-[#15201d] hover:bg-[#1e2f2a] disabled:opacity-35 text-[#c3d5ce] border border-[#243731] text-xs font-semibold"
                  >
                    +
                  </button>
                  <div className="hidden xl:flex items-center gap-1 ml-0.5">
                    {([1, 16, 256, 1024] as const).map((q) => (
                      <button
                        key={q}
                        type="button"
                        tabIndex={-1}
                        onClick={(e) => {
                          e.currentTarget.blur();
                          onSetSpeed(q);
                        }}
                        className={`px-1.5 py-1 text-[11px] font-mono-nums rounded transition-colors ${
                          state.speedMultiplier === q
                            ? q >= 16
                              ? 'bg-[#f59e0b] text-[#090d0b] font-semibold'
                              : 'bg-[#34d399] text-[#07110e] font-semibold'
                            : 'bg-[#15201d] text-[#8da69c] hover:text-[#eef5f2]'
                        }`}
                      >
                        {q}x
                      </button>
                    ))}
                  </div>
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
              title={
                state.autoAssistEnabled
                  ? 'AI 中控託管運作中：自動救援卡關客團並連擊驚嚇機關'
                  : '開啟 AI 中控託管：高倍速時自動發送對講機救援與觸發驚嚇連擊'
              }
              className={`ml-0.5 px-2 py-1 text-[11px] rounded border transition-colors whitespace-nowrap ${
                state.autoAssistEnabled
                  ? 'bg-[#2a2210] text-[#fcd34d] border-[#f59e0b]/70 font-semibold'
                  : 'bg-[#15201d] text-[#9cb4ab] border-[#243731] hover:text-[#eef5f2] hover:bg-[#1d2d28]'
              }`}
            >
              {state.autoAssistEnabled ? '託管中' : '託管'}
            </button>
          </div>

          {/* Utility Icon Buttons: Mute [M], Pause [P] */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleMute();
              }}
              aria-label={muted ? '開啟音效 (M)' : '靜音 (M)'}
              title={muted ? '開啟音效 [M]' : '靜音 [M]'}
              className="w-8 h-8 flex items-center justify-center rounded bg-[#15201d] hover:bg-[#1e2f2a] text-[#c3d5ce] border border-[#243731] transition-colors"
            >
              {muted ? <IconVolumeOff className="w-4 h-4 text-[#f87171]" /> : <IconVolumeOn className="w-4 h-4" />}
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
              title={autoTour ? '停止自動巡房 [T]' : '開啟自動巡房導覽 [T]'}
              className={`px-2 h-8 flex items-center justify-center rounded border transition-colors text-[11px] font-medium whitespace-nowrap ${
                autoTour
                  ? 'bg-[#1c382f] text-[#6ee7b7] border-[#34d399]/70'
                  : 'bg-[#15201d] hover:bg-[#1e2f2a] text-[#c3d5ce] border-[#243731]'
              }`}
            >
              {autoTour ? '巡房中' : '巡房'}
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
              className="w-8 h-8 flex items-center justify-center rounded bg-[#15201d] hover:bg-[#1e2f2a] text-[#c3d5ce] border border-[#243731] transition-colors font-mono-nums text-xs font-semibold"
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
              className="w-8 h-8 flex items-center justify-center rounded bg-[#15201d] hover:bg-[#1e2f2a] text-[#c3d5ce] border border-[#243731] transition-colors"
            >
              <IconPause className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
