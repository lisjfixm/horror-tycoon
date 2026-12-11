import {
  getCameraPresetsForVenue,
  VENUE_META,
} from '../game/catalog';
import { MULTIPLEX_WINGS } from '../game/multiplexSystem';
import { DIRECTOR_SKILLS, type DirectorSkillId } from '../game/v16_2Systems';
import { countClaimableMissions } from '../game/v16_3Systems';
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
  IconStop,
  IconWrench,
} from './Icons';

export type DrawerTab =
  | 'v16_2director'
  | 'upgrades'
  | 'staff'
  | 'empire'
  | 'v3hub'
  | 'v4flagship'
  | 'v5master'
  | 'v8apex'
  | 'v9prestige'
  | 'v11studio'
  | 'v15grand'
  | 'operations'
  | 'reports'
  | 'saves'
  | null;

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
  onCastDirectorSkill: (skillId: DirectorSkillId) => void;
}

/** 5 Clean Primary Domain Groups so the BottomDock never overflows with 13+ messy tabs */
const PRIMARY_DOMAINS: {
  id: Exclude<DrawerTab, null>;
  label: string;
  members: Exclude<DrawerTab, null>[];
  icon: typeof IconWrench;
}[] = [
  { id: 'v16_2director', label: '導演指揮', members: ['v16_2director'], icon: IconBolt },
  { id: 'upgrades', label: '場館升級', members: ['upgrades', 'v8apex', 'v15grand'], icon: IconWrench },
  { id: 'staff', label: '人員營運', members: ['staff', 'operations', 'v11studio'], icon: IconOverview },
  { id: 'empire', label: '帝國商業', members: ['empire', 'v3hub', 'v4flagship', 'v5master', 'v9prestige'], icon: IconChart },
  { id: 'reports', label: '數據存檔', members: ['reports', 'saves'], icon: IconClipboard },
];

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
  onCastDirectorSkill,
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
  const anomalyCount = state.v16_2?.activeAnomalies?.length ?? 0;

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
        className="flex flex-col items-center max-w-[1380px] w-full"
        style={{
          transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
          transform: collapsed ? 'translateY(calc(100% - 26px))' : 'translateY(0)',
        }}
      >
        {/* Live 3D Prop / Console Action Feedback Strip */}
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
          className="hud-glass-elevated hud-btn-press pointer-events-auto inline-flex items-center gap-1.5 px-4 py-1 rounded-t-xl border border-b-0 border-[#325247]/80 text-[11px] font-medium text-[#9ab5aa] hover:text-[#eef5f2] whitespace-nowrap"
        >
          <IconChevron className="w-3.5 h-3.5" up={collapsed} />
          <span>{collapsed ? '展開控制台 [H]' : '禪意觀賞 [H]'}</span>
        </button>

        {/* Sleek Uncluttered Control Dock */}
        <div className="pointer-events-auto hud-glass-elevated w-full rounded-2xl border border-[#325247]/80 px-3.5 py-2.5 flex flex-col items-center gap-1.5">
          {/* Tier 0: Compact 3-Wing Venue Switcher + Camera Presets */}
          <div className="w-full flex flex-wrap items-center justify-between gap-2">
            <div
              className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full"
              role="group"
              aria-label="三翼主題館切換欄"
              data-testid="venue-switcher-bar"
            >
              {MULTIPLEX_WINGS.map((wing) => (
                <div
                  key={wing.id}
                  className="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[#0e1614] border border-[#22342e] shrink-0"
                >
                  <span
                    className="text-[10px] font-semibold px-1 py-0.5 rounded bg-[#183329] whitespace-nowrap"
                    style={{ color: wing.accentHex }}
                    title={wing.subtitle}
                  >
                    {wing.code.replace(' 翼', '')}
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
                        onClick={() => (unlocked ? onSwitchVenue(themeId) : onOpenDrawer('operations'))}
                        title={unlocked ? `${wing.code} → ${meta.shortName}` : `${meta.shortName} 尚未解鎖`}
                        className={`hud-btn-press inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] transition-colors whitespace-nowrap shrink-0 border ${
                          isActive
                            ? 'bg-[#183329] text-[#eef5f2] border-[#34d399]/70 font-semibold'
                            : unlocked
                              ? 'bg-[#121c19] text-[#dce7e2] hover:bg-[#1a2824] border-[#22342e]'
                              : 'bg-[#101816] text-[#5e746c] hover:text-[#8ba59b] border-[#1c2924]'
                        }`}
                      >
                        {unlocked ? (
                          <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: meta.accentHex }} />
                        ) : (
                          <IconLock className="w-2.5 h-2.5 text-[#5e746c] shrink-0" />
                        )}
                        <span>{meta.shortName}</span>
                        {unlocked && guestCount > 0 && (
                          <span className="text-[10px] font-mono-nums text-[#8ba59b]">{guestCount}</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* Active Venue Camera Presets */}
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar" role="group" aria-label="視角切換">
              {visibleCameras.map((cam) => {
                const active = activeCamera === cam.id;
                return (
                  <button
                    key={cam.id}
                    type="button"
                    onClick={() => onSelectCamera(cam.id)}
                    aria-pressed={active}
                    title={`${cam.code} ${cam.label}`}
                    className={`hud-btn-press inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] transition-colors whitespace-nowrap shrink-0 border ${
                      active
                        ? 'bg-[#183329] text-[#6ee7b7] border-[#34d399]/60 font-medium'
                        : 'bg-[#121c19] text-[#8ba59b] hover:text-[#eef5f2] border-[#22342e]'
                    }`}
                  >
                    {cam.id === 'overview' ? (
                      <IconOverview className="w-3 h-3 shrink-0" />
                    ) : (
                      <IconCamera className="w-3 h-3 shrink-0" />
                    )}
                    <span>{cam.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="w-full h-px bg-[#22342e]/80" aria-hidden="true" />

          {/* Tier 1: Live Operator Console + 4 Director Skills + Stop/Resume + 5 Clean Domain Buttons */}
          <div className="w-full flex flex-wrap items-center justify-between gap-2">
            {/* Left: Live Operator Actions + Director Tactical Skills [1-4] */}
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="營運與戰術操作">
              <button
                type="button"
                disabled={scareCd > 0 || activeGuests.length === 0}
                onClick={onManualScare}
                title="手動驚嚇機關，累積連擊提升滿意度"
                className={`hud-btn-press inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium border whitespace-nowrap disabled:bg-[#141e1b] disabled:text-[#5e746c] disabled:border-[#22342e] ${
                  scareCd > 0 || activeGuests.length === 0
                    ? ''
                    : 'bg-[#1a1811] hover:bg-[#26200f] text-[#fbbf24] border-[#f59e0b]/70'
                }`}
              >
                <IconBolt className="w-3.5 h-3.5 shrink-0" />
                <span className="font-mono-nums">{scareCd > 0 ? `${scareCd}s` : '驚嚇'}</span>
                {comboCount >= 2 && (
                  <span className="px-1 rounded bg-[#f59e0b] text-[#07110e] text-[10px] font-bold font-mono-nums">
                    x{comboCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                disabled={intercomCd > 0 || activeGuests.length === 0}
                onClick={onIntercomHint}
                title="對講機語音提示，解除卡關"
                className={`hud-btn-press inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium border whitespace-nowrap disabled:bg-[#141e1b] disabled:text-[#5e746c] disabled:border-[#22342e] ${
                  intercomCd > 0 || activeGuests.length === 0
                    ? ''
                    : stuckCount > 0
                      ? 'bg-[#1a1811] text-[#fbbf24] border-[#f59e0b]/70'
                      : 'bg-[#183329] text-[#6ee7b7] border-[#2c423b]'
                }`}
              >
                <span className="font-mono-nums">
                  {intercomCd > 0 ? `提示 ${intercomCd}s` : stuckCount > 0 ? `救援 (${stuckCount})` : '提示'}
                </span>
              </button>

              {wrongTurnGuests > 0 && (
                <button
                  type="button"
                  onClick={onRescueLost}
                  title="一鍵引導迷航遊客回到正確三翼走廊 [R]"
                  className="hud-btn-press inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold bg-[#1a1811] text-[#fbbf24] border border-[#f59e0b]/70 whitespace-nowrap"
                >
                  <span>迷航 ({wrongTurnGuests})</span>
                </button>
              )}

              {(state.usherEscortLevel ?? 0) >= 1 && (
                <button
                  type="button"
                  disabled={sprintCd > 0}
                  onClick={onEscortSprint}
                  title="啟動 10 秒領路員帶隊衝刺 (+40% 移速) [E]"
                  className={`hud-btn-press inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium border whitespace-nowrap disabled:bg-[#141e1b] disabled:text-[#5e746c] disabled:border-[#22342e] ${
                    sprintTimer > 0
                      ? 'bg-[#1a1811] text-[#fbbf24] border-[#f59e0b]/70'
                      : 'bg-[#183329] text-[#6ee7b7] border-[#34d399]/60'
                  }`}
                >
                  <span className="font-mono-nums">
                    {sprintTimer > 0 ? `衝刺 ${sprintTimer}s` : sprintCd > 0 ? `${sprintCd}s` : '領路加速'}
                  </span>
                </button>
              )}

              {durability < 90 && (
                <button
                  type="button"
                  onClick={onQuickRepair}
                  title="立即保養目前分館設備耐久度"
                  className={`hud-btn-press inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-mono-nums border whitespace-nowrap ${
                    durability < 55
                      ? 'bg-[#2a1515] text-[#f87171] border-[#ef4444]/60'
                      : 'bg-[#1a1811] text-[#fbbf24] border-[#f59e0b]/60'
                  }`}
                >
                  <span>耐久 {durability}%</span>
                </button>
              )}

              <div className="h-4 w-px bg-[#22342e] hidden xl:block" aria-hidden="true" />

              {/* v16.2 Compact 4-Skill Tactical Strip */}
              <div className="hidden lg:flex items-center gap-1" role="group" aria-label="導演戰術技能快捷列">
                {DIRECTOR_SKILLS.map((sk) => {
                  const activeSec = Math.ceil(state.v16_2?.skillActiveTimers?.[sk.id] ?? 0);
                  const cdSec = Math.ceil(state.v16_2?.skillCooldowns?.[sk.id] ?? 0);
                  const ready = cdSec <= 0;
                  return (
                    <button
                      key={sk.id}
                      type="button"
                      disabled={!ready}
                      onClick={() => onCastDirectorSkill(sk.id)}
                      title={`[${sk.hotkey}] ${sk.name}：${sk.description}`}
                      data-testid={`skill-btn-${sk.id}`}
                      className={`hud-btn-press inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium border transition-colors whitespace-nowrap disabled:bg-[#121a17] disabled:text-[#5e746c] disabled:border-[#1e2c27] ${
                        activeSec > 0
                          ? 'bg-[#1d2822] text-[#fbbf24] border-[#f59e0b]/80 font-semibold'
                          : ready
                            ? 'bg-[#111c19] hover:bg-[#1a2c26] text-[#dce7e2] border-[#2c423b]'
                            : ''
                      }`}
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: ready || activeSec > 0 ? sk.accentHex : '#43554e' }}
                      />
                      <span>{sk.shortLabel}</span>
                      <span className="text-[10px] font-mono-nums text-[#8ba59b]">
                        {activeSec > 0 ? `${activeSec}s` : cdSec > 0 ? `${cdSec}s` : `[${sk.hotkey}]`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Stop/Resume + 5 Clean Primary Domain Tabs */}
            <div className="flex flex-wrap items-center gap-1.5">
              {/* Venue Stop/Resume */}
              <div className="flex items-center gap-1">
                {isConstruction ? (
                  <button
                    type="button"
                    onClick={onResume}
                    className="hud-btn-press inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold bg-[#34d399] hover:bg-[#4adeaa] text-[#07110e] whitespace-nowrap"
                  >
                    <IconPlay className="w-3.5 h-3.5" />
                    <span>恢復接客</span>
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={isStopping ? onResume : onGracefulStop}
                      className={`hud-btn-press inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium border whitespace-nowrap ${
                        isStopping
                          ? 'bg-[#1a1811] text-[#fbbf24] border-[#f59e0b]/60'
                          : 'bg-[#121c19] text-[#dce7e2] border-[#2c423b] hover:bg-[#1a2824]'
                      }`}
                      title="等待本團結束後進入施工，免賠償"
                    >
                      <IconStop className="w-3 h-3" />
                      <span>{isStopping ? '取消停工' : '空檔停工'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={onForcedStop}
                      className="hud-btn-press inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium bg-[#2a1515] hover:bg-[#3a1d1d] text-[#f87171] border border-[#ef4444]/60 whitespace-nowrap"
                      title="立即撤離遊客並施工"
                    >
                      <IconAlert className="w-3 h-3" />
                      <span>強制停工</span>
                    </button>
                  </>
                )}
              </div>

              <div className="h-4 w-px bg-[#22342e]" aria-hidden="true" />

              {/* 5 Clean Domain Buttons (replaces 13 cluttered tabs!) */}
              <div className="flex items-center gap-1" role="tablist" aria-label="五大核心經營領域">
                {PRIMARY_DOMAINS.map((dom) => {
                  const Icon = dom.icon;
                  const active = activeDrawer !== null && dom.members.includes(activeDrawer);
                  const hasCrisis = Boolean(state.v16_4?.activeCrisis);
                  const finaleReady = (state.v16_5?.harmonyCharge ?? 0) >= 100 && (state.v16_5?.grandFinaleTimer ?? 0) <= 0;
                  const showDot = dom.id === 'v16_2director' && (anomalyCount > 0 || hasCrisis || finaleReady);
                  return (
                    <button
                      key={dom.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      data-testid={`domain-tab-${dom.id}`}
                      onClick={() => onOpenDrawer(active ? null : dom.id)}
                      className={`hud-btn-press relative inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap border ${
                        active
                          ? 'bg-[#34d399] text-[#07110e] font-semibold border-[#34d399]'
                          : 'bg-[#121c19] text-[#dce7e2] hover:bg-[#1a2824] hover:border-[#34d399]/40 border-[#22342e]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{dom.label}</span>
                      {showDot && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#38bdf8] hud-status-pulse" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
