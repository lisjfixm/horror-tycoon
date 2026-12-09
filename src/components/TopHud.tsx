import React from 'react';
import { VENUE_META, WEATHER_CATALOG } from '../game/catalog';
import { computeBrandStarRating, computePowerLoad, formatNightHour } from '../game/simulation';
import { computeGlobalRank } from '../game/v9Systems';
import { computeWingLiveStats, MULTIPLEX_WINGS } from '../game/multiplexSystem';
import type { GameState, SpeedMultiplier, VenueMetrics, VenueThemeId } from '../game/types';
import { IconAlert, IconPause, IconVolumeOff, IconVolumeOn } from './Icons';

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

const STATUS_META: Record<GameState['venueStatus'], { label: string; colorClass: string; dotClass: string }> = {
  running: { label: '場次運行中', colorClass: 'text-[#34d399]', dotClass: 'bg-[#34d399]' },
  intermission: { label: '場次空檔', colorClass: 'text-[#f59e0b]', dotClass: 'bg-[#f59e0b]' },
  stopping: { label: '待本團離場停工', colorClass: 'text-[#fbbf24]', dotClass: 'bg-[#fbbf24]' },
  construction: { label: '停工施工中', colorClass: 'text-[#7dd3fc]', dotClass: 'bg-[#7dd3fc]' },
};

const BALANCE_STYLE: Record<
  VenueMetrics['balanceStatus'],
  { textClass: string; pillClass: string; desc: string }
> = {
  剛好: {
    textClass: 'text-[#34d399]',
    pillClass: 'bg-[#183329] border-[#34d399]/50',
    desc: '平衡剛好',
  },
  太嚇: {
    textClass: 'text-[#f87171]',
    pillClass: 'bg-[#2a1515] border-[#ef4444]/50',
    desc: '驚嚇偏高（太嚇）',
  },
  太卡: {
    textClass: 'text-[#fbbf24]',
    pillClass: 'bg-[#1a1811] border-[#f59e0b]/50',
    desc: '引導不足（太卡）',
  },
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
  const venueMeta = VENUE_META[activeVenue] ?? VENUE_META.hospital;
  const isHospital = activeVenue === 'hospital';
  const activeStatus = isHospital
    ? state.venueStatus
    : (state.expansionRuns?.[activeVenue]?.status ?? 'running');
  const statusInfo = STATUS_META[activeStatus] ?? STATUS_META.running;
  const activeVenueStaffCount = (state.staff ?? []).filter(
    (s) => !s.resting && s.assignedVenue === activeVenue,
  ).length;
  const balanceInfo = BALANCE_STYLE[metrics.balanceStatus];
  const activeGuestCount = isHospital
    ? (state.guests ?? []).filter((g) => !g.exited).length
    : (state.expansionRuns?.[activeVenue]?.guests ?? []).filter((g) => !g.exited).length;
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
        {/* Top-Left Venue Identity & Live Status Strip */}
        <div
          className="pointer-events-auto hud-glass flex flex-wrap items-center gap-4 px-4 py-2 rounded-lg border border-[#2c423b]"
          style={{ borderLeft: `3px solid ${venueMeta.accentHex}` }}
        >
          <div className="flex flex-col">
            <span className="text-[11px] text-[#8ba59b] tracking-wider">
              {venueMeta.tierLabel} · {venueMeta.doorCode}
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

          <div className="flex flex-wrap items-center gap-3 text-xs whitespace-nowrap">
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
            <span className="text-[#5e746c]" aria-hidden="true">·</span>
            <span className="text-[#8ba59b] font-mono-nums tabular-nums">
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
                <span className="text-[#5e746c] hidden md:inline" aria-hidden="true">·</span>
                <span className="text-[#7dd3fc] font-mono-nums tabular-nums hidden md:inline">
                  同步運行 {runningVenueCount} 館
                </span>
              </>
            )}
            <span className="text-[#5e746c] hidden sm:inline" aria-hidden="true">·</span>
            <span
              className={`hidden sm:inline-flex items-center rounded border px-1.5 py-0.5 text-[10px] font-medium whitespace-nowrap ${balanceInfo.pillClass} ${balanceInfo.textClass}`}
              title={metrics.balanceNote}
              data-testid="balance-status"
            >
              體驗狀態：{balanceInfo.desc}
            </span>
            {activeVenueStaffCount > 0 && (
              <>
                <span className="text-[#5e746c] hidden lg:inline" aria-hidden="true">·</span>
                <span className="text-[#6ee7b7] font-mono-nums tabular-nums hidden lg:inline">
                  執勤 {activeVenueStaffCount} 人
                </span>
              </>
            )}
            <span className="text-[#5e746c] hidden xl:inline" aria-hidden="true">·</span>
            <span
              className={`font-mono-nums tabular-nums hidden xl:inline ${
                (state.nightHour ?? 19) >= 22 && (state.nightHour ?? 19) <= 24
                  ? 'text-[#fbbf24] font-semibold'
                  : 'text-[#8ba59b]'
              }`}
              title="夜場時鐘（22:00–00:00 為午夜黃金尖峰時段，門票收益 +12%）"
            >
              {formatNightHour(state.nightHour ?? 19)}
            </span>
            <span className="text-[#5e746c] hidden xl:inline" aria-hidden="true">·</span>
            <span className="text-[#7dd3fc] hidden xl:inline" title={weatherMeta.description}>
              {weatherMeta.label}
            </span>
            <span className="text-[#5e746c] hidden 2xl:inline" aria-hidden="true">·</span>
            <span
              className={`hidden 2xl:inline font-mono-nums tabular-nums ${
                (state.usherEscortLevel ?? 0) > 0 ? 'text-[#6ee7b7]' : 'text-[#fbbf24]'
              }`}
              title="大廳領路帶位員等級"
            >
              {(state.usherEscortLevel ?? 0) > 0 ? `領路 Lv.${state.usherEscortLevel}` : '無領路'}
            </span>
            {powerLoad.overloaded && !state.powerGrid?.backupGeneratorOwned && (
              <>
                <span className="text-[#5e746c]" aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 rounded border border-[#ef4444]/70 bg-[#2a1515] px-1.5 py-0.5 text-[10px] font-semibold text-[#f87171]">
                  <IconAlert className="w-3 h-3" />
                  配電過載
                </span>
              </>
            )}
            {(state.activeIncidents?.length ?? 0) > 0 && (
              <>
                <span className="text-[#5e746c]" aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => onEmergencyFixIncident(state.activeIncidents?.[0]?.id ?? '')}
                  className="hud-btn-press inline-flex items-center gap-1 rounded border border-[#ef4444]/80 bg-[#2a1515] px-2 py-0.5 text-[10px] font-semibold font-mono-nums tabular-nums text-[#f87171] hover:bg-[#3a1d1d]"
                  title="點擊花費 $120 遠端緊急修復故障機關（或等待現場技師自動搶修）"
                >
                  <IconAlert className="w-3 h-3" />
                  故障搶修 ($120)
                </button>
              </>
            )}
            {/* v21.0 Compact 3-Wing Multiplex Live Strip */}
            <div className="hidden 2xl:flex items-center gap-1.5 pl-1">
              {MULTIPLEX_WINGS.map((w) => {
                const st = wingLive[w.id] ?? { guestCount: 0, lostCount: 0, staffCount: 0, mastered: false };
                return (
                  <span
                    key={w.id}
                    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[10px] font-mono-nums tabular-nums ${
                      st.lostCount > 0
                        ? 'bg-[#1a1811] border-[#f59e0b]/70 text-[#fbbf24]'
                        : 'bg-[#101816] border-[#22342e] text-[#8ba59b]'
                    }`}
                    title={`${w.code}（${w.name}）：場內 ${st.guestCount} 客團 · 迷航 ${st.lostCount} 人`}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: w.accentHex }}
                      aria-hidden="true"
                    />
                    <span>{w.code.replace(' 翼', '')}:{st.guestCount}</span>
                  </span>
                );
              })}
            </div>
            {state.vipInspectionActive && (
              <>
                <span className="text-[#5e746c]" aria-hidden="true">·</span>
                <span className="inline-flex items-center rounded border border-[#f59e0b]/70 bg-[#1a1811] px-1.5 py-0.5 text-[10px] font-semibold text-[#fbbf24]">
                  VIP 評審私訪中
                </span>
              </>
            )}
          </div>
        </div>

        {/* Top-Right Core Economy Metrics & Utility Controls */}
        <div className="pointer-events-auto hud-glass flex flex-wrap items-center gap-4 px-4 py-2 rounded-lg border border-[#2c423b]">
          {/* Cash */}
          <div className="flex flex-col items-end">
            <span className="text-[10px] text-[#8ba59b] tracking-wider">現金資金</span>
            <span
              className="text-base font-semibold text-[#f59e0b] font-mono-nums tabular-nums leading-tight whitespace-nowrap"
              data-testid="hud-cash"
            >
              ${Math.round(state.cash).toLocaleString()}
            </span>
          </div>

          <div className="h-7 w-px bg-[#22342e]" aria-hidden="true" />

          {/* v22.0 Power Load % */}
          <div className="hidden xl:flex flex-col items-end" title={`配電負載 ${powerLoad.loadKw} / ${powerLoad.capacityKw} kW`}>
            <span className="text-[10px] text-[#8ba59b] tracking-wider">電力負載</span>
            {(() => {
              const pct = Math.round((powerLoad.loadKw / Math.max(1, powerLoad.capacityKw)) * 100);
              const cls =
                pct >= 95 ? 'text-[#f87171]' : pct >= 75 ? 'text-[#fbbf24]' : 'text-[#6ee7b7]';
              return <span className={`text-base font-semibold font-mono-nums tabular-nums leading-tight whitespace-nowrap ${cls}`}>{pct}%</span>;
            })()}
          </div>

          <div className="h-7 w-px bg-[#22342e] hidden xl:block" aria-hidden="true" />

          {/* Reputation */}
          <div className="flex flex-col items-end">
            <span className="text-[10px] text-[#8ba59b] tracking-wider">口碑評價</span>
            <span
              className="text-base font-semibold text-[#34d399] font-mono-nums tabular-nums leading-tight whitespace-nowrap"
              data-testid="hud-reputation"
            >
              {Math.round(state.reputation)}
              <span className="text-xs text-[#5e746c] font-normal">/100</span>
            </span>
          </div>

          <div className="h-7 w-px bg-[#22342e] hidden sm:block" aria-hidden="true" />

          {/* Session Counter */}
          <div className="hidden sm:flex flex-col items-end">
            <span className="text-[10px] text-[#8ba59b] tracking-wider">累計場次 · 排名</span>
            <span
              className="text-base font-semibold text-[#dce7e2] font-mono-nums tabular-nums leading-tight whitespace-nowrap"
              data-testid="hud-sessions"
            >
              {state.sessionCount ?? 0}{' '}
              <span className="text-xs text-[#7dd3fc]">#{globalRank.rank}</span>
            </span>
          </div>

          <div className="h-7 w-px bg-[#22342e] hidden sm:block" aria-hidden="true" />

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
                    title="降速"
                    className="hud-btn-press w-7 h-7 flex items-center justify-center rounded border border-[#2c423b] bg-[#121c19] text-xs font-semibold text-[#dce7e2] hover:bg-[#1a2824] disabled:bg-[#17221e] disabled:text-[#5e746c]"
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
                    className={`h-7 px-2 rounded border text-xs font-mono-nums tabular-nums font-semibold cursor-pointer ${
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
                    title="加速"
                    className="hud-btn-press w-7 h-7 flex items-center justify-center rounded border border-[#2c423b] bg-[#121c19] text-xs font-semibold text-[#dce7e2] hover:bg-[#1a2824] disabled:bg-[#17221e] disabled:text-[#5e746c]"
                  >
                    +
                  </button>
                  <div className="hidden xl:flex items-center gap-1 ml-0.5">
                    {([1, 16, 256, 1024] as const).map((q) => (
                      <button
                        key={q}
                        type="button"
                        tabIndex={-1}
                        aria-label={`切換倍速 ${q}x`}
                        aria-pressed={state.speedMultiplier === q}
                        onClick={(e) => {
                          e.currentTarget.blur();
                          onSetSpeed(q);
                        }}
                        className={`hud-btn-press px-1.5 py-1 text-[11px] font-mono-nums tabular-nums rounded transition-colors ${
                          state.speedMultiplier === q
                            ? q >= 16
                              ? 'bg-[#f59e0b] text-[#07110e] font-semibold'
                              : 'bg-[#34d399] text-[#07110e] font-semibold'
                            : 'bg-[#121c19] text-[#8ba59b] hover:text-[#eef5f2] hover:bg-[#1a2824]'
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
              className={`hud-btn-press ml-0.5 px-2 py-1 text-[11px] rounded border transition-colors whitespace-nowrap ${
                state.autoAssistEnabled
                  ? 'bg-[#1a1811] text-[#fbbf24] border-[#f59e0b]/70 font-semibold'
                  : 'bg-[#121c19] text-[#8ba59b] border-[#2c423b] hover:text-[#eef5f2] hover:bg-[#1a2824]'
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
              aria-pressed={muted}
              title={muted ? '開啟音效 [M]' : '靜音 [M]'}
              className="hud-btn-press w-8 h-8 flex items-center justify-center rounded border border-[#2c423b] bg-[#121c19] text-[#dce7e2] hover:bg-[#1a2824] transition-colors"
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
              className={`hud-btn-press px-2 h-8 flex items-center justify-center rounded border transition-colors text-[11px] font-medium whitespace-nowrap ${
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
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenHelp();
              }}
              aria-label="快捷鍵速查表 (?)"
              title="快捷鍵速查表 [?]"
              className="hud-btn-press w-8 h-8 flex items-center justify-center rounded border border-[#2c423b] bg-[#121c19] text-[#dce7e2] hover:bg-[#1a2824] transition-colors font-mono-nums text-xs font-semibold"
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
              className="hud-btn-press w-8 h-8 flex items-center justify-center rounded border border-[#2c423b] bg-[#121c19] text-[#dce7e2] hover:bg-[#1a2824] transition-colors"
            >
              <IconPause className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
