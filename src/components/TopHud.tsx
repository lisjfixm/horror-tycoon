import React from 'react';
import { VENUE_META } from '../game/catalog';
import type { GameState, VenueMetrics, VenueThemeId } from '../game/types';
import { IconPause, IconVolumeOff, IconVolumeOn } from './Icons';

interface TopHudProps {
  state: GameState;
  metrics: VenueMetrics;
  muted: boolean;
  onSetSpeed: (speed: 1 | 2 | 4) => void;
  onToggleMute: () => void;
  onPause: () => void;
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
}: TopHudProps) {
  const activeVenue: VenueThemeId = state.activeVenue ?? 'hospital';
  const venueMeta = VENUE_META[activeVenue];
  const isHospital = activeVenue === 'hospital';
  const statusInfo = isHospital
    ? STATUS_META[state.venueStatus]
    : { label: '場次運行中', colorClass: 'text-[#34d399]' };
  const balanceInfo = BALANCE_STYLE[metrics.balanceStatus];
  const activeGuestCount = isHospital
    ? state.guests.filter((g) => !g.exited).length
    : (state.expansionRuns?.[activeVenue]?.guests.filter((g) => !g.exited).length ?? 0);
  const runningVenueCount = (state.unlockedVenues ?? ['hospital']).length;

  return (
    <div className="fixed top-0 left-0 right-0 z-20 pointer-events-none px-4 pt-3">
      <div className="mx-auto max-w-[1400px] flex flex-wrap items-center justify-between gap-3">
        {/* Top-Left Venue Identity & Live Status Strip (unboxed clean typography, no static pills) */}
        <div
          className="pointer-events-auto flex items-center gap-4 px-4 py-2 rounded-md border border-[#22332d]"
          style={{ backgroundColor: 'rgba(10, 15, 14, 0.92)' }}
        >
          <div className="flex flex-col">
            <span className="text-[11px] text-[#7f988f] tracking-wider">
              {venueMeta.tierLabel} · {venueMeta.doorCode}
            </span>
            <span className="text-sm font-semibold text-[#eef5f2] whitespace-nowrap" data-testid="active-venue-name">
              {venueMeta.shortName}
            </span>
          </div>

          <div className="h-7 w-px bg-[#20302b]" aria-hidden="true" />

          <div className="flex items-center gap-3 text-xs whitespace-nowrap">
            <span className={`font-medium ${statusInfo.colorClass}`} data-testid="venue-status">
              {statusInfo.label}
            </span>
            <span className="text-[#4a635b]" aria-hidden="true">·</span>
            <span className="text-[#a8beb5] font-mono-nums">
              {!isHospital
                ? `場內 ${activeGuestCount} 人`
                : state.venueStatus === 'running' || state.venueStatus === 'stopping'
                  ? `場內 ${activeGuestCount} 人`
                  : state.venueStatus === 'intermission'
                    ? `下團倒數 ${Math.ceil(state.intermissionTimer)} 秒`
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
          </div>
        </div>

        {/* Top-Right Core Economy Metrics & Utility Controls */}
        <div
          className="pointer-events-auto flex items-center gap-4 px-4 py-2 rounded-md border border-[#22332d]"
          style={{ backgroundColor: 'rgba(10, 15, 14, 0.92)' }}
        >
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
            <span className="text-[10px] text-[#7f988f] tracking-wider">累計場次</span>
            <span
              className="text-base font-semibold text-[#dce7e2] font-mono-nums leading-tight"
              data-testid="hud-sessions"
            >
              {state.sessionCount}
            </span>
          </div>

          <div className="h-7 w-px bg-[#20302b]" aria-hidden="true" />

          {/* Time Speed Segmented Selector */}
          <div className="flex items-center gap-1" role="group" aria-label="模擬倍速控制">
            {([1, 2, 4] as const).map((spd) => (
              <button
                key={spd}
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onSetSpeed(spd);
                }}
                aria-label={`切換模擬速度 ${spd} 倍`}
                aria-pressed={state.speedMultiplier === spd}
                className={`px-2 py-1 text-xs font-mono-nums rounded transition-colors whitespace-nowrap ${
                  state.speedMultiplier === spd
                    ? 'bg-[#34d399] text-[#07110e] font-semibold'
                    : 'bg-[#15201d] text-[#9cb4ab] hover:text-[#eef5f2] hover:bg-[#1d2d28]'
                }`}
              >
                {spd}x
              </button>
            ))}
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
