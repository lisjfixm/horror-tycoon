import React from 'react';
import { CAMERA_PRESETS } from '../game/catalog';
import type { CameraPresetId, GameState } from '../game/types';
import {
  IconAlert,
  IconCamera,
  IconChart,
  IconChevron,
  IconClipboard,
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
  onOpenDrawer,
  onGracefulStop,
  onForcedStop,
  onResume,
}: BottomDockProps) {
  const isConstruction = state.venueStatus === 'construction';
  const isStopping = state.venueStatus === 'stopping';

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

        {/* Unified Horizontal Control Dock */}
        <div
          className="pointer-events-auto w-full rounded-md border border-[#243731] px-2 py-2 shadow-2xl flex flex-wrap xl:flex-nowrap items-center justify-center gap-x-2 gap-y-1.5"
          style={{ backgroundColor: 'rgba(10, 15, 14, 0.95)' }}
        >
          {/* Zone 1: Camera Presets (Free-roam Overview + Fixed Security Cams) */}
          <div className="flex items-center gap-1 overflow-x-auto max-w-full" role="group" aria-label="監視鏡頭與視角切換">
            {CAMERA_PRESETS.map((cam) => {
              const active = activeCamera === cam.id;
              return (
                <button
                  key={cam.id}
                  type="button"
                  onClick={() => onSelectCamera(cam.id)}
                  aria-pressed={active}
                  title={`${cam.code} ${cam.label}`}
                  className={`inline-flex items-center gap-1 px-1.5 py-1.5 rounded text-[11px] transition-colors whitespace-nowrap shrink-0 ${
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

          <div className="h-5 w-px bg-[#22342e] hidden md:block shrink-0" aria-hidden="true" />

          {/* Zone 2: Operations & Stop / Resume Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            {isConstruction ? (
              <button
                type="button"
                onClick={onResume}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold bg-[#34d399] hover:bg-[#4adeaa] text-[#07110e] transition-colors whitespace-nowrap"
              >
                <IconPlay className="w-3.5 h-3.5" />
                <span>恢復接客</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={isStopping ? onResume : onGracefulStop}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium border transition-colors whitespace-nowrap ${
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
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium bg-[#271616] hover:bg-[#381e1e] text-[#fca5a5] border border-[#7f2d2d]/60 transition-colors whitespace-nowrap"
                  title="立即帶離場內遊客並施工（需退門票與補償，口碑小跌）"
                >
                  <IconAlert className="w-3.5 h-3.5" />
                  <span>強制停工</span>
                </button>
              </>
            )}
          </div>

          <div className="h-5 w-px bg-[#22342e] hidden md:block shrink-0" aria-hidden="true" />

          {/* Zone 3: Management Drawers */}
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
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap ${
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
  );
}
