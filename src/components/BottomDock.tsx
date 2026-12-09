import {
  getCameraPresetsForVenue,
  VENUE_META,
} from '../game/catalog';
import { MULTIPLEX_WINGS } from '../game/multiplexSystem';
import type { CameraPresetId, GameState, VenueStatus, VenueThemeId } from '../game/types';
import {
  IconAlert,
  IconBolt,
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

export type DrawerTab = 'upgrades' | 'staff' | 'empire' | 'v3hub' | 'v4flagship' | 'v5master' | 'v8apex' | 'v9prestige' | 'v11studio' | 'v15grand' | 'operations' | 'reports' | 'saves' | null;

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
  onManualScare: () => void;
  onIntercomHint: () => void;
  onQuickRepair: () => void;
  onRescueLost: () => void;
  onEscortSprint: () => void;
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
  onManualScare,
  onIntercomHint,
  onQuickRepair,
  onRescueLost,
  onEscortSprint,
}: BottomDockProps) {
  const activeVenue: VenueThemeId = state.activeVenue ?? 'hospital';
  const activeVenueStatus: VenueStatus =
    activeVenue === 'hospital'
      ? state.venueStatus
      : (state.expansionRuns?.[activeVenue]?.status ?? 'running');
  const isConstruction = activeVenueStatus === 'construction';
  const isStopping = activeVenueStatus === 'stopping';
  const unlockedSet = new Set(state.unlockedVenues ?? ['hospital']);
  const visibleCameras = getCameraPresetsForVenue(activeVenue);

  const activeGuests =
    activeVenue === 'hospital'
      ? (state.guests ?? []).filter((g) => !g.exited)
      : (state.expansionRuns?.[activeVenue]?.guests ?? []).filter((g) => !g.exited);
  const stuckCount = activeGuests.filter((g) => g.action === 'stuck').length;
  const wrongTurnGuests = activeGuests.filter((g) => g.action === 'wrong_turn' || g.action === 'stuck').length;
  const sprintTimer = Math.ceil(state.escortSprintTimer ?? 0);
  const sprintCd = Math.ceil(state.escortSprintCooldown ?? 0);

  const consoleState = state.consoleState;
  const scareCd = Math.ceil(consoleState?.manualScareCooldown ?? 0);
  const intercomCd = Math.ceil(consoleState?.intercomCooldown ?? 0);
  const comboCount = consoleState?.comboCount ?? 0;
  const durability = Math.round(state.venueDurability?.[activeVenue] ?? 100);

  const getLiveGuestCount = (themeId: VenueThemeId): number => {
    if (themeId === 'hospital') {
      return (state.guests ?? []).filter((g) => !g.exited).length;
    }
    const run = state.expansionRuns?.[themeId];
    return (run?.guests ?? []).filter((g) => !g.exited).length;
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
        {/* v6.1 Live 3D Prop / Console Action Feedback Strip */}
        {consoleState?.lastActionNote && !collapsed && (
          <div className="hud-glass hud-modal-in pointer-events-none mb-1.5 inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[rgba(52,211,153,0.45)] text-[11px] font-medium text-[#6ee7b7]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#34d399] hud-status-pulse" aria-hidden="true" />
            <span>{consoleState.lastActionNote}</span>
          </div>
        )}

        {/* Collapse / Expand Tab (Cinema / Zen Mode) */}
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? '展開控制台 (H)' : '收合控制台 (H)'}
          aria-expanded={!collapsed}
          className="hud-glass hud-btn-press pointer-events-auto inline-flex items-center gap-1.5 px-4 py-1 rounded-t-lg border border-b-0 border-[#2c423b] text-[11px] font-medium text-[#8ba59b] hover:text-[#eef5f2] whitespace-nowrap"
        >
          <IconChevron className="w-3.5 h-3.5" up={collapsed} />
          <span>{collapsed ? '展開控制台' : '收合控制台'}</span>
        </button>

        {/* Compact Control Dock */}
        <div className="pointer-events-auto hud-glass w-full rounded-lg border border-[#2c423b] px-3 py-2 flex flex-col items-center gap-1.5">
          {/* Tier 0: v13.0 Cinema-Style 3-Wing Multiplex Corridor Switcher */}
          <div
            className="flex items-center gap-2 overflow-x-auto no-scrollbar max-w-full pb-0.5"
            role="group"
            aria-label="三翼電影院式通道切換欄"
            data-testid="venue-switcher-bar"
          >
            {MULTIPLEX_WINGS.map((wing) => (
              <div
                key={wing.id}
                className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#101816] border border-[#22342e] shrink-0"
              >
                <span
                  className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#183329] whitespace-nowrap"
                  style={{ color: wing.accentHex }}
                  title={wing.subtitle}
                >
                  {wing.code}
                </span>
                {wing.venues.map((themeId) => {
                  const meta = VENUE_META[themeId] ?? VENUE_META.hospital;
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
                          ? `${wing.code}（${wing.name}）→ ${meta.shortName}`
                          : `${meta.shortName} 尚未解鎖，點擊前往解封面板`
                      }
                      className={`hud-btn-press inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] transition-colors whitespace-nowrap shrink-0 border ${
                        isActive
                          ? 'bg-[#183329] text-[#eef5f2] border-[#34d399]/70 font-semibold'
                          : unlocked
                            ? 'bg-[#121c19] text-[#dce7e2] hover:text-[#eef5f2] hover:bg-[#1a2824] hover:border-[rgba(52,211,153,0.45)] border-[#22342e]'
                            : 'bg-[#101816] text-[#5e746c] hover:text-[#8ba59b] hover:border-[#2c423b] border-[#22342e]'
                      }`}
                    >
                      {unlocked ? (
                        <span
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: meta.accentHex }}
                          aria-hidden="true"
                        />
                      ) : (
                        <IconLock className="w-2.5 h-2.5 text-[#5e746c] shrink-0" />
                      )}
                      <span>{meta.shortName}</span>
                      {unlocked && guestCount > 0 && (
                        <span className="text-[10px] font-mono-nums tabular-nums text-[#8ba59b] whitespace-nowrap">{guestCount}人</span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="w-full h-px bg-[#22342e]" aria-hidden="true" />

          {/* Tier 1: Active Venue Camera Presets */}
          <div
            className="flex flex-wrap items-center justify-center gap-1"
            role="group"
            aria-label="監視鏡頭與視角切換"
          >
            {visibleCameras.length === 0 ? (
              <span className="py-1 text-[11px] text-[#5e746c]">暫無可用視角</span>
            ) : (
              visibleCameras.map((cam) => {
                const active = activeCamera === cam.id;
                return (
                  <button
                    key={cam.id}
                    type="button"
                    onClick={() => onSelectCamera(cam.id)}
                    aria-pressed={active}
                    title={`${cam.code} ${cam.label}`}
                    className={`hud-btn-press inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] transition-colors whitespace-nowrap shrink-0 border ${
                      active
                        ? 'bg-[#183329] text-[#6ee7b7] border-[#34d399]/60 font-medium'
                        : 'bg-[#121c19] text-[#8ba59b] hover:text-[#eef5f2] hover:bg-[#1a2824] hover:border-[#2c423b] border-[#22342e]'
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
              })
            )}
          </div>

          <div className="w-full h-px bg-[#22342e]" aria-hidden="true" />

          {/* Tier 2: Live Operator Console + Stop / Resume + Management Drawers */}
          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1.5">
            {/* Live Operator Console Controls (v0.8) */}
            <div className="flex flex-wrap items-center gap-1.5 shrink-0" role="group" aria-label="營運中控台">
              <button
                type="button"
                disabled={scareCd > 0 || activeGuests.length === 0}
                onClick={onManualScare}
                title="抓準客團經過機關時手動觸發驚嚇，累積連擊提升滿意度"
                className={`hud-btn-press inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium border transition-colors whitespace-nowrap disabled:bg-[#17221e] disabled:text-[#5e746c] disabled:border-[#22342e] ${
                  scareCd > 0 || activeGuests.length === 0
                    ? ''
                    : 'bg-[#1a1811] hover:bg-[#26200f] text-[#fbbf24] border-[#f59e0b]/70'
                }`}
              >
                <IconBolt className="w-3.5 h-3.5 shrink-0" />
                <span className="font-mono-nums tabular-nums">
                  {scareCd > 0 ? `機關 ${scareCd}s` : '手動驚嚇'}
                </span>
                {comboCount >= 2 && (
                  <span className="px-1 py-0.2 rounded bg-[#f59e0b] text-[#07110e] text-[10px] font-bold font-mono-nums tabular-nums">
                    x{comboCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                disabled={intercomCd > 0 || activeGuests.length === 0}
                onClick={onIntercomHint}
                title="透過對講機給予客團語音線索，立即解除卡關狀態"
                className={`hud-btn-press inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium border transition-colors whitespace-nowrap disabled:bg-[#17221e] disabled:text-[#5e746c] disabled:border-[#22342e] ${
                  intercomCd > 0 || activeGuests.length === 0
                    ? ''
                    : stuckCount > 0
                      ? 'bg-[#1a1811] hover:bg-[#26200f] text-[#fbbf24] border-[#f59e0b]/70'
                      : 'bg-[#183329] hover:bg-[#1a332d] text-[#6ee7b7] border-[#2c423b]'
                }`}
              >
                <svg
                  className="w-3.5 h-3.5 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                  <line x1="12" y1="19" x2="12" y2="23" />
                  <line x1="8" y1="23" x2="16" y2="23" />
                </svg>
                <span className="font-mono-nums tabular-nums">
                  {intercomCd > 0
                    ? `提示 ${intercomCd}s`
                    : stuckCount > 0
                      ? `卡關提示 (${stuckCount})`
                      : '對講提示'}
                </span>
              </button>

              <button
                type="button"
                disabled={wrongTurnGuests === 0}
                onClick={onRescueLost}
                title="一鍵引導迷航或卡關遊客回到正確三翼走廊 [R]"
                className={`hud-btn-press inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium border transition-colors whitespace-nowrap disabled:bg-[#17221e] disabled:text-[#5e746c] disabled:border-[#22342e] ${
                  wrongTurnGuests > 0
                    ? 'bg-[#1a1811] hover:bg-[#26200f] text-[#fbbf24] border-[#f59e0b]/70'
                    : ''
                }`}
              >
                <span className="font-mono-nums tabular-nums">
                  {wrongTurnGuests > 0 ? `迷航救援 (${wrongTurnGuests})` : '走廊暢通'}
                </span>
              </button>

              <button
                type="button"
                disabled={(state.usherEscortLevel ?? 0) < 1 || sprintCd > 0}
                onClick={onEscortSprint}
                title="啟動 10 秒大廳領路員衝刺帶隊（三翼走廊速度 +40%）[E]"
                className={`hud-btn-press inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium border transition-colors whitespace-nowrap disabled:bg-[#17221e] disabled:text-[#5e746c] disabled:border-[#22342e] ${
                  sprintTimer > 0
                    ? 'bg-[#1a1811] text-[#fbbf24] border-[#f59e0b]/70 font-semibold'
                    : (state.usherEscortLevel ?? 0) >= 1 && sprintCd <= 0
                      ? 'bg-[#183329] hover:bg-[#1a332d] text-[#6ee7b7] border-[#34d399]/60'
                      : ''
                }`}
              >
                <span className="font-mono-nums tabular-nums">
                  {sprintTimer > 0
                    ? `帶隊衝刺 ${sprintTimer}s`
                    : sprintCd > 0
                      ? `衝刺 ${sprintCd}s`
                      : '領路加速'}
                </span>
              </button>

              <button
                type="button"
                disabled={durability >= 99}
                onClick={onQuickRepair}
                title="檢視或立即保養目前分館設備耐久度"
                className={`hud-btn-press inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-mono-nums tabular-nums border transition-colors whitespace-nowrap disabled:bg-[#17221e] disabled:text-[#5e746c] disabled:border-[#22342e] ${
                  durability < 55
                    ? 'bg-[#2a1515] text-[#f87171] border-[#ef4444]/60'
                    : durability < 85
                      ? 'bg-[#1a1811] text-[#fbbf24] border-[#f59e0b]/60'
                      : ''
                }`}
              >
                <span>耐久 {durability}%</span>
              </button>
            </div>

            <div className="h-4 w-px bg-[#22342e] hidden sm:block shrink-0" aria-hidden="true" />

            {/* Stop / Resume Active Venue Controls */}
            <div className="flex items-center gap-1.5 shrink-0">
              {isConstruction ? (
                <button
                  type="button"
                  onClick={onResume}
                  className="hud-btn-press inline-flex items-center gap-1.5 px-3 py-1 rounded text-xs font-semibold bg-[#34d399] hover:bg-[#4adeaa] text-[#07110e] transition-colors whitespace-nowrap"
                >
                  <IconPlay className="w-3.5 h-3.5" />
                  <span>恢復接客</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={isStopping ? onResume : onGracefulStop}
                    className={`hud-btn-press inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium border transition-colors whitespace-nowrap ${
                      isStopping
                        ? 'bg-[#1a1811] text-[#fbbf24] border-[#f59e0b]/60 hover:bg-[#26200f]'
                        : 'bg-[#121c19] text-[#dce7e2] border-[#2c423b] hover:bg-[#1a2824]'
                    }`}
                    title="等待本館目前客團結束後進入停工，免賠償且不影響其他分館"
                  >
                    <IconStop className="w-3.5 h-3.5" />
                    <span>{isStopping ? '取消停工' : '空檔停工'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onForcedStop}
                    className="hud-btn-press inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium bg-[#2a1515] hover:bg-[#3a1d1d] text-[#f87171] border border-[#ef4444]/60 transition-colors whitespace-nowrap"
                    title="立即帶離本館場內遊客並施工"
                  >
                    <IconAlert className="w-3.5 h-3.5" />
                    <span>強制停工</span>
                  </button>
                </>
              )}
            </div>

            <div className="h-4 w-px bg-[#22342e] hidden sm:block shrink-0" aria-hidden="true" />

            {/* Management Drawers */}
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar max-w-full pb-0.5" role="tablist" aria-label="經營管理面板">
              {(
                [
                  { id: 'upgrades', label: '升級樹', icon: IconWrench },
                  { id: 'staff', label: '人員與行銷', icon: IconOverview },
                  { id: 'empire', label: '帝國策略', icon: IconOverview },
                  { id: 'v3hub', label: '商業中心', icon: IconChart },
                  { id: 'v4flagship', label: '旗艦總部', icon: IconOverview },
                  { id: 'v5master', label: '典藏中心', icon: IconClipboard },
                  { id: 'v8apex', label: '百項', count: state.v8?.ownedIds?.length ?? 0, icon: IconWrench },
                  { id: 'v9prestige', label: '殿堂排行', icon: IconChart },
                  { id: 'v11studio', label: '劇本工坊', icon: IconWrench },
                  { id: 'v15grand', label: '200', count: state.v15?.ownedIds?.length ?? 0, icon: IconClipboard },
                  { id: 'operations', label: '經營與擴充', icon: IconChart },
                  { id: 'reports', label: '數據與口碑', icon: IconClipboard },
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
                    className={`hud-btn-press inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap border ${
                      active
                        ? 'bg-[#34d399] text-[#07110e] font-semibold border-[#34d399]'
                        : 'bg-[#121c19] text-[#dce7e2] hover:bg-[#1a2824] hover:text-[#eef5f2] border-[#22342e]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                    {'count' in tab && (
                      <span className="font-mono-nums tabular-nums">({tab.count})</span>
                    )}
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
