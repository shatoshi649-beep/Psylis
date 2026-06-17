import React from 'react';
import { motion } from 'motion/react';
import { Wallet, ArrowDownLeft, ArrowUpRight, TrendingUp, Shield, Layers } from 'lucide-react';
import { CardTransaction } from '../types';

interface StatsGridProps {
  transactions: CardTransaction[];
  balance: number;
}

export default function StatsGrid({ transactions, balance }: StatsGridProps) {
  // Compute totals
  const totalLoads = transactions
    .filter(t => t.type === 'load' && t.status === 'success')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalCharges = transactions
    .filter(t => t.type === 'charge' && t.status === 'success')
    .reduce((sum, t) => sum + t.amount, 0);

  const successRate = transactions.length > 0
    ? Math.round((transactions.filter(t => t.status === 'success').length / transactions.length) * 100)
    : 100;

  const loadCount = transactions.filter(t => t.type === 'load').length;
  const chargeCount = transactions.filter(t => t.type === 'charge').length;

  const statCards = [
    {
      id: "stat-balance",
      title: "Available Node Balance",
      value: `$${balance.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`,
      subtitle: "Total calculated reserve",
      icon: Wallet,
      color: "text-[#00FF94]",
      progressColor: "bg-[#00FF94]",
      bg: "from-[#00FF94]/10 via-transparent to-transparent",
    },
    {
      id: "stat-loads",
      title: "Total Loaded Reserves",
      value: `$${totalLoads.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`,
      subtitle: `${loadCount} secure load cycles`,
      icon: ArrowDownLeft,
      color: "text-blue-400",
      progressColor: "bg-blue-400",
      bg: "from-blue-500/10 via-transparent to-transparent",
    },
    {
      id: "stat-charges",
      title: "Active Core Outflows",
      value: `$${totalCharges.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`,
      subtitle: `${chargeCount} billing cycles settled`,
      icon: ArrowUpRight,
      color: "text-amber-400",
      progressColor: "bg-amber-400",
      bg: "from-amber-400/10 via-transparent to-transparent",
    },
    {
      id: "stat-security",
      title: "Ledger Record Integrity",
      value: `${successRate}%`,
      subtitle: "AES-256 integrity score",
      icon: Shield,
      color: "text-purple-400",
      progressColor: "bg-purple-500",
      bg: "from-purple-500/10 via-transparent to-transparent",
    },
  ];

  return (
    <div id="stats-grid-container" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 w-full">
      {statCards.map((card, index) => {
        const IconComponent = card.icon;
        return (
          <motion.div
            key={card.id}
            id={card.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.05 }}
            className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl transition-all duration-300 hover:border-[#00FF94]/30 hover:shadow-[0_0_25px_rgba(0,255,148,0.05)]"
          >
            {/* Background Gradient Pulse Accent */}
            <div className={`absolute inset-0 bg-gradient-to-tr ${card.bg} pointer-events-none opacity-40`} />

            <div className="relative z-10 flex items-start justify-between">
              <div className="space-y-1.5">
                <span className="text-[9px] uppercase tracking-[0.2em] text-zinc-400 font-bold block opacity-75">
                  {card.title}
                </span>
                <h3 className="text-3xl font-light text-white tracking-tight font-sans">
                  {card.value}
                </h3>
                <p className="text-[11px] text-zinc-400 font-mono">
                  {card.subtitle}
                </p>
              </div>
              <div id={`icon-${card.id}`} className={`p-2.5 rounded-xl bg-white/5 border border-white/10 ${card.color}`}>
                <IconComponent className="w-4 h-4" />
              </div>
            </div>

            {/* Minor decorative status line */}
            <div className="mt-5 w-full bg-white/5 h-[3px] rounded-full overflow-hidden">
              <div 
                className={`h-full ${card.progressColor}`}
                style={{ width: card.id === 'stat-security' ? `${successRate}%` : '100%' }}
              />
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
