import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, ArrowDownLeft, ArrowUpRight, Copy, Check, Download, Layers, ShieldCheck, Eye, Trash2, Calendar } from 'lucide-react';
import { CardTransaction } from '../types';

interface LedgerTableProps {
  transactions: CardTransaction[];
  onDeleteTransaction?: (id: string) => void;
}

export default function LedgerTable({ transactions, onDeleteTransaction }: LedgerTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'success' | 'pending' | 'failed'>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'load' | 'charge'>('all');
  const [selectedTx, setSelectedTx] = useState<CardTransaction | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Format Card Number (Truncated or Chunked)
  const formatCardNumShort = (num: string) => {
    const clean = num.replace(/\s+/g, '');
    return `•••• ${clean.slice(-4)}`;
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1000);
  };

  // Filter logic
  const filteredTransactions = transactions.filter(t => {
    const matchesSearch = 
      t.cardNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.cardholderName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (t.apiKeyRef && t.apiKeyRef.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
    const matchesType = typeFilter === 'all' || t.type === typeFilter;

    return matchesSearch && matchesStatus && matchesType;
  });

  // Export handlers
  const exportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(transactions, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `card_ledger_export_${new Date().toISOString().slice(0,10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div id="ledger-table-main" className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-xl shadow-2xl relative overflow-hidden">
      
      {/* Absolute background accent glows */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-[#00FF94]/5 rounded-full blur-2xl pointer-events-none" />

      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 relative z-10">
        <div>
          <h3 className="text-xs uppercase tracking-[0.2em] font-bold text-zinc-300 flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-[#00FF94]" />
            Transaction Log & Audit Ledger
          </h3>
          <p className="text-[11px] text-zinc-500 mt-0.5">Live records of all registered prepaid balance flows.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            id="export-json-btn"
            onClick={exportJSON}
            className="text-[10px] uppercase tracking-widest bg-white/5 hover:bg-white/10 border border-white/10 hover:border-[#00FF94]/30 px-4 py-2 rounded-full text-white transition flex items-center gap-1.5 cursor-pointer font-bold"
          >
            <Download className="w-3.5 h-3.5 text-[#00FF94]" />
            Export JSON
          </button>
        </div>
      </div>

      {/* Query Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6 relative z-10">
        {/* Search */}
        <div id="search-input-wrapper" className="relative">
          <Search className="w-4 h-4 absolute left-3 top-3 text-zinc-500" />
          <input
            id="ledger-search"
            type="text"
            placeholder="Search card, name, memo..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-lg pl-9 pr-3 py-2 text-sm text-zinc-300 focus:outline-none focus:border-[#00FF94]/50 focus:ring-1 focus:ring-[#00FF94]/50 transition"
          />
        </div>

        {/* Status Filter */}
        <div id="status-filter-wrapper">
          <select
            id="ledger-status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="w-full bg-[#0d0e12] border border-white/10 rounded-lg px-3 py-2 text-sm text-zinc-300 focus:outline-none focus:border-[#00FF94]/50 transition"
          >
            <option value="all">All Verification Statuses</option>
            <option value="success">Success</option>
            <option value="pending">Pending Verification</option>
            <option value="failed">Rejected/Failed</option>
          </select>
        </div>

        {/* Type Filter */}
        <div id="type-filter-wrapper">
          <select
            id="ledger-type-filter"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as any)}
            className="w-full bg-[#0d0e12] border border-white/10 rounded-lg px-3 py-2 text-sm text-zinc-300 focus:outline-none focus:border-[#00FF94]/50 transition"
          >
            <option value="all">All Directions (deposits & outflows)</option>
            <option value="load">Loads (Inflow Only)</option>
            <option value="charge">Charges (Outflow Only)</option>
          </select>
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto border border-white/10 rounded-xl relative z-10">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-white/[0.02] text-[9px] uppercase tracking-[0.15em] text-zinc-400 font-bold border-b border-white/10">
              <th className="px-4 py-3.5">Card Ref</th>
              <th className="px-4 py-3.5">Cardholder</th>
              <th className="px-4 py-3.5">Timestamp</th>
              <th className="px-4 py-3.5">Type</th>
              <th className="px-4 py-3.5">Amount</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-sm font-mono text-zinc-300">
            {filteredTransactions.length === 0 ? (
              <tr id="empty-ledger-row">
                <td colSpan={7} className="px-4 py-8 text-center text-zinc-500 text-xs">
                  No transaction records matched the selected query parameters.
                </td>
              </tr>
            ) : (
              filteredTransactions.map((tx) => (
                <tr 
                  key={tx.id} 
                  id={`row-${tx.id}`}
                  className="hover:bg-white/[0.03] transition cursor-pointer"
                  onClick={() => setSelectedTx(tx)}
                >
                  <td className="px-4 py-3 text-xs text-white flex items-center gap-1.5">
                    <span className="font-semibold text-zinc-300">
                      {formatCardNumShort(tx.cardNumber)}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopy(tx.cardNumber, `num-${tx.id}`);
                      }}
                      className="text-zinc-600 hover:text-[#00FF94] transition"
                    >
                      {copiedId === `num-${tx.id}` ? <Check className="w-3.5 h-3.5 text-[#00FF94]" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </td>
                  <td className="px-4 py-3 font-sans max-w-[120px] truncate text-zinc-200">
                    {tx.cardholderName}
                  </td>
                  <td className="px-4 py-3 text-xs text-zinc-400 font-sans">
                    {tx.timestamp}
                  </td>
                  <td className="px-4 py-3">
                    {tx.type === 'load' ? (
                      <span className="flex items-center gap-1 text-xs text-blue-400 font-semibold tracking-wide">
                        <ArrowDownLeft className="w-3.5 h-3.5" />
                        LOAD
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs text-amber-500 font-semibold tracking-wide">
                        <ArrowUpRight className="w-3.5 h-3.5" />
                        CHARGE
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 font-bold text-white">
                    ${tx.amount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                  </td>
                  <td className="px-4 py-3">
                    {tx.status === 'success' ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#00FF94]/10 text-[#00FF94] border border-[#00FF94]/20 uppercase tracking-widest">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#00FF94]" />
                        Success
                      </span>
                    ) : tx.status === 'pending' ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 uppercase tracking-widest">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                        Pending
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-500/10 text-red-400 border border-red-500/20 uppercase tracking-widest">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
                        Failed
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => setSelectedTx(tx)}
                        className="p-1.5 text-zinc-400 hover:text-[#00FF94] hover:bg-white/5 rounded transition"
                        title="View Full Ledger Data"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {onDeleteTransaction && (
                        <button
                          onClick={() => onDeleteTransaction(tx.id)}
                          className="p-1.5 text-zinc-500 hover:text-red-400 hover:bg-white/5 rounded transition"
                          title="Delete Record"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Transaction Inspection Modal Drawer overlay */}
      <AnimatePresence>
        {selectedTx && (
          <motion.div
            id="tx-details-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50"
            onClick={() => setSelectedTx(null)}
          >
            <motion.div
              id="tx-details-modal"
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#0b0c10]/95 border-2 border-white/10 w-full max-w-lg rounded-2xl p-6 shadow-2xl relative overflow-hidden backdrop-blur-xl"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#00FF94]/5 rounded-full blur-2xl pointer-events-none" />
              
              <div className="flex justify-between items-start pb-4 border-b border-white/10">
                <div>
                  <span className="text-[9px] bg-white/5 font-mono px-2 py-0.5 rounded text-zinc-400 border border-white/5 tracking-wider uppercase font-semibold">
                    ID: {selectedTx.id}
                  </span>
                  <h3 className="text-xl font-light text-white mt-1">
                    Receipt Ledger Details
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedTx(null)}
                  className="text-[10px] uppercase tracking-widest font-bold text-zinc-400 hover:text-white px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 transition"
                >
                  Close
                </button>
              </div>

              {/* Grid content detailing */}
              <div className="mt-6 space-y-4 font-sans text-sm">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Holder Name</p>
                    <p className="text-zinc-200 font-semibold mt-1">{selectedTx.cardholderName}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Card number</p>
                    <p className="text-zinc-200 font-mono text-xs mt-1">{selectedTx.cardNumber}</p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Expiry Date</p>
                    <p className="text-zinc-200 font-mono mt-1">{selectedTx.expiryDate}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">CVV Verification</p>
                    <p className="text-zinc-200 font-mono mt-1">••• ({selectedTx.cvv})</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Amount Value</p>
                    <p className="text-[#00FF94] font-mono font-bold mt-1">${selectedTx.amount.toLocaleString()}</p>
                  </div>
                </div>

                <div>
                  <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-1">Verification Key Reference</p>
                  <p className="text-zinc-400 font-mono text-xs bg-white/5 rounded p-3 border border-white/10 break-all select-all flex items-center justify-between">
                    <span>{selectedTx.apiKeyRef || 'N/A: Standard Direct Load'}</span>
                    {selectedTx.apiKeyRef && (
                      <button
                        onClick={() => handleCopy(selectedTx.apiKeyRef!, 'api-ref')}
                        className="text-zinc-500 hover:text-white ml-2 transition shrink-0"
                      >
                        {copiedId === 'api-ref' ? <Check className="w-3.5 h-3.5 text-[#00FF94]" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    )}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-1">System Memo Narrative</p>
                  <div className="text-[#00FF94] font-mono bg-[#00FF94]/5 border border-[#00FF94]/20 rounded p-3.5 text-xs flex items-center justify-between">
                    <span>{selectedTx.description}</span>
                    <span className="text-[9px] text-[#00FF94] bg-[#00FF94]/10 border border-[#00FF94]/20 px-1.5 py-0.5 rounded font-bold uppercase shrink-0 ml-4">
                      VERIFIED
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 text-[11px] text-zinc-500 font-mono uppercase tracking-widest">
                  <Calendar className="w-3.5 h-3.5 text-[#00FF94]" />
                  <span>Logged at: {selectedTx.timestamp}</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
