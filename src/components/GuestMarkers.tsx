import React from 'react';
import type { GuestAction, GuestScreenProjection } from '../game/types';
import { IconAlert, IconBolt, IconClipboard, IconKey, IconShutter, IconTape } from './Icons';

interface GuestMarkersProps {
  markers: GuestScreenProjection[];
}

function getActionBadge(action: GuestAction): {
  label: string;
  color: string;
  icon: React.ReactNode;
} | null {
  switch (action) {
    case 'registering':
      return {
        label: '登記領證',
        color: '#93c5fd',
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
        color: '#fb7185',
        icon: <IconBolt className="w-3 h-3" />,
      };
    case 'solving':
      return {
        label: '核對處方',
        color: '#6ee7b7',
        icon: <IconKey className="w-3 h-3" />,
      };
    case 'stuck':
      return {
        label: '卡關思索',
        color: '#fbbf24',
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
        label: '聽取錄音',
        color: '#fcd34d',
        icon: <IconTape className="w-3 h-3" />,
      };
    case 'portal_transit':
      return {
        label: '折疊傳送',
        color: '#22e3a8',
        icon: <IconBolt className="w-3 h-3" />,
      };
    default:
      return null;
  }
}

export function GuestMarkers({ markers }: GuestMarkersProps) {
  if (markers.length === 0) return null;

  return (
    <div className="fixed inset-0 z-10 pointer-events-none overflow-hidden" aria-hidden="true">
      {markers.map((m) => {
        const badge = getActionBadge(m.action);
        if (!badge) return null;
        return (
          <div
            key={m.id}
            className="absolute -translate-x-1/2 -translate-y-full flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium whitespace-nowrap border"
            style={{
              left: `${m.x}px`,
              top: `${m.y}px`,
              backgroundColor: 'rgba(10, 16, 14, 0.9)',
              borderColor: 'rgba(60, 88, 78, 0.7)',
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
