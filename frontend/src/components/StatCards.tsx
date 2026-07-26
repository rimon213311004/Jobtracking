'use client';

import { motion } from 'framer-motion';
import type { Stats } from '@/lib/types';
import { STATUS_META } from '@/lib/types';

interface Props {
  stats: Stats;
  active: string;
  onSelect: (status: string) => void;
}

export default function StatCards({ stats, active, onSelect }: Props) {
  const cards = [
    { key: 'all', label: 'Total', value: stats.total, color: '#60a5fa', glow: 'rgba(96,165,250,0.5)' },
    ...(Object.keys(STATUS_META) as (keyof typeof STATUS_META)[]).map((k) => ({
      key: k,
      label: STATUS_META[k].label,
      value: stats[k],
      color: STATUS_META[k].color,
      glow: STATUS_META[k].glow,
    })),
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {cards.map((card, i) => {
        const isActive = active === card.key;
        return (
          <motion.button
            key={card.key}
            onClick={() => onSelect(card.key)}
            initial={{ opacity: 0, y: 24, rotateX: -18 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ delay: i * 0.06, type: 'spring', stiffness: 130, damping: 16 }}
            whileHover={{ y: -6, rotateX: 8, rotateY: -6, scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            style={{
              transformStyle: 'preserve-3d',
              perspective: 800,
              borderColor: isActive ? card.color : 'rgba(255,255,255,0.09)',
              boxShadow: isActive
                ? `0 0 28px ${card.glow}, inset 0 1px 0 rgba(255,255,255,0.12)`
                : 'inset 0 1px 0 rgba(255,255,255,0.06)',
            }}
            className="group relative overflow-hidden rounded-2xl border bg-white/[0.04] p-4 text-left backdrop-blur-xl transition-colors"
          >
            <div
              className="absolute inset-x-0 top-0 h-px opacity-70"
              style={{ background: `linear-gradient(90deg, transparent, ${card.color}, transparent)` }}
            />
            <div
              className="absolute -right-8 -top-8 h-20 w-20 rounded-full opacity-20 blur-2xl transition-opacity group-hover:opacity-45"
              style={{ background: card.color }}
            />
            <p className="text-[11px] font-medium uppercase tracking-widest text-white/45">
              {card.label}
            </p>
            <p
              className="mt-1 text-3xl font-bold tabular-nums"
              style={{ color: card.color, textShadow: `0 0 22px ${card.glow}` }}
            >
              {card.value}
            </p>
          </motion.button>
        );
      })}
    </div>
  );
}
