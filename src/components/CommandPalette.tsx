import React, { useEffect, useMemo, useRef, useState } from 'react';
import { VENUE_META, VENUE_ORDER } from '../game/catalog';
import { DIRECTOR_BLUEPRINTS, DIRECTOR_SKILLS, type DirectorBlueprintId, type DirectorSkillId } from '../game/v16_2Systems';
import type { GameState, VenueThemeId } from '../game/types';
import type { DrawerTab } from './BottomDock';
import { IconBolt, IconChart, IconClose, IconOverview, IconWrench } from './Icons';

interface CommandItem {
  id: string;
  group: string;
  label: string;
  hint: string;
  keywords: string;
  accent?: string;
  action: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  state: GameState;
  onClose: () => void;
  onSwitchVenue: (themeId: VenueThemeId) => void;
  onOpenDrawer: (tab: Exclude<DrawerTab, null>) => void;
  onCastSkill: (skillId: DirectorSkillId) => void;
  onApplyBlueprint: (bpId: DirectorBlueprintId) => void;
  onToggleZen: () => void;
  onRepairAll: () => void;
  onRescueLost: () => void;
  onSmartOptimize?: () => void;
  onTriggerGrandFinale?: () => void;
  onSummonRiftBoss?: () => void;
  onApplyClassicTrilogy?: () => void;
  onTriggerOverdrive?: () => void;
}

const PANEL_ITEMS: { tab: Exclude<DrawerTab, null>; label: string; hint: string }[] = [
  { tab: 'v16_2director', label: '導演指揮部 (v16.9)', hint: '幻影共鳴 · 午夜特映 · 裂隙首領 · 聖物工坊 · 九館精通' },
  { tab: 'upgrades', label: '場館升級樹', hint: '硬體機關、氛圍、解謎與彩蛋槽位' },
  { tab: 'staff', label: '人員與行銷', hint: '招募演員技師、排班培訓、社群行銷' },
  { tab: 'operations', label: '經營與擴充', hint: '九大分館解封、票價設定、三翼領路' },
  { tab: 'empire', label: '帝國策略', hint: '配電、安全站、貸款、競品、VIP與分店' },
  { tab: 'v3hub', label: '商業中心', hint: '浮動票價、香氛、員工福利、金庫' },
  { tab: 'v4flagship', label: '旗艦總部', hint: '太陽能、旗艦工程與企業債' },
  { tab: 'v5master', label: '典藏中心', hint: '70 項典藏升級、遺物與營運政策' },
  { tab: 'v8apex', label: '百項巔峰', hint: '120 項跨館巔峰加成' },
  { tab: 'v9prestige', label: '殿堂排行', hint: '輪迴飛升、永久天賦與全球排行' },
  { tab: 'v11studio', label: '劇本工坊', hint: '自訂恐怖劇本與全館保養' },
  { tab: 'v15grand', label: '200 項大擴展', hint: '200 項旗艦集團升級' },
  { tab: 'reports', label: '數據與口碑', hint: '歷史結算報表、社群評論與成就' },
  { tab: 'saves', label: '存檔管理', hint: '四槽存檔與跨裝置 JSON 匯出匯入' },
];

export function CommandPalette({
  open,
  state,
  onClose,
  onSwitchVenue,
  onOpenDrawer,
  onCastSkill,
  onApplyBlueprint,
  onToggleZen,
  onRepairAll,
  onRescueLost,
  onSmartOptimize,
  onTriggerGrandFinale,
  onSummonRiftBoss,
  onApplyClassicTrilogy,
  onTriggerOverdrive,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIdx(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const items = useMemo<CommandItem[]>(() => {
    const out: CommandItem[] = [];
    const unlockedSet = new Set(state.unlockedVenues ?? ['hospital']);

    // 1. Director Skills
    for (const sk of DIRECTOR_SKILLS) {
      const cd = Math.ceil(state.v16_2?.skillCooldowns?.[sk.id] ?? 0);
      out.push({
        id: `skill_${sk.id}`,
        group: '導演戰術技能',
        label: `[${sk.hotkey}] ${sk.name}`,
        hint: cd > 0 ? `冷卻中 (${cd}s)` : sk.description,
        keywords: `${sk.name} ${sk.shortLabel} 技能 skill ${sk.hotkey}`,
        accent: sk.accentHex,
        action: () => onCastSkill(sk.id),
      });
    }

    // 2. Quick Operations
    out.push(
      {
        id: 'quick_zen',
        group: '快捷指令',
        label: '切換禪意觀賞模式 [H]',
        hint: '收合/展開底部操控塢以專注欣賞 3D 鬼屋演出',
        keywords: 'zen 禪意 收合 隱藏 hud h',
        accent: '#34d399',
        action: onToggleZen,
      },
      {
        id: 'quick_repair',
        group: '快捷指令',
        label: '全館一鍵保養修復',
        hint: '立即保養所有已解鎖分館設備耐久度',
        keywords: 'repair 修復 保養 耐久',
        accent: '#38bdf8',
        action: onRepairAll,
      },
      {
        id: 'quick_rescue',
        group: '快捷指令',
        label: '迷航遊客一鍵救援 [R]',
        hint: '立即引導卡關或走錯岔路的遊客回到正確走廊',
        keywords: 'rescue 迷航 救援 卡關 r',
        accent: '#fbbf24',
        action: onRescueLost,
      },
      ...(onSmartOptimize ? [{
        id: 'quick_smart_optimize',
        group: '快捷指令',
        label: '一鍵智慧優化（依偏好模式執行）',
        hint: '自動領任務、鑲嵌共鳴聖物、調校樂章並反制裂隙',
        keywords: 'smart optimize 智慧優化 一鍵',
        accent: '#6ee7b7',
        action: onSmartOptimize,
      }] : []),
      ...(onSummonRiftBoss ? [{
        id: 'quick_summon_rift',
        group: '快捷指令',
        label: '主動召喚 3D 裂隙首領核心',
        hint: '立即在場內召喚裂隙首領挑戰高額現金與永久票房加成',
        keywords: 'rift boss 裂隙 首領 召喚',
        accent: '#fb7185',
        action: onSummonRiftBoss,
      }] : []),
      ...(onTriggerGrandFinale ? [{
        id: 'quick_grand_finale',
        group: '快捷指令',
        label: '釋放終章大合奏 [G]',
        hint: '和弦能量滿 100% 時觸發 18 秒全館 +35% 票房爆發',
        keywords: 'finale encore 終章 大合奏 g',
        accent: '#c084fc',
        action: onTriggerGrandFinale,
      }] : []),
      ...(onTriggerOverdrive ? [{
        id: 'quick_phantom_overdrive',
        group: '快捷指令',
        label: '啟動靈質超頻（6 靈質 · 24 秒 +40% 票房）',
        hint: '消耗 6 顆靈質結晶進入高能超頻並獲得 +15 和弦與 +2 狂熱連擊',
        keywords: 'overdrive 超頻 靈質 爆發',
        accent: '#38bdf8',
        action: onTriggerOverdrive,
      }] : []),
      ...(onApplyClassicTrilogy ? [{
        id: 'quick_trilogy_sched',
        group: '快捷指令',
        label: '套用「經典驚悚三部曲」午夜特映排程',
        hint: '靜謐序曲 → 血月協奏 → 虛空安魂（+14% 票房 · +2 靈質）',
        keywords: 'schedule trilogy 午夜 特映 排程 三部曲',
        accent: '#fbbf24',
        action: onApplyClassicTrilogy,
      }] : []),
    );

    // 3. Director Blueprints
    for (const bp of DIRECTOR_BLUEPRINTS) {
      out.push({
        id: `bp_${bp.id}`,
        group: '一鍵預設方案',
        label: `套用方案：${bp.name}`,
        hint: bp.tagline,
        keywords: `${bp.name} ${bp.tagline} 方案 預設 blueprint`,
        accent: bp.accentHex,
        action: () => onApplyBlueprint(bp.id),
      });
    }

    // 4. Management Panels
    for (const p of PANEL_ITEMS) {
      out.push({
        id: `panel_${p.tab}`,
        group: '管理面板',
        label: p.label,
        hint: p.hint,
        keywords: `${p.label} ${p.hint} ${p.tab}`,
        accent: '#6ee7b7',
        action: () => onOpenDrawer(p.tab),
      });
    }

    // 5. Venues
    for (const vid of VENUE_ORDER) {
      const meta = VENUE_META[vid];
      if (!meta) continue;
      const unlocked = unlockedSet.has(vid);
      out.push({
        id: `venue_${vid}`,
        group: '切換主題館',
        label: `${meta.doorCode} ${meta.shortName}`,
        hint: unlocked ? '點擊立即切換 3D 鏡頭至此分館' : '尚未解鎖 · 前往解封面板',
        keywords: `${meta.shortName} ${meta.doorCode} ${vid} 場館 分館`,
        accent: unlocked ? meta.accentHex : '#5e746c',
        action: () => (unlocked ? onSwitchVenue(vid) : onOpenDrawer('operations')),
      });
    }

    return out;
  }, [state.unlockedVenues, state.v16_2?.skillCooldowns, onCastSkill, onToggleZen, onRepairAll, onRescueLost, onApplyBlueprint, onOpenDrawer, onSwitchVenue]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 18);
    return items.filter(
      (it) =>
        it.label.toLowerCase().includes(q) ||
        it.hint.toLowerCase().includes(q) ||
        it.group.toLowerCase().includes(q) ||
        it.keywords.toLowerCase().includes(q),
    ).slice(0, 18);
  }, [items, query]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  if (!open) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => (filtered.length > 0 ? (i + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => (filtered.length > 0 ? (i - 1 + filtered.length) % filtered.length : 0));
    } else if (e.key === 'Enter' && filtered[activeIdx]) {
      e.preventDefault();
      filtered[activeIdx].action();
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[11vh] px-4 bg-black/60 backdrop-blur-[3px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="全域快速指令面板"
      data-testid="command-palette"
    >
      <div
        className="hud-glass hud-modal-in w-full max-w-xl rounded-xl border border-[#34d399]/40 overflow-hidden shadow-2xl"
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[#22342e]">
          <svg
            className="w-4 h-4 text-[#34d399] shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜尋場館、面板、導演技能或預設方案…（方向鍵選擇，Enter 執行）"
            className="w-full bg-transparent text-sm text-[#eef5f2] placeholder-[#5e746c] focus:outline-none"
            aria-label="搜尋指令"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉指令面板"
            className="p-1 rounded text-[#8ba59b] hover:text-[#eef5f2] hover:bg-[#182924]"
          >
            <IconClose className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[54vh] overflow-y-auto console-scroll p-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#8ba59b]">
              找不到符合「{query}」的指令或面板
            </div>
          ) : (
            filtered.map((item, idx) => {
              const selected = idx === activeIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => {
                    item.action();
                    onClose();
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-left transition-colors border ${
                    selected
                      ? 'bg-[#183329] border-[#34d399]/60 text-[#eef5f2]'
                      : 'bg-transparent border-transparent hover:bg-[#121f1b] text-[#dce7e2]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: item.accent ?? '#34d399' }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{item.label}</div>
                      <div className="text-[11px] text-[#8ba59b] truncate">{item.hint}</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono-nums px-1.5 py-0.5 rounded bg-[#0e1714] border border-[#22342e] text-[#8ba59b] shrink-0">
                    {item.group}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between px-4 py-2 bg-[#0b1210] border-t border-[#1e2f29] text-[10px] text-[#6d857c] font-mono-nums">
          <span className="inline-flex items-center gap-2">
            <IconBolt className="w-3 h-3 text-[#f59e0b]" />
            <span>[Q/Z/X/C] 快捷施放導演技能</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <IconOverview className="w-3 h-3 text-[#34d399]" />
            <span>[K] 開關指令 · [Esc] 關閉</span>
          </span>
        </div>
      </div>
    </div>
  );
}
