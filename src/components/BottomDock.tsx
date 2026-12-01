import React from 'react';
import {
  getCameraPresetsForVenue,
  VENUE_META,
  VENUE_ORDER,
} from '../game/catalog';
import type { CameraPresetId, GameState, VenueThemeId } from '../game/types';
import {
  IconAlert,
  IconCamera,
  IconChart,
  IconChevron,
  IconClipboard,
  IconLock,
  IconOverview,
  IconPlay,
  IconSave,
  IconStop,
  IconWrench,
} from './Icons';

export type DrawerTab = 'upgrades' | 'operations' | 'reports' | 'saves' | null;

interface BottomDockProps {
  state: GameState;
  collapsed: boolean;
  activeCamera: CameraPresetId;
  activeDrawer: DrawerTab;
  onToggleCollapse: () => void;
  onSelectCamera: (cam: CameraPresetId) => void;
  onSwitchVenue: (themeId: VenueThemeId) => void;
  onOpenDrawer: (tab: DrawerTab) => void;
  onGracefulStop: () => void;
  onForcedStop: () => void;
  onResume: () => void;
}

export function BottomDock({
  state,
  collapsed,
  activeCamera,
  activeDrawer,
  onToggleCollapse,
  onSelectCamera,
  onSwitchVenue,
  onOpenDrawer,
  onGracefulStop,
  onForcedStop,
  onResume,
}: BottomDockProps) {
  const isConstruction = state.venueStatus === 'construction';
  const isStopping = state.venueStatus === 'stopping';
  const activeVenue: VenueThemeId = state.activeVenue ?? 'hospital';
  const unlockedSet = new Set(state.unlockedVenues ?? ['hospital']);
  const visibleCameras = getCameraPresetsForVenue(activeVenue);

  const getLiveGuestCount = (themeId: VenueThemeId): number => {
    if (themeId === 'hospital') {
      return state.guests.filter((g) => !g.exited).length;
    }
    const run = state.expansionRuns?.[themeId];
    return run ? run.guests.filter((g) => !g.exited).length : 0;
  };

  return (
    <div className="fixed inset-x-0 bottom-3 z-20 flex justify-center px-3 pointer-events-none">
      <div
        className="flex flex-col items-center max-w-[1410px]"
        style={{
          transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
          transform: collapsed ? 'translateY(calc(100% - 26px))' : 'translateY(0)',
        }}
      >
        {/* Collapse / Expand Tab (Cinema / Zen Mode) */}
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? '展開控制台 (H)' : '收合控制台 (H)'}
          aria-expanded={!collapsed}
          className="pointer-events-auto inline-flex items-center gap-1.5 px-3.5 py-1 rounded-t-md border border-b-0 border-[#243731] text-[11px] font-medium text-[#a8beb5] hover:text-[#eef5f2] transition-colors whitespace-nowrap"
          style={{ backgroundColor: 'rgba(10, 15, 14, 0.94)' }}
        >
          <IconChevron className="w-3.5 h-3.5" up={collapsed} />
          <span>{collapsed ? '展開控制台' : '收合控制台'}</span>
        </button>

        {/* Compact Control Dock: Venue Switcher Strip + Active Venue Cameras + Operations */}
        <div
          className="pointer-events-auto w-full rounded-md border border-[#243731] px-2.5 py-1.5 shadow-2xl flex flex-col items-center gap-1.5"
          style={{ backgroundColor: 'rgba(10, 15, 14, 0.95)' }}
        >
          {/* Tier 0: Spatial-Folding Playable Venues Switcher Bar */}
          <div
            className="flex flex-wrap items-center justify-center gap-1.5"
            role="group"
            aria-label="密室場館切換欄"
            data-testid="venue-switcher-bar"
          >
            <span className="text-[11px] text-[#7c948b] mr-0.5 whitespace-nowrap">
              折疊場域
            </span>
            {VENUE_ORDER.map((themeId) => {
              const meta = VENUE_META[themeId];
              const unlocked = unlockedSet.has(themeId);
              const isActive = activeVenue === themeId;
              const guestCount = unlocked ? getLiveGuestCount(themeId) : 0;

              return (
                <button
                  key={themeId}
                  type="button"
                  data-testid={`venue-tab-${themeId}`}
                  aria-pressed={isActive}
                  onClick={() => {
                    if (unlocked) {
                      onSwitchVenue(themeId);
                    } else {
                      onOpenDrawer('operations');
                    }
                  }}
                  title={
                    unlocked
                      ? `切換至 ${meta.doorCode} ${meta.shortName}（背景持續運行中）`
                      : `${meta.doorCode} ${meta.shortName} 尚未解鎖，點擊前往解封面板`
                  }
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs transition-colors whitespace-nowrap shrink-0 border ${
                    isActive
                      ? 'bg-[#1b352d] text-[#eef5f2] border-[#34d399]/70 font-semibold'
                      : unlocked
                        ? 'bg-[#131d1a] text-[#bdd1c9] hover:text-[#eef5f2] hover:bg-[#1a2824] border-[#243731]'
                        : 'bg-[#101614] text-[#6d837b] hover:text-[#9eb5ac] hover:bg-[#151e1b] border-[#1c2924]'
                  }`}
                >
                  {unlocked ? (
                    <span
                      className="w-2 h-2 rounded-sm shrink-0"
                      style={{ backgroundColor: meta.accentHex }}
                      aria-hidden="true"
                    />
                  ) : (
                    <IconLock className="w-3 h-3 text-[#6f857d] shrink-0" />
                  )}
                  <span className="font-mono-nums text-[10px] opacity-75">{meta.doorCode}</span>
                  <span>{meta.shortName}</span>
                  {unlocked && (
                    <span className="text-[10px] font-mono-nums text-[#8ab8a7] pl-0.5">
                      {guestCount}人
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="w-full h-px bg-[#1c2c27]" aria-hidden="true" />

          {/* Tier 1: Active Venue Camera Presets */}
          <div
            className="flex flex-wrap items-center justify-center gap-1"
            role="group"
            aria-label="監視鏡頭與視角切換"
          >
            {visibleCameras.map((cam) => {
              const active = activeCamera === cam.id;
              return (
                <button
                  key={cam.id}
                  type="button"
                  onClick={() => onSelectCamera(cam.id)}
                  aria-pressed={active}
                  title={`${cam.code} ${cam.label}`}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#1e3a32] text-[#6ee7b7] border border-[#34d399]/60 font-medium'
                      : 'bg-[#131d1a] text-[#9eb5ac] hover:text-[#eef5f2] hover:bg-[#1a2824] border border-transparent'
                  }`}
                >
                  {cam.id === 'overview' ? (
                    <IconOverview className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <IconCamera className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>{cam.label}</span>
                </button>
              );
            })}
          </div>

          <div className="w-full h-px bg-[#1c2c27]" aria-hidden="true" />

          {/* Tier 2: Operations & Stop / Resume Controls + Management Drawers */}
          <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5">
            <div className="flex items-center gap-1.5 shrink-0">
              {isConstruction ? (
                <button
                  type="button"
                  onClick={onResume}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded text-xs font-semibold bg-[#34d399] hover:bg-[#4adeaa] text-[#07110e] transition-colors whitespace-nowrap"
                >
                  <IconPlay className="w-3.5 h-3.5" />
                  <span>恢復接客</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={isStopping ? onResume : onGracefulStop}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium border transition-colors whitespace-nowrap ${
                      isStopping
                        ? 'bg-[#2a2312] text-[#fbbf24] border-[#b47c24]/60 hover:bg-[#382e17]'
                        : 'bg-[#15201d] text-[#d5e3dd] border-[#293d37] hover:bg-[#1d2d28]'
                    }`}
                    title="等待本團結束後進入停工，免賠償且不損口碑"
                  >
                    <IconStop className="w-3.5 h-3.5" />
                    <span>{isStopping ? '取消停工' : '空檔停工'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onForcedStop}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium bg-[#271616] hover:bg-[#381e1e] text-[#fca5a5] border border-[#7f2d2d]/60 transition-colors whitespace-nowrap"
                    title="立即帶離場內遊客並施工（需退門票與補償，口碑小跌）"
                  >
                    <IconAlert className="w-3.5 h-3.5" />
                    <span>強制停工</span>
                  </button>
                </>
              )}
            </div>

            <div className="h-4 w-px bg-[#22342e] hidden sm:block shrink-0" aria-hidden="true" />

            <div className="flex items-center gap-1 shrink-0" role="tablist" aria-label="經營管理面板">
              {(
                [
                  { id: 'upgrades', label: '升級樹', icon: IconWrench },
                  { id: 'operations', label: '經營與里程碑', icon: IconChart },
                  { id: 'reports', label: '結算紀錄', icon: IconClipboard },
                  { id: 'saves', label: '存檔管理', icon: IconSave },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeDrawer === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onOpenDrawer(active ? null : tab.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#f59e0b] text-[#090d0c] font-semibold'
                        : 'bg-[#15201d] text-[#c3d5ce] hover:bg-[#1e2f2a] hover:text-[#eef5f2]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
