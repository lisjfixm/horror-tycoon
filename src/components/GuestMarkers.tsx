import React from 'react';
import type { GuestAction, GuestScreenProjection, VenueThemeId } from '../game/types';
import { IconAlert, IconBolt, IconClipboard, IconKey, IconShutter, IconTape } from './Icons';

interface GuestMarkersProps {
  markers: GuestScreenProjection[];
  activeVenue?: VenueThemeId;
}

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
    case 'solving':
      return {
        label:
          activeVenue === 'manor'
            ? '破解機關'
            : activeVenue === 'lab'
              ? '校正樣本'
              : activeVenue === 'morgue'
                ? '排查冷庫'
                : '核對處方',
        color: '#6ee7b7',
        icon: <IconKey className="w-3 h-3" />,
      };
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
    case 'listening':
      return {
        label:
          activeVenue === 'manor'
            ? '祠堂異變'
            : activeVenue === 'lab'
              ? '警報響起'
              : activeVenue === 'morgue'
                ? '高壓異響'
                : '聽取錄音',
        color: '#fbbf24',
        icon: <IconTape className="w-3 h-3" />,
      };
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

  return (
    <div className="fixed inset-0 z-10 pointer-events-none overflow-hidden" aria-hidden="true">
      {(markers ?? []).map((m) => {
        const badge = getActionBadge(m.action, activeVenue);
        if (!badge) return null;
        const alertAction =
          m.action === 'scared' ||
          m.action === 'fleeing' ||
          m.action === 'stuck' ||
          m.action === 'wrong_turn' ||
          m.action === 'evacuating';
        return (
          <div
            key={m.id}
            className="hud-glass absolute -translate-x-1/2 -translate-y-full flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium whitespace-nowrap border shadow-md"
            style={{
              left: `${m.x}px`,
              top: `${m.y}px`,
              borderColor: alertAction ? badge.color : 'rgba(44, 66, 59, 0.72)',
              color: badge.color,
            }}
          >
            {badge.icon}
            <span>{badge.label}</span>
          </div>
        );
      })}
    </div>
  );
}
