import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, CreditCard, ShieldAlert, Key, ClipboardList, Info, HelpCircle } from 'lucide-react';
import { CardTransaction } from '../types';

interface TransferFormProps {
  onAddTransaction: (newTx: Omit<CardTransaction, 'id' | 'timestamp'>) => void;
  currentCardNumber: string;
}

export default function TransferForm({ onAddTransaction, currentCardNumber }: TransferFormProps) {
  const formatCardNumSpaces = (val: string) => {
    return val.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const [cardNumber, setCardNumber] = useState(formatCardNumSpaces(currentCardNumber));
  const [cardholderName, setCardholderName] = useState('John Doe');
  const [expiryDate, setExpiryDate] = useState('05/31');
  const [cvv, setCvv] = useState('466');
  const [amount, setAmount] = useState('250000');
  const [type, setType] = useState<'load' | 'charge'>('load');
  const [status, setStatus] = useState<'success' | 'pending' | 'failed'>('success');
  const [apiKeyRef, setApiKeyRef] = useState('AQ.Ab8RN6L0iGp7kFW-4pb237NBTsVaGPHcfufemGXiAPbl0rNGuAapi');
  const [description, setDescription] = useState('Success transfer recorded.');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [successAnimation, setSuccessAnimation] = useState(false);

  // Synchronize when currentCardNumber changes from props
  React.useEffect(() => {
    setCardNumber(formatCardNumSpaces(currentCardNumber));
  }, [currentCardNumber]);

  // Format Card Number (16 digits with spaces)
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value.replace(/\D/g, '').slice(0, 16);
    const formatted = rawVal.replace(/(\d{4})(?=\d)/g, '$1 ');
    setCardNumber(formatted);
  };

  // Format Expiry Date (MM/YY)
  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let rawVal = e.target.value.replace(/\D/g, '').slice(0, 4);
    if (rawVal.length >= 3) {
      rawVal = rawVal.slice(0, 2) + '/' + rawVal.slice(2);
    }
    setExpiryDate(rawVal);
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    const rawCardNum = cardNumber.replace(/\D/g, '');
    if (rawCardNum.length < 15) {
      newErrors.cardNumber = 'Enter a valid 15 or 16-digit card number';
    }
    if (!cardholderName.trim()) {
      newErrors.cardholderName = 'Cardholder name is required';
    }
    if (!/^\d{2}\/\d{2}$/.test(expiryDate)) {
      newErrors.expiryDate = 'Use MM/YY format';
    } else {
      const [month, year] = expiryDate.split('/').map(Number);
      if (month < 1 || month > 12) {
        newErrors.expiryDate = 'Month must be 01 - 12';
      }
    }
    if (cvv.length < 3) {
      newErrors.cvv = 'CVV must be 3 or 4 digits';
    }
    const amtNum = parseFloat(amount);
    if (isNaN(amtNum) || amtNum <= 0) {
      newErrors.amount = 'Amount must be greater than 0';
    }
    if (!description.trim()) {
      newErrors.description = 'Description is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    onAddTransaction({
      cardNumber: cardNumber.replace(/\D/g, ''),
      cardholderName,
      expiryDate,
      cvv,
      amount: parseFloat(amount),
      type,
      status,
      apiKeyRef: apiKeyRef.trim() || undefined,
      description,
    });

    // Trigger local success celebration state
    setSuccessAnimation(true);
    setTimeout(() => {
      setSuccessAnimation(false);
    }, 3000);
  };

  // Autofill static initial data reference
  const handleAutofillOriginalStr = () => {
    setCardNumber(formatCardNumSpaces('4631000029513396'));
    setCardholderName('John Doe');
    setExpiryDate('05/31');
    setCvv('466');
    setAmount('250000');
    setType('load');
    setStatus('success');
    setApiKeyRef('AQ.Ab8RN6L0iGp7kFW-4pb237NBTsVaGPHcfufemGXiAPbl0rNGuAapi');
    setDescription('Success transfer recorded.');
    setErrors({});
  };

  return (
    <div id="transfer-form-main" className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-xl relative overflow-hidden flex flex-col justify-between h-full shadow-2xl">
      
      {/* Decorative accent background glows */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-[#00FF94]/5 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-blue-500/5 rounded-full blur-2xl pointer-events-none" />

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div>
            <h3 className="text-xs uppercase tracking-[0.2em] font-semibold text-zinc-300 flex items-center gap-1.5">
              <ClipboardList className="w-4 h-4 text-[#00FF94]" />
              Document Card Transfer
            </h3>
            <p className="text-[11px] text-zinc-500 font-mono mt-0.5">Record a load or charge flow in the active node ledger.</p>
          </div>
          <button
            id="autofill-original-btn"
            type="button"
            onClick={handleAutofillOriginalStr}
            className="text-[9px] uppercase tracking-widest bg-white/5 border border-white/10 text-zinc-400 hover:text-white hover:border-[#00FF94]/30 px-3 py-1.5 rounded-full font-mono font-bold transition duration-300"
            title="Autofill original card instruction values"
          >
            Autofill Original Data
          </button>
        </div>

        {/* Amount & Type Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div id="form-group-amount">
            <label className="block text-[9px] font-bold text-zinc-500 uppercase tracking-[0.2em] mb-1">
              Amount ($)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-zinc-500 text-xs font-semibold font-mono">$</span>
              <input
                id="amount-input"
                type="number"
                step="any"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="250000"
                className="w-full bg-white/5 border border-white/10 rounded-lg pl-7 pr-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-[#00FF94]/50 focus:ring-1 focus:ring-[#00FF94]/50 transition"
              />
            </div>
            {errors.amount && <p className="text-[10px] text-red-400 mt-1">{errors.amount}</p>}
          </div>

          <div id="form-group-type">
            <label className="block text-[9px] font-bold text-zinc-500 uppercase tracking-[0.2em] mb-1">
              Transfer Direction
            </label>
            <select
              id="type-select"
              value={type}
              onChange={(e) => setType(e.target.value as 'load' | 'charge')}
              className="w-full bg-[#0d0e12] border border-white/10 rounded-lg px-3 py-2 text-sm text-zinc-300 focus:outline-none focus:border-[#00FF94]/50 transition"
            >
              <option value="load">Load (Inflow / Deposit)</option>
              <option value="charge">Charge (Outflow / Charge)</option>
            </select>
          </div>
        </div>

        {/* Card Number & Cardholder Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div id="form-group-card-number">
            <label className="block text-[9px] font-bold text-zinc-500 uppercase tracking-[0.2em] mb-1">
              Card Number (16 digits)
            </label>
            <input
              id="card-number-input"
              type="text"
              pattern="[0-9]*"
              inputMode="numeric"
              value={cardNumber}
              onChange={handleCardNumberChange}
              placeholder="4631000029513396"
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm font-mono text-white focus:outline-none focus:border-[#00FF94]/50 focus:ring-1 focus:ring-[#00FF94]/50 transition"
            />
            {errors.cardNumber && <p className="text-[10px] text-red-400 mt-1">{errors.cardNumber}</p>}
          </div>

          <div id="form-group-owner">
            <label className="block text-[9px] font-bold text-zinc-500 uppercase tracking-[0.2em] mb-1">
              Cardholder Name
            </label>
            <input
              id="owner-input"
              type="text"
              value={cardholderName}
              onChange={(e) => setCardholderName(e.target.value)}
              placeholder="John Doe"
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm text-zinc-300 focus:outline-none focus:border-[#00FF94]/50 focus:ring-1 focus:ring-[#00FF94]/50 transition"
            />
            {errors.cardholderName && <p className="text-[10px] text-red-400 mt-1">{errors.cardholderName}</p>}
          </div>
        </div>

        {/* Expiry, CVV & Status Grid */}
        <div className="grid grid-cols-3 gap-3">
          <div id="form-group-expiry">
            <label className="block text-[9px] font-bold text-zinc-500 uppercase tracking-[0.2em] mb-1">
              Expiry
            </label>
            <input
              id="expiry-input"
              type="text"
              placeholder="05/31"
              value={expiryDate}
              onChange={handleExpiryChange}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm font-mono text-white text-center focus:outline-none focus:border-[#00FF94]/50 focus:ring-1 focus:ring-[#00FF94]/50 transition"
            />
            {errors.expiryDate && <p className="text-[10px] text-red-400 mt-1">{errors.expiryDate}</p>}
          </div>

          <div id="form-group-cvv">
            <label className="block text-[9px] font-bold text-zinc-500 uppercase tracking-[0.2em] mb-1">
              CVV
            </label>
            <input
              id="cvv-input"
              type="password"
              placeholder="466"
              maxLength={4}
              value={cvv}
              onChange={(e) => setCvv(e.target.value.replace(/\D/g, ''))}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm font-mono text-white text-center focus:outline-none focus:border-[#00FF94]/50 focus:ring-1 focus:ring-[#00FF94]/50 transition"
            />
            {errors.cvv && <p className="text-[10px] text-red-400 mt-1">{errors.cvv}</p>}
          </div>

          <div id="form-group-status">
            <label className="block text-[9px] font-bold text-zinc-500 uppercase tracking-[0.2em] mb-1">
              Test Status
            </label>
            <select
              id="status-select"
              value={status}
              onChange={(e) => setStatus(e.target.value as 'success' | 'pending' | 'failed')}
              className="w-full bg-[#0d0e12] border border-white/10 rounded-lg px-2 py-2 text-xs text-zinc-300 focus:outline-none focus:border-[#00FF94]/50 transition"
            >
              <option value="success" className="text-[#00FF94]">Success</option>
              <option value="pending" className="text-amber-400">Pending</option>
              <option value="failed" className="text-red-400">Failed</option>
            </select>
          </div>
        </div>

        {/* API Key Ref Reference (Original input content payload) */}
        <div id="form-group-apikey">
          <label className="block text-[9px] font-bold text-zinc-500 uppercase tracking-[0.2em] mb-1 flex items-center gap-1">
            <Key className="w-3 h-3 text-zinc-500" />
            Security / Origin Key (Metadata)
          </label>
          <input
            id="apikey-input"
            type="text"
            value={apiKeyRef}
            onChange={(e) => setApiKeyRef(e.target.value)}
            placeholder="AQ.Ab8RN6L0iGp7kFW-..."
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs font-mono text-zinc-400 focus:outline-none focus:border-[#00FF94]/50 focus:ring-1 focus:ring-[#00FF94]/50 transition truncate"
          />
        </div>

        {/* Narrative Description / Memo */}
        <div id="form-group-description">
          <label className="block text-[9px] font-bold text-zinc-500 uppercase tracking-[0.2em] mb-1">
            Transfer Memo / Status Log Line
          </label>
          <input
            id="description-input"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Information pr. Sucess transfer recorded."
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm text-zinc-300 focus:outline-none focus:border-[#00FF94]/50 focus:ring-1 focus:ring-[#00FF94]/50 transition"
          />
          {errors.description && <p className="text-[10px] text-red-400 mt-1">{errors.description}</p>}
        </div>

        {/* Submit Button */}
        <div className="pt-3">
          <button
            id="submit-record-btn"
            type="submit"
            className="w-full bg-[#00FF94] text-[#050505] font-bold px-4 py-3 rounded-full hover:bg-emerald-400 transition-all uppercase tracking-widest text-xs shadow-[0_0_20px_rgba(0,255,148,0.3)] hover:shadow-[0_0_30px_rgba(0,255,148,0.5)] active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#050505] stroke-[3]" />
            Commit Transfer to Ledger
          </button>
        </div>
      </form>

      {/* Success Animation Overlay Banner matching full theme design */}
      <AnimatePresence>
        {successAnimation && (
          <motion.div
            id="success-toast-overlay"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="absolute inset-0 bg-black/95 flex flex-col items-center justify-center text-center p-6 z-20 rounded-2xl border-2 border-[#00FF94] shadow-[0_0_50px_rgba(0,255,148,0.2)]"
          >
            <div className="relative">
              <div className="w-20 h-20 rounded-full border-2 border-[#00FF94] mb-6 shadow-[0_0_35px_rgba(0,255,148,0.4)] flex items-center justify-center text-[#00FF94]">
                <svg className="w-10 h-10 text-[#00FF94]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div className="absolute top-0 right-0 w-3 h-3 bg-[#00FF94] rounded-full animate-ping" />
            </div>
            <h4 className="text-xl font-light text-white tracking-tight mb-1">
              Information Processed
            </h4>
            <p className="text-[#00FF94] uppercase tracking-[0.2em] text-xs font-bold">
              Success transfer recorded
            </p>
            <p className="text-[10px] text-zinc-500 mt-4 font-mono uppercase tracking-widest">
              Secured under protocol: AES-256-GCM
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
