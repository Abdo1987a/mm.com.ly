import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Menu, Bell, User as UserIcon, Search, Link2, Plus, X, Landmark, Wallet, Sun, Moon, ShieldAlert, Check } from 'lucide-react';
import { FinancialTransaction, Treasury, User } from '../types';
import { motion, AnimatePresence } from 'motion/react';

function classNames(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(' ');
}

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: any) => void;
  unlinkedTransactions?: FinancialTransaction[];
  treasuries?: Treasury[];
  onLinkTransaction?: (txId: string, treasuryId: string) => void;
  isDarkMode?: boolean;
  onToggleDarkMode?: () => void;
  activities?: any[];
  selectedActivityId?: string;
  onSelectActivity?: (id: string) => void;
  currentUser?: User | null;
  setCurrentUser?: (user: User) => void;
  users?: User[];
}

export function Layout({ 
  children, 
  activeTab, 
  setActiveTab, 
  unlinkedTransactions = [], 
  treasuries = [],
  onLinkTransaction,
  isDarkMode = false,
  onToggleDarkMode,
  activities = [],
  selectedActivityId = 'all',
  onSelectActivity,
  currentUser,
  setCurrentUser,
  users = []
}: LayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserSwitcher, setShowUserSwitcher] = useState(false);
  const [linkingTxId, setLinkingTxId] = useState<string | null>(null);

  const pendingCount = unlinkedTransactions.length;

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-gray-150 overflow-hidden">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isOpen={isSidebarOpen} 
        setIsOpen={setIsSidebarOpen} 
        isDarkMode={isDarkMode}
        currentUser={currentUser}
      />
      
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <header className={classNames(
          "h-16 px-6 flex items-center justify-between sticky top-0 z-30 transition-all",
          isDarkMode 
            ? "bg-slate-900 border-b border-slate-805 text-white" 
            : "bg-[#453582] border-b border-[#3a2c70] text-white shadow-md"
        )}>
          <div className="flex items-center gap-4 flex-1">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className={classNames(
                "p-2 rounded-lg lg:hidden transition-colors",
                isDarkMode 
                  ? "hover:bg-slate-800 text-gray-400" 
                  : "hover:bg-white/10 text-[#e2e5f0]"
              )}
            >
              <Menu size={20} />
            </button>
            
            <div className={classNames(
              "hidden lg:flex items-center rounded-full px-4 py-1.5 gap-2 w-64 text-right transition-colors",
              isDarkMode 
                ? "bg-slate-800 text-white" 
                : "bg-[#34276c]/60 hover:bg-[#34276c]/80 text-white"
            )}>
              <Search size={18} className={isDarkMode ? "text-gray-500" : "text-[#b0b4db]"} />
              <input 
                type="text" 
                placeholder="بحث سريع..." 
                className={classNames(
                  "bg-transparent border-none focus:ring-0 text-sm w-full outline-none",
                  isDarkMode 
                    ? "placeholder-gray-500 text-white" 
                    : "placeholder-white/50 text-white"
                )}
              />
            </div>

            {/* Premium Branch/Activity Global Filter Selector */}
            {activities.length > 0 && (
              <div className="flex items-center gap-2" dir="rtl">
                <span className={classNames(
                  "text-xs font-black hide-sm whitespace-nowrap hidden sm:inline",
                  isDarkMode ? "text-gray-500" : "text-[#cdcfe6]"
                )}>الفرع الحالي:</span>
                <div className="relative">
                  <select
                    value={selectedActivityId}
                    onChange={(e) => onSelectActivity?.(e.target.value)}
                    className={classNames(
                      "appearance-none pr-8 pl-4 py-1.5 border rounded-xl text-xs font-black cursor-pointer shadow-sm outline-none transition-all pr-8 select-rtl font-sans",
                      isDarkMode 
                        ? "bg-slate-800 text-blue-300 border-transparent hover:bg-slate-755" 
                        : "bg-white/15 text-white hover:bg-white/25 border-white/10 hover:border-white/20"
                    )}
                    style={{ 
                      backgroundImage: isDarkMode 
                        ? `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='rgb(147, 197, 253)' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'></polyline></svg>")`
                        : `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'></polyline></svg>")`, 
                      backgroundPosition: 'right 8px center', 
                      backgroundRepeat: 'no-repeat', 
                      backgroundSize: '12px' 
                    }}
                  >
                    <option value="all" className="font-bold text-gray-800 dark:text-white bg-white dark:bg-slate-900">جميع الفروع والأنشطة (الموحد)</option>
                    {activities.map(act => (
                      <option 
                        key={act.id} 
                        value={act.id} 
                        className="font-bold text-gray-800 dark:text-white bg-white dark:bg-slate-900"
                      >
                        {act.type === 'retail' ? '🏬 ' : act.type === 'workshop' ? '🔧 ' : '📦 '} {act.name} {act.status !== 'active' ? '(مجمد)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-4">
            {/* Dark & Light physical theme switcher */}
            <button 
              onClick={onToggleDarkMode}
              className={classNames(
                "p-2 rounded-full transition-all",
                isDarkMode 
                  ? "hover:bg-slate-800 text-amber-500" 
                  : "hover:bg-white/10 text-[#cbd5e1]"
              )}
              title={isDarkMode ? "الوضع المضيء" : "الوضع الداكن"}
            >
              {isDarkMode ? (
                <Sun size={20} className="text-amber-500 animate-pulse" />
              ) : (
                <Moon size={20} className="text-white" />
              )}
            </button>

            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className={classNames(
                  "relative p-2 rounded-full transition-all",
                  showNotifications 
                    ? isDarkMode 
                      ? "bg-slate-800 text-blue-400" 
                      : "bg-white/20 text-white"
                    : isDarkMode
                      ? "hover:bg-slate-800 text-gray-400"
                      : "hover:bg-white/10 text-white"
                )}
              >
                <Bell size={20} />
                {pendingCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-3.5 h-3.5 bg-red-600 rounded-full border-2 border-white dark:border-slate-900 text-[8px] font-black text-white flex items-center justify-center">
                    {pendingCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute left-0 mt-4 w-80 bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 shadow-2xl rounded-[1.5rem] z-50 overflow-hidden"
                  >
                    <div className="p-5 border-b border-gray-105 dark:border-slate-800 bg-gray-50 dark:bg-slate-850/50 flex items-center justify-between">
                      <h4 className="font-black text-sm text-gray-900 dark:text-white">تنبيهات النظام</h4>
                      <span className="text-[10px] font-black bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 px-2 py-0.5 rounded-lg">{pendingCount} معلقة</span>
                    </div>
                    <div className="max-h-[400px] overflow-y-auto">
                      {unlinkedTransactions.length > 0 ? unlinkedTransactions.map(tx => (
                        <div key={tx.id} className="p-4 border-b border-gray-55 dark:border-slate-800 hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors">
                          <div className="flex justify-between items-start mb-2">
                             <div className="text-right">
                               <p className="text-sm font-black text-gray-900 dark:text-white">{tx.description}</p>
                               <span className="text-[10px] text-gray-400 dark:text-gray-500 font-sans">{tx.date}</span>
                             </div>
                             <span className="text-blue-600 dark:text-blue-450 font-sans font-black text-sm">{tx.totalDebit.toLocaleString()}</span>
                          </div>
                          <button 
                            onClick={() => { setLinkingTxId(tx.id); setShowNotifications(false); }}
                            className="w-full mt-2 py-2 bg-blue-600 hover:bg-blue-750 text-white rounded-xl text-xs font-black flex items-center justify-center gap-2"
                          >
                            <Link2 size={14} /> ربط بخزينة
                          </button>
                        </div>
                      )) : (
                        <div className="p-8 text-center text-gray-400 dark:text-gray-550 font-bold">لا توجد عمليات معلقة</div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
             <div className={classNames(
              "w-px h-6 mx-1",
              isDarkMode ? "bg-slate-800" : "bg-white/20"
            )}></div>
            
            {/* Simulation Active User Controller Dropdown */}
            <div className="relative">
              <button 
                onClick={() => setShowUserSwitcher(!showUserSwitcher)}
                className="flex items-center gap-3 bg-white/5 hover:bg-white/10 dark:bg-slate-800/40 dark:hover:bg-slate-800/80 px-3 py-1.5 rounded-2xl transition-all cursor-pointer text-right border border-white/5 dark:border-slate-800/30"
              >
                <div className="text-left hidden sm:block">
                  <p className="text-xs font-black text-right text-white">
                    {currentUser ? currentUser.name : 'المدير العام'}
                  </p>
                  <p className="text-[9px] font-black text-right text-blue-200 dark:text-blue-400">
                    {currentUser?.role === 'admin' ? 'صلاحيات كاملة 👑' : currentUser?.role === 'manager' ? 'مدير مخازن 📦' : currentUser?.role === 'cashier' ? 'كاشير مبيعات 🏬' : 'صلاحيات مخصصة'}
                  </p>
                </div>
                <div className={classNames(
                  "w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs ring-2 ring-blue-450/20 bg-blue-600 text-white"
                )}>
                  {(currentUser?.name || 'المدير العام').charAt(0)}
                </div>
              </button>

              <AnimatePresence>
                {showUserSwitcher && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute left-0 mt-3 w-72 bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 shadow-2xl rounded-[1.5rem] p-4 z-[60] text-right"
                    dir="rtl"
                  >
                    <div className="pb-3 mb-3 border-b border-gray-100 dark:border-slate-800">
                      <div className="text-xs font-black text-gray-500 dark:text-gray-400 mb-1">محاكاة صلاحيات الحسابات 🛡️</div>
                      <p className="text-[10px] text-gray-400 dark:text-gray-500 leading-normal font-bold">
                        اختر أي مستخدم من قائمتك هنا لمحاكاة وعرض القوائم والصفحات المسموح بها له فقط وهيدر النظام سيقوم بحجب الباقي!
                      </p>
                    </div>

                    <div className="space-y-1.5 max-h-[220px] overflow-y-auto">
                      {users.map(u => {
                        const isCurrent = currentUser?.id === u.id;
                        return (
                          <button
                            key={u.id}
                            onClick={() => {
                              setCurrentUser?.(u);
                              setShowUserSwitcher(false);
                            }}
                            className={classNames(
                              "w-full p-2.5 rounded-xl flex items-center justify-between text-right transition-all hover:bg-blue-50 dark:hover:bg-slate-800",
                              isCurrent ? "bg-blue-50/70 dark:bg-slate-800/80 border border-blue-500/20" : ""
                            )}
                          >
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-lg bg-blue-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xs">
                                {u.name.charAt(0)}
                              </div>
                              <div>
                                <span className="block text-xs font-black text-gray-800 dark:text-gray-200">{u.name}</span>
                                <span className="text-[10px] text-gray-400 dark:text-gray-500 font-semibold font-sans">@{u.username}</span>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <span className={classNames(
                                "text-[9px] px-1.5 py-0.5 rounded-md font-black",
                                u.role === 'admin' 
                                  ? "bg-red-50 text-red-655 dark:bg-red-955/20 dark:text-red-400" 
                                  : u.role === 'manager' 
                                    ? "bg-amber-50 text-amber-655 dark:bg-amber-955/20 dark:text-amber-400" 
                                    : "bg-blue-50 text-blue-655 dark:bg-blue-955/20 dark:text-blue-400"
                              )}>
                                {u.role === 'admin' ? 'مدير عام' : u.role === 'manager' ? 'مدير مخزن' : 'كاشير'}
                              </span>
                              {isCurrent && <Check size={12} className="text-blue-600" />}
                            </div>
                          </button>
                        );
                      })}
                      {users.length === 0 && (
                        <p className="text-xs text-gray-400 text-center py-4 font-bold">لا يوجد مستخدمون لعرضهم</p>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        <div className={classNames(
          "flex-1 overflow-y-auto p-4 md:p-8 transition-colors",
          isDarkMode ? "bg-slate-950" : "bg-[#f4f5fa]"
        )}>
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </div>
      </main>

      {/* Linking Modal */}
      {linkingTxId && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
           <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-[2.5rem] shadow-2xl p-8 border border-gray-100 dark:border-slate-805">
              <div className="flex items-center justify-between mb-8">
                 <h3 className="text-xl font-black text-gray-900 dark:text-white">اختيار جهة الربط</h3>
                 <button onClick={() => setLinkingTxId(null)} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full text-gray-450 dark:text-gray-350"><Plus className="rotate-45" size={24} /></button>
              </div>
              <div className="space-y-3">
                 {treasuries.map(tr => (
                   <button 
                     key={tr.id}
                     onClick={() => {
                        onLinkTransaction?.(linkingTxId, tr.id);
                        setLinkingTxId(null);
                     }}
                     className="w-full p-4 border border-gray-100 dark:border-slate-800 rounded-2xl flex items-center gap-4 hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-955/20 transition-all text-right group"
                   >
                      <div className="p-3 bg-gray-50 dark:bg-slate-800 rounded-xl group-hover:bg-white dark:group-hover:bg-slate-900 text-gray-400 dark:text-gray-500 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {tr.type === 'cash' ? <Wallet size={20} /> : <Landmark size={20} />}
                      </div>
                      <div>
                        <span className="block font-black text-gray-900 dark:text-white">{tr.name}</span>
                        <span className="text-xs text-gray-450 dark:text-gray-400 font-bold">الرصيد: {tr.balance.toLocaleString()}</span>
                      </div>
                   </button>
                 ))}
              </div>
           </motion.div>
        </div>
      )}
    </div>
  );
}
