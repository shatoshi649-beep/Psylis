import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Eye, EyeOff, Copy, Check, RotateCw, ShieldCheck, HelpCircle } from 'lucide-react';
import { PrepaidCard } from '../types';

interface CardVisualizerProps {
  card: PrepaidCard;
}

export default function CardVisualizer({ card }: CardVisualizerProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [showNumber, setShowNumber] = useState(true);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const formatCardNumber = (num: string, visible: boolean) => {
    const cleaned = num.replace(/\s+/g, '');
    if (!visible) {
      return '•••• •••• •••• ' + cleaned.slice(-4);
    }
    const chunks = cleaned.match(/.{1,4}/g) || [cleaned];
    return chunks.join(' ');
  };

  const handleCopy = (text: string, field: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1500);
  };

  // Determine card provider design
  const cardColorClass = "bg-[#0b0c10]/80 border border-white/15 backdrop-blur-xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)]";
  const glowAccent = "bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-[#00FF94]/20 via-blue-500/5 to-transparent";

  return (
    <div id="card-visualizer-container" className="flex flex-col items-center w-full max-w-sm mx-auto">
      {/* Perspective Container */}
      <div 
        id="card-perspective" 
        className="relative w-full h-56 cursor-pointer mb-5"
        style={{ perspective: '1000px' }}
        onClick={() => setIsFlipped(!isFlipped)}
      >
        <motion.div
          id="card-inner"
          className="relative w-full h-full duration-700 rounded-2xl select-none"
          style={{ transformStyle: 'preserve-3d' }}
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
        >
          {/* Card Front */}
          <div
            id="card-front"
            className={`absolute inset-0 w-full h-full rounded-2xl p-6 flex flex-col justify-between overflow-hidden shadow-2xl ${cardColorClass}`}
            style={{ backfaceVisibility: 'hidden' }}
          >
            {/* Gloss Overlay */}
            <div className={`absolute inset-0 ${glowAccent}`} />
            
            {/* Top row */}
            <div className="relative z-10 flex items-start justify-between">
              <div>
                <p className="text-[9px] uppercase tracking-[0.2em] text-[#00FF94] font-bold">PREPAID PLATINUM</p>
                <div className="flex items-center gap-1.5 mt-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#00FF94]" />
                  <span className="text-[9px] font-mono text-zinc-300 uppercase tracking-widest">Active & Secured</span>
                </div>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-xl font-bold tracking-widest text-white drop-shadow">
                  VISA
                </span>
                <span className="text-[8px] font-mono text-zinc-500 tracking-wider">CLASSIC</span>
              </div>
            </div>

            {/* Chip & NFC */}
            <div className="relative z-10 flex items-center justify-between -mt-2">
              <div className="w-11 h-8 rounded-md bg-gradient-to-r from-amber-200 via-yellow-200 to-amber-300 relative overflow-hidden flex items-center justify-center border border-amber-400/30">
                {/* Chip Lines */}
                <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 opacity-30 pointer-events-none">
                  {Array.from({ length: 9 }).map((_, i) => (
                    <div key={i} className="border border-zinc-900" />
                  ))}
                </div>
              </div>
              {/* NFC Contactless Symbol */}
              <svg className="w-6 h-6 text-zinc-500/80 -rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 18v2m0-6v2m0-6v2m0-6v2" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.2} d="M16.24 7.76a6 6 0 010 8.49m2.83-11.32a10 10 0 010 14.14" />
              </svg>
            </div>

            {/* Card Number */}
            <div className="relative z-10 my-1 flex items-center justify-between">
              <span className="text-lg font-mono font-medium tracking-widest text-[#00FF94] drop-shadow">
                {formatCardNumber(card.cardNumber, showNumber)}
              </span>
              <div className="flex items-center gap-1">
                <button
                  id="toggle-visibility-btn"
                  onClick={(e) => { e.stopPropagation(); setShowNumber(!showNumber); }}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition"
                  title={showNumber ? "Hide number" : "Show number"}
                >
                  {showNumber ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
                <button
                  id="copy-card-number-btn"
                  onClick={(e) => handleCopy(card.cardNumber, 'number', e)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition relative"
                  title="Copy number"
                >
                  {copiedField === 'number' ? <Check className="w-4 h-4 text-[#00FF94]" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Bottom Row: Expiry / Owner / Balance info */}
            <div className="relative z-10 flex items-end justify-between">
              <div>
                <p className="text-[8px] uppercase tracking-widest text-zinc-500 font-bold">Cardholder Name</p>
                <p className="text-xs font-semibold tracking-wide text-zinc-200 truncate max-w-[150px]">
                  {card.cardholderName}
                </p>
              </div>
              <div className="flex gap-4">
                <div>
                  <p className="text-[8px] uppercase tracking-widest text-zinc-500 font-bold">Expiry</p>
                  <p className="text-xs font-mono font-bold text-zinc-200">{card.expiryDate}</p>
                </div>
                <div>
                  <p className="text-[8px] uppercase tracking-widest text-zinc-500 font-bold">CVV</p>
                  <p className="text-xs font-mono font-bold text-zinc-200">***</p>
                </div>
              </div>
            </div>
          </div>

          {/* Card Back */}
          <div
            id="card-back"
            className={`absolute inset-0 w-full h-full rounded-2xl py-6 flex flex-col justify-between overflow-hidden shadow-2xl ${cardColorClass}`}
            style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
          >
            {/* Magnetic Strip */}
            <div className="w-full h-11 bg-zinc-950 mt-1" />

            {/* Signature Area + CVV */}
            <div className="px-6 flex items-center justify-between gap-4 mt-2">
              <div className="flex-1 h-9 bg-white/5 rounded border border-white/5 flex items-center justify-end px-3 font-medium text-xs text-zinc-400 italic tracking-widest relative">
                <span className="select-none opacity-40">Authorized Signature</span>
              </div>
              <div className="bg-[#00FF94]/10 text-[#00FF94] border border-[#00FF94]/30 font-mono font-bold text-sm px-3 py-1.5 rounded shadow-inner flex items-center gap-1">
                <span className="text-[9px] text-zinc-400 uppercase tracking-tighter">CVV</span>
                {card.cvv}
                <button
                  id="copy-cvv-btn"
                  onClick={(e) => handleCopy(card.cvv, 'cvv', e)}
                  className="ml-1.5 text-zinc-400 hover:text-white transition"
                  title="Copy CVV"
                >
                  {copiedField === 'cvv' ? <Check className="w-3.5 h-3.5 text-[#00FF94]" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Back info & hologram */}
            <div className="px-6 flex items-center justify-between text-[8px] text-zinc-500 font-mono">
              <div className="max-w-[200px] leading-relaxed">
                This card is property of node. Safe documentation and monitoring load procedures are protected in cryptographic environments.
              </div>
              {/* Fake Hologram */}
              <div className="w-7 h-7 rounded-sm bg-gradient-to-br from-blue-400 via-cyan-400 to-[#00FF94]/70 opacity-40 animate-pulse rotate-45" />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Control Info Row */}
      <div id="card-control-msg" className="flex items-center gap-2 text-[10px] text-zinc-400 bg-white/5 border border-white/10 rounded-full px-5 py-2 mt-1 uppercase tracking-wider font-mono">
        <RotateCw className="w-3.5 h-3.5 text-[#00FF94] animate-spin-slow" />
        <span>Click card to inspect <b>CVV</b> on reserve</span>
      </div>
    </div>
  );
}
