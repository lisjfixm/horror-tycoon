import React from 'react';
import type { GuestAction, GuestScreenProjection, VenueThemeId } from '../game/types';
import { IconAlert, IconBolt, IconClipboard, IconKey, IconShutter, IconTape } from './Icons';

interface GuestMarkersProps {
  markers: GuestScreenProjection[];
  activeVenue?: VenueThemeId;
}

const SPECIAL_ROLE_TAG: Record<string, { label: string; color: string }> = {
  streamer: { label: '主播', color: '#c084fc' },
  vip: { label: 'VIP', color: '#fbbf24' },
  medium: { label: '靈媒', color: '#34d399' },
  reporter: { label: '記者', color: '#38bdf8' },
};

function getActionBadge(
  action: GuestAction,
  activeVenue: VenueThemeId,
): {
  label: string;
  color: string;
  icon: React.ReactNode;
} | null {
  switch (action) {
    case 'registering':
      return {
        label: '登記領證',
        color: '#7dd3fc',
        icon: <IconClipboard className="w-3 h-3" />,
      };
    case 'scared':
      return {
        label: '受驚尖叫',
        color: '#f87171',
        icon: <IconBolt className="w-3 h-3" />,
      };
    case 'fleeing':
      return {
        label: '驚慌折返',
        color: '#f87171',
        icon: <IconBolt className="w-3 h-3" />,
      };
    case 'solving': {
      const solveMap: Record<VenueThemeId, string> = {
        hospital: '核對處方',
        manor: '破解機關',
        lab: '校正樣本',
        morgue: '排查冷庫',
        cinema: '修復膠捲',
        subway: '切換道岔',
        cruise: '解譯航海誌',
        observatory: '校準星象儀',
        amusement: '破解鏡迷宮',
      };
      return {
        label: solveMap[activeVenue] ?? '破解機關',
        color: '#6ee7b7',
        icon: <IconKey className="w-3 h-3" />,
      };
    }
    case 'stuck':
      return {
        label: '卡關思索',
        color: '#fbbf24',
        icon: <IconAlert className="w-3 h-3" />,
      };
    case 'wrong_turn':
      return {
        label: '走錯岔路',
        color: '#f59e0b',
        icon: <IconAlert className="w-3 h-3" />,
      };
    case 'photographing':
      return {
        label: '拍照留念',
        color: '#cbd5e1',
        icon: <IconShutter className="w-3 h-3" />,
      };
    case 'listening': {
      const listenMap: Record<VenueThemeId, string> = {
        hospital: '聽取錄音',
        manor: '祠堂異變',
        lab: '警報響起',
        morgue: '高壓異響',
        cinema: '投影異聲',
        subway: '月台廣播',
        cruise: '艙底敲擊',
        observatory: '深空訊號',
        amusement: '詭異童謠',
      };
      return {
        label: listenMap[activeVenue] ?? '環境異響',
        color: '#fbbf24',
        icon: <IconTape className="w-3 h-3" />,
      };
    }
    case 'portal_transit':
      return {
        label: '折疊傳送',
        color: '#34d399',
        icon: <IconBolt className="w-3 h-3" />,
      };
    case 'evacuating':
      return {
        label: '緊急撤離',
        color: '#f87171',
        icon: <IconAlert className="w-3 h-3" />,
      };
    default:
      return null;
  }
}

export function GuestMarkers({ markers, activeVenue = 'hospital' }: GuestMarkersProps) {
  if ((markers ?? []).length === 0) return null;

  // Limit simultaneously visible markers to 6 prioritized by urgency so the 3D scene stays clean & uncluttered
  const prioritized = [...(markers ?? [])]
    .sort((a, b) => {
      const score = (act: GuestAction) =>
        act === 'scared' || act === 'fleeing' || act === 'evacuating'
          ? 3
          : act === 'stuck' || act === 'wrong_turn'
            ? 2
            : 1;
      return score(b.action) - score(a.action);
    })
    .slice(0, 6);

  return (
    <div className="fixed inset-0 z-10 pointer-events-none overflow-hidden" aria-hidden="true">
      {prioritized.map((m) => {
        const badge = getActionBadge(m.action, activeVenue);
        if (!badge) return null;
        const alertAction =
          m.action === 'scared' ||
          m.action === 'fleeing' ||
          m.action === 'stuck' ||
          m.action === 'wrong_turn' ||
          m.action === 'evacuating';
        const roleTag = m.specialRole ? SPECIAL_ROLE_TAG[m.specialRole] : undefined;
        return (
          <div
            key={m.id}
            className="hud-glass absolute -translate-x-1/2 -translate-y-full flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium whitespace-nowrap border shadow-md"
            style={{
              left: `${Math.max(70, m.x)}px`,
              top: `${Math.max(76, m.y)}px`,
              borderColor: alertAction ? badge.color : 'rgba(44, 66, 59, 0.72)',
              color: badge.color,
            }}
          >
            {roleTag && (
              <span
                className="text-[9px] font-bold px-1 rounded mr-0.5"
                style={{ color: roleTag.color, backgroundColor: `${roleTag.color}22` }}
              >
                {roleTag.label}
              </span>
            )}
            {badge.icon}
            <span>{badge.label}</span>
          </div>
        );
      })}
    </div>
  );
}
