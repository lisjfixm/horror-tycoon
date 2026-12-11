import React from 'react';
import type { GuestState } from '../game/types';
import { IconBolt, IconClose, IconOverview } from './Icons';

interface GuestInspectorCardProps {
  guest: GuestState | null;
  following: boolean;
  onClose: () => void;
  onScareGuest: (guestId: string) => void;
  onCalmGuest: (guestId: string) => void;
  onToggleFollow: (guestId: string) => void;
  onSpotlightGuest: (guestId: string) => void;
  onEscortGuest: (guestId: string) => void;
}

const ROLE_LABELS: Record<string, { label: string; color: string }> = {
  streamer: { label: '探靈主播', color: '#c084fc' },
  vip: { label: '黑卡 VIP', color: '#fbbf24' },
  medium: { label: '通靈偵探', color: '#34d399' },
  reporter: { label: '暗訪記者', color: '#38bdf8' },
  student: { label: '試膽學生', color: '#7dd3fc' },
  timid_couple: { label: '膽小情侶', color: '#fb7185' },
};

const ACTION_LABELS: Record<string, string> = {
  walking: '走廊探索中',
  registering: '櫃檯登記領證',
  investigating: '手電筒搜索線索',
  solving: '破解機關謎題',
  scared: '驚聲尖叫！',
  fleeing: '驚慌折返奔逃',
  stuck: '卡關思索中',
  wrong_turn: '走錯三翼岔路',
  photographing: '拍照留念',
  listening: '傾聽環境異響',
  portal_transit: '空間折疊傳送',
  evacuating: '緊急撤離中',
};

export function GuestInspectorCard({
  guest,
  following,
  onClose,
  onScareGuest,
  onCalmGuest,
  onToggleFollow,
  onSpotlightGuest,
  onEscortGuest,
}: GuestInspectorCardProps) {
  if (!guest || guest.exited) return null;

  const roleKey = (guest as unknown as { specialRole?: string }).specialRole ?? guest.segment ?? '';
  const roleInfo = ROLE_LABELS[roleKey] ?? { label: '一般遊客', color: '#8ba59b' };
  const satPct = Math.round(Math.max(0, Math.min(100, guest.satisfactionContrib ?? 55)));
  const boldPct = Math.round(Math.max(0, Math.min(100, (guest.boldness ?? 0.5) * 100)));

  return (
    <div
      className="fixed right-4 top-20 z-20 w-72 hud-glass hud-modal-in rounded-xl border border-[#34d399]/50 p-3.5 space-y-3 pointer-events-auto shadow-xl"
      role="region"
      aria-label="3D 遊客即時檢視卡"
      data-testid="guest-inspector-card"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-[#eef5f2] truncate">{guest.name}</span>
            <span
              className="px-1.5 py-0.5 rounded text-[10px] font-semibold border whitespace-nowrap"
              style={{
                color: roleInfo.color,
                borderColor: `${roleInfo.color}66`,
                backgroundColor: `${roleInfo.color}18`,
              }}
            >
              {roleInfo.label}
            </span>
          </div>
          <div className="text-[11px] text-[#8ba59b] mt-0.5">
            狀態：{ACTION_LABELS[guest.action] ?? guest.action}
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="關閉遊客檢視"
          className="p-1 rounded text-[#8ba59b] hover:text-[#eef5f2] hover:bg-[#182924]"
        >
          <IconClose className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-3 gap-1.5 text-center">
        <div className="rounded-lg bg-[#0e1614] border border-[#22342e] py-1.5">
          <div className="text-xs font-mono-nums font-semibold text-[#fbbf24]">{guest.scareCount ?? 0} 次</div>
          <div className="text-[10px] text-[#8ba59b]">受驚次數</div>
        </div>
        <div className="rounded-lg bg-[#0e1614] border border-[#22342e] py-1.5">
          <div className="text-xs font-mono-nums font-semibold text-[#34d399]">{satPct}%</div>
          <div className="text-[10px] text-[#8ba59b]">滿意傾向</div>
        </div>
        <div className="rounded-lg bg-[#0e1614] border border-[#22342e] py-1.5">
          <div className="text-xs font-mono-nums font-semibold text-[#7dd3fc]">{boldPct}%</div>
          <div className="text-[10px] text-[#8ba59b]">膽量指數</div>
        </div>
      </div>

      {/* Targeted Director Actions */}
      <div className="grid grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={() => onScareGuest(guest.id)}
          className="hud-btn-press inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-md text-[11px] font-semibold bg-[#2a1515] hover:bg-[#3a1d1d] text-[#f87171] border border-[#ef4444]/60"
        >
          <IconBolt className="w-3 h-3" />
          <span>精準驚嚇</span>
        </button>
        <button
          type="button"
          onClick={() => onCalmGuest(guest.id)}
          className="hud-btn-press inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-md text-[11px] font-semibold bg-[#183329] hover:bg-[#204538] text-[#6ee7b7] border border-[#34d399]/60"
        >
          <span>對講安撫</span>
        </button>
        <button
          type="button"
          onClick={() => onToggleFollow(guest.id)}
          className={`hud-btn-press inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-md text-[11px] font-semibold border ${
            following
              ? 'bg-[#21384a] text-[#7dd3fc] border-[#38bdf8]/70'
              : 'bg-[#121c19] text-[#dce7e2] border-[#2c423b] hover:bg-[#1a2824]'
          }`}
        >
          <IconOverview className="w-3 h-3" />
          <span>{following ? '跟隨中' : '跟隨'}</span>
        </button>
      </div>

      {/* v16.3 Advanced Tactical Guest Actions */}
      <div className="grid grid-cols-2 gap-1.5 pt-0.5">
        <button
          type="button"
          onClick={() => onSpotlightGuest(guest.id)}
          className="hud-btn-press inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-md text-[11px] font-semibold bg-[#21182e] hover:bg-[#2d2040] text-[#d8b4fe] border border-[#a855f7]/55"
        >
          <span>特寫直播 (+$)</span>
        </button>
        <button
          type="button"
          onClick={() => onEscortGuest(guest.id)}
          className="hud-btn-press inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-md text-[11px] font-semibold bg-[#102624] hover:bg-[#163633] text-[#5eead4] border border-[#14b8a6]/55"
        >
          <span>緊急安全護送</span>
        </button>
      </div>
    </div>
  );
}
