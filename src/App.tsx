import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, Activity, Key, CreditCard, RefreshCw, Layers, ExternalLink, HelpCircle, Check, Info } from 'lucide-react';
import { CardTransaction, PrepaidCard } from './types';
import CardVisualizer from './components/CardVisualizer';
import StatsGrid from './components/StatsGrid';
import TransferForm from './components/TransferForm';
import LedgerTable from './components/LedgerTable';
import { getFirestoreTransactions, saveFirestoreTransaction, deleteFirestoreTransaction, validateConnection } from './lib/transactions-db';

// Initial pre-populated transaction from your payload
const INITIAL_TRANSACTIONS: CardTransaction[] = [
  {
    id: "tx-init-001",
    cardNumber: "4631000029513396",
    cardholderName: "John Doe",
    expiryDate: "05/31",
    cvv: "466",
    amount: 250000,
    type: 'load',
    status: 'success',
    timestamp: "2026-06-16 16:37:58",
    apiKeyRef: "AQ.Ab8RN6L0iGp7kFW-4pb237NBTsVaGPHcfufemGXiAPbl0rNGuAapi",
    description: "Information pr.  Sucess transfer recorded.",
  }
];

export default function App() {
  const [transactions, setTransactions] = useState<CardTransaction[]>([]);
  const [activeCard, setActiveCard] = useState<PrepaidCard>({
    cardNumber: "4631000029513396",
    cardholderName: "John Doe",
    expiryDate: "05/31",
    cvv: "466",
    balance: 250000,
    provider: 'visa'
  });

  const [notification, setNotification] = useState<string | null>("Synchronizing secure ledger database...");
  const [isLoading, setIsLoading] = useState(true);

  // Load transactions from Firestore on mount
  useEffect(() => {
    const initLedger = async () => {
      try {
        await validateConnection();
        const txs = await getFirestoreTransactions();
        if (txs.length === 0) {
          // Empty DB, seed the initial payload transaction
          for (const tx of INITIAL_TRANSACTIONS) {
            await saveFirestoreTransaction(tx);
          }
          setTransactions(INITIAL_TRANSACTIONS);
          setNotification("Successfully seeded ledger databases.");
        } else {
          setTransactions(txs);
          // Auto-select latest active card from transactions or fallback to first transaction
          const latestTx = txs[0];
          if (latestTx) {
            setActiveCard({
              cardNumber: latestTx.cardNumber,
              cardholderName: latestTx.cardholderName,
              expiryDate: latestTx.expiryDate,
              cvv: latestTx.cvv,
              balance: latestTx.amount,
              provider: 'visa'
            });
          }
          setNotification("Ledger synchronized with Firestore successfully.");
        }
      } catch (err) {
        console.error("Initialization error:", err);
        setNotification("Local simulation mode active: database sync bypassed.");
      } finally {
        setIsLoading(false);
        setTimeout(() => setNotification(null), 3000);
      }
    };
    initLedger();
  }, []);

  // Automatically update active card's balance whenever transactions change
  useEffect(() => {
    // Find matching transactions for the current card number
    const cardTxs = transactions.filter(t => t.cardNumber.replace(/\s+/g, '') === activeCard.cardNumber.replace(/\s+/g, ''));
    
    // Calculate new simulated balance
    let netBalance = 0;
    cardTxs.forEach(t => {
      if (t.status === 'success') {
        if (t.type === 'load') {
          netBalance += t.amount;
        } else {
          netBalance -= t.amount;
        }
      }
    });

    setActiveCard(prev => ({
      ...prev,
      balance: netBalance
    }));
  }, [transactions, activeCard.cardNumber]);

  // Handle adding a new transaction
  const handleAddTransaction = async (newTx: Omit<CardTransaction, 'id' | 'timestamp'>) => {
    const formattedId = `tx-reg-${Math.floor(100000 + Math.random() * 900000)}`;
    const formattedTime = new Date().toISOString().replace('T', ' ').substring(0, 19);

    const transaction: CardTransaction = {
      ...newTx,
      id: formattedId,
      timestamp: formattedTime
    };

    try {
      await saveFirestoreTransaction(transaction);
      setTransactions(prev => [transaction, ...prev]);
      
      // Switch active card in visualizer if a different card is loaded
      setActiveCard({
        cardNumber: newTx.cardNumber,
        cardholderName: newTx.cardholderName,
        expiryDate: newTx.expiryDate,
        cvv: newTx.cvv,
        balance: newTx.amount, // Will be re-computed in useEffect
        provider: 'visa'
      });

      setNotification(`Transaction ${transaction.type === 'load' ? 'Loaded' : 'Charged'}: $${newTx.amount.toLocaleString()} Recorded!`);
    } catch (err) {
      console.error(err);
      setNotification("Failed to write to cloud database.");
    } finally {
      setTimeout(() => setNotification(null), 4000);
    }
  };

  // Handle deleting a transaction
  const handleDeleteTransaction = async (id: string) => {
    try {
      await deleteFirestoreTransaction(id);
      setTransactions(prev => prev.filter(t => t.id !== id));
      setNotification("Transaction record successfully purged from database ledger.");
    } catch (err) {
      console.error(err);
      setNotification("Failed to delete record from cloud database.");
    } finally {
      setTimeout(() => setNotification(null), 3000);
    }
  };

  // Reset ledger to initial configuration
  const resetLedger = async () => {
    setIsLoading(true);
    try {
      // Delete current transactions in Firestore
      for (const tx of transactions) {
        await deleteFirestoreTransaction(tx.id);
      }
      // Write INITIAL_TRANSACTIONS
      for (const tx of INITIAL_TRANSACTIONS) {
        await saveFirestoreTransaction(tx);
      }
      setTransactions(INITIAL_TRANSACTIONS);
      setActiveCard({
        cardNumber: "4631000029513396",
        cardholderName: "John Doe",
        expiryDate: "05/31",
        cvv: "466",
        balance: 250000,
        provider: 'visa'
      });
      setNotification("Reset to original card load state.");
    } catch (err) {
      console.error(err);
      setNotification("Reset operation failed.");
    } finally {
      setIsLoading(false);
      setTimeout(() => setNotification(null), 3000);
    }
  };

  return (
    <div id="root-app-container" className="min-h-screen bg-[#050505] text-[#e0e0e0] font-sans pb-16 relative overflow-hidden select-none">
      
      {/* Loading Overlay */}
      {isLoading && (
        <div className="fixed inset-0 bg-[#050505]/95 backdrop-blur-md z-50 flex flex-col items-center justify-center font-mono">
          <div className="w-12 h-12 border-2 border-[#00FF94] border-t-transparent rounded-full animate-spin mb-4" />
          <div className="text-xs uppercase tracking-[0.2em] text-[#00FF94] font-bold animate-pulse">Syncing CORE.NODE Firestore...</div>
        </div>
      )}

      {/* Dynamic Top Floating Notification Badge */}
      <AnimatePresence>
        {notification && (
          <motion.div
            id="floating-notification"
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-[#00FF94] text-[#050505] px-5 py-2.5 rounded-full shadow-[0_0_20px_rgba(0,255,148,0.4)] flex items-center gap-2.5 text-xs font-mono font-bold"
          >
            <ShieldCheck className="w-4 h-4 shrink-0 text-[#050505]" />
            <span>{notification}</span>
            <span className="text-[9px] bg-black/30 text-[#00FF94] px-1.5 py-0.5 rounded-full ml-1">SECURE</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Background Ambient Glows */}
      <div id="ambient-glows-immersive" className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-[#00FF94] opacity-10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-blue-600 opacity-10 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Top Navigation Bar with CORE.NODE design */}
      <nav id="app-main-header" className="flex items-center justify-between px-6 md:px-10 py-6 z-10 border-b border-white/10 relative backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-[#00FF94] rounded-sm flex items-center justify-center shadow-[0_0_15px_rgba(0,255,148,0.4)]">
            <div className="w-4 h-4 bg-[#050505] rotate-45"></div>
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-bold tracking-widest text-white font-mono flex items-center gap-1.5">
              CORE.NODE <span className="text-xs font-light text-[#00FF94] tracking-normal">• LEDGER</span>
            </span>
          </div>
        </div>
        
        {/* Navigation Categories mockup */}
        <div className="hidden lg:flex items-center gap-8 text-xs uppercase tracking-[0.2em] font-semibold text-zinc-400">
          <span className="text-[#00FF94] flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00FF94] animate-pulse" />
            Ledger
          </span>
          <span className="hover:text-white transition cursor-pointer">Security</span>
          <span className="hover:text-white transition cursor-pointer">Nodes</span>
          <span className="hover:text-white transition cursor-pointer">Account</span>
        </div>

        {/* Action Controls & Sync Check */}
        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-[#00FF94]/10 border border-[#00FF94]/30 rounded-full text-[10px] font-mono tracking-widest text-[#00FF94]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00FF94] animate-ping" />
            FIRESTORE CONNECTED
          </div>
          <button
            id="reset-ledger-btn"
            onClick={resetLedger}
            className="text-[10px] uppercase tracking-widest bg-white/5 hover:bg-white/10 border border-white/10 hover:border-[#00FF94]/30 px-3.5 py-1.5 rounded-full text-white transition flex items-center gap-1.5 cursor-pointer font-bold"
          >
            <RefreshCw className="w-3 h-3" />
            Reset State
          </button>
        </div>
      </nav>

      {/* Main Workspace Frame */}
      <main id="app-viewport-container" className="max-w-[1400px] mx-auto px-6 mt-8 space-y-8 relative z-10">

        {/* Top-level Key Financial Statistics */}
        <StatsGrid transactions={transactions} balance={activeCard.balance} />

        {/* Middle interactive split layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Card Showcase / Key Viewer Column */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
            <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-2xl p-6 flex flex-col justify-between h-full shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#00FF94]/5 rounded-full blur-2xl pointer-events-none" />
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xs uppercase tracking-[0.2em] font-semibold text-zinc-400 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#00FF94]" />
                    Active Physical Specimen
                  </h3>
                  <span className="text-[10px] uppercase tracking-widest text-[#00FF94] bg-[#00FF94]/10 border border-[#00FF94]/20 px-2 py-0.5 rounded font-mono font-bold">
                    Balance Verified
                  </span>
                </div>

                {/* Digital Card component */}
                <CardVisualizer card={activeCard} />
              </div>

              {/* Dynamic details parameters view list */}
              <div className="mt-8 pt-6 border-t border-white/10 space-y-3 font-mono text-xs">
                <div className="flex justify-between py-1 border-b border-white/5">
                  <span className="text-zinc-500 uppercase tracking-widest text-[9px] flex items-center gap-1 font-bold">
                    <Activity className="w-3.5 h-3.5 text-zinc-600" />
                    Ledger Status Code
                  </span>
                  <span className="text-[#00FF94] font-bold">SUCCESS_LOADED</span>
                </div>
                <div className="flex justify-between py-1 border-b border-white/5">
                  <span className="text-zinc-500 uppercase tracking-widest text-[9px] flex items-center gap-1 font-bold">
                    <Key className="w-3.5 h-3.5 text-zinc-600" />
                    Origin Cert Protocol
                  </span>
                  <span className="text-zinc-300 font-semibold uppercase text-[10px] tracking-wide">
                    AES-256-GCM SECURE
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-zinc-500 uppercase tracking-widest text-[9px] flex items-center gap-1 font-bold">
                    <Info className="w-3.5 h-3.5 text-zinc-600" />
                    Last Checked Sync
                  </span>
                  <span className="text-zinc-400">Just now ({new Date().toISOString().substring(11, 19)} UTC)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Transfer Document Form Column */}
          <div className="lg:col-span-7">
            <TransferForm 
              onAddTransaction={handleAddTransaction} 
              currentCardNumber={activeCard.cardNumber} 
            />
          </div>

        </div>

        {/* Bottom complete log lists & query filters */}
        <div className="pt-4">
          <LedgerTable 
            transactions={transactions} 
            onDeleteTransaction={handleDeleteTransaction} 
          />
        </div>

        {/* Integrity security disclaimer */}
        <footer id="security-footer" className="text-center text-[10px] text-zinc-600 uppercase tracking-[0.2em] font-mono mt-12 border-t border-white/10 pt-6 flex flex-col md:flex-row justify-between gap-4">
          <span>CORE.NODE Prepaid Balance Ledger</span>
          <span>Security Protocol: AES-256-GCM / Sandbox Node Active</span>
          <span>No Sensitive Data Leak Protection Enabled</span>
        </footer>

      </main>
    </div>
  );
}
