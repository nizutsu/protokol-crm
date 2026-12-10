"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Briefcase, FileText, Clock, Shield, LayoutDashboard, ChevronRight, Command, Settings, LogOut, AlertCircle, Scale, TrendingUp, Landmark, Inbox, Users, CalendarDays, FolderLock, FileSignature, Network, MessageSquare } from 'lucide-react';
import DocumentVault from './components/DocumentVault';
import FinancialDashboard from './components/FinancialDashboard';
import IntakeEngine from './components/IntakeEngine';
import ClientMasterData from './components/ClientMasterData';
import OperationsCenter from './components/OperationsCenter';
import ContractManager from './components/ContractManager';
import Dashboard from './components/Dashboard';
import SettingsHub from './components/SettingsHub';
import GlobalCommunicator from './components/GlobalCommunicator';
import AnalyticsEngine from './components/AnalyticsEngine';
import AuthScreen from './components/AuthScreen';
import CommandPalette from './components/CommandPalette';
import BootLoader from './components/BootLoader';
import { useLiveSync } from './hooks/useLiveSync';
import { playSnap } from './utils/acoustics';

// --- Components ---
function SystemClock() {
  const [time, setTime] = useState('');
  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }) + ' МСК');
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);
  return <span className="font-mono text-zinc-900 text-sm">{time}</span>;
}

export default function App() {
  const [isBooting, setIsBooting] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isCommunicatorOpen, setIsCommunicatorOpen] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [currentView, setCurrentView] = useState<'dashboard' | 'operations' | 'vault' | 'finance' | 'intake' | 'clients' | 'contracts' | 'settings' | 'analytics'>('dashboard');
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(false);

  const { LiveToastContainer } = useLiveSync();

  useEffect(() => { const timer = setTimeout(() => setIsLoaded(true), 100); return () => clearTimeout(timer); }, []);

  if (isBooting) {
    return <BootLoader onComplete={() => setIsBooting(false)} />;
  }

  if (!isAuthenticated) {
    return <AuthScreen onLogin={() => setIsAuthenticated(true)} />;
  }

  if (!isLoaded) return <div className="min-h-screen bg-white flex items-center justify-center"><motion.div animate={{ opacity: [0.2, 1, 0.2] }} transition={{ repeat: Infinity, duration: 2 }} className="w-4 h-4 bg-zinc-200" /></div>;

  return (
    <div className="min-h-screen bg-white flex text-zinc-900 font-sans">
      {/* Desktop Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarExpanded ? 240 : 64 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="h-screen sticky top-0 border-r border-zinc-200 hidden md:flex flex-col items-center py-6 justify-between bg-zinc-50 z-10 shrink-0 overflow-hidden"
      >
        <div className="flex flex-col items-center gap-8 w-full">
          <div className="flex items-center justify-center w-full px-4">
            <div className="w-8 h-8 bg-zinc-900 flex items-center justify-center shrink-0"><Scale className="w-5 h-5 text-white" /></div>
            <AnimatePresence>
              {isSidebarExpanded && (
                <motion.span 
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  className="ml-3 font-medium text-sm whitespace-nowrap overflow-hidden"
                >
                  PROTOKOL OS
                </motion.span>
              )}
            </AnimatePresence>
          </div>
          <nav className="flex flex-col gap-2 w-full px-2">
            {[
              { id: 'dashboard', icon: LayoutDashboard, label: 'Командный центр' },
              { id: 'clients', icon: Users, label: 'Реестр клиентов' },
              { id: 'intake', icon: Inbox, label: 'Коммерческий контур' },
              { id: 'operations', icon: CalendarDays, label: 'Операционный центр' },
              { id: 'contracts', icon: FileSignature, label: 'Договора и обязательства' },
              { id: 'vault', icon: FolderLock, label: 'Реестр документов' },
              { id: 'finance', icon: Landmark, label: 'Финансы и биллинг' },
              { id: 'analytics', icon: TrendingUp, label: 'Глубокая аналитика' },
            ].map((item) => (
              <button 
                key={item.id}
                onClick={() => { playSnap(); setCurrentView(item.id as any); }} 
                className={`relative group transition-colors flex items-center p-2 rounded-md ${currentView === item.id ? 'bg-zinc-200/50 text-zinc-900' : 'text-zinc-500 hover:bg-zinc-200/30 hover:text-zinc-900'}`}
              >
                <div className="w-8 h-8 flex items-center justify-center shrink-0">
                  <item.icon className="w-5 h-5" />
                </div>
                <AnimatePresence>
                  {isSidebarExpanded && (
                    <motion.span 
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: 'auto' }}
                      exit={{ opacity: 0, width: 0 }}
                      className="ml-3 text-sm whitespace-nowrap overflow-hidden text-left"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
                {!isSidebarExpanded && (
                  <span className="absolute left-full ml-4 px-2 py-1 bg-white border border-zinc-200 text-zinc-900 text-xs font-mono opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-sm z-50">
                    {item.label}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>
        <div className="flex flex-col gap-2 w-full px-2">
          <button onClick={() => setIsSidebarExpanded(!isSidebarExpanded)} className="relative group transition-colors flex items-center p-2 rounded-md text-zinc-500 hover:bg-zinc-200/30 hover:text-zinc-900">
            <div className="w-8 h-8 flex items-center justify-center shrink-0">
              <ChevronRight className={`w-5 h-5 transition-transform ${isSidebarExpanded ? 'rotate-180' : ''}`} />
            </div>
            <AnimatePresence>
              {isSidebarExpanded && (
                <motion.span 
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  className="ml-3 text-sm whitespace-nowrap overflow-hidden text-left"
                >
                  Свернуть
                </motion.span>
              )}
            </AnimatePresence>
            {!isSidebarExpanded && (
              <span className="absolute left-full ml-4 px-2 py-1 bg-white border border-zinc-200 text-zinc-900 text-xs font-mono opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-sm z-50">
                Развернуть
              </span>
            )}
          </button>
          <button onClick={() => setCurrentView('settings')} className={`relative group transition-colors flex items-center p-2 rounded-md ${currentView === 'settings' ? 'bg-zinc-200/50 text-zinc-900' : 'text-zinc-500 hover:bg-zinc-200/30 hover:text-zinc-900'}`}>
            <div className="w-8 h-8 flex items-center justify-center shrink-0">
              <Settings className="w-5 h-5" />
            </div>
            <AnimatePresence>
              {isSidebarExpanded && (
                <motion.span 
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  className="ml-3 text-sm whitespace-nowrap overflow-hidden text-left"
                >
                  Настройки
                </motion.span>
              )}
            </AnimatePresence>
            {!isSidebarExpanded && (
              <span className="absolute left-full ml-4 px-2 py-1 bg-white border border-zinc-200 text-zinc-900 text-xs font-mono opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-sm z-50">
                Системные настройки
              </span>
            )}
          </button>
          <button className="relative group transition-colors flex items-center p-2 rounded-md text-zinc-500 hover:bg-zinc-200/30 hover:text-zinc-900">
            <div className="w-8 h-8 flex items-center justify-center shrink-0">
              <LogOut className="w-5 h-5" />
            </div>
            <AnimatePresence>
              {isSidebarExpanded && (
                <motion.span 
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  className="ml-3 text-sm whitespace-nowrap overflow-hidden text-left"
                >
                  Выход
                </motion.span>
              )}
            </AnimatePresence>
            {!isSidebarExpanded && (
              <span className="absolute left-full ml-4 px-2 py-1 bg-white border border-zinc-200 text-zinc-900 text-xs font-mono opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-sm z-50">
                Выход
              </span>
            )}
          </button>
        </div>
      </motion.aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-screen overflow-y-auto relative pb-20 md:pb-0">
        {/* Global Header */}
        <header className="h-auto md:h-16 py-4 md:py-0 border-b border-zinc-200 flex flex-col md:flex-row items-start md:items-center justify-between px-4 md:px-8 shrink-0 bg-white gap-4 md:gap-0">
          <div className="flex items-center gap-4 md:gap-6 w-full md:w-auto justify-between md:justify-start">
            <div className="flex items-center gap-4 md:gap-6">
              <SystemClock />
              <button onClick={() => setIsCommunicatorOpen(true)} className="hidden md:block relative text-zinc-400 hover:text-zinc-900 transition-colors">
                <MessageSquare className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 w-1.5 h-1.5 bg-rose-600 rounded-full" />
              </button>
              <div className="hidden md:block w-px h-4 bg-zinc-200" />
              <div className="flex items-center gap-2 md:gap-4">
                <h1 className="text-xs md:text-sm font-medium tracking-wide uppercase text-zinc-900 truncate max-w-[150px] md:max-w-none">
                  {currentView === 'dashboard' ? 'Панель руководителя' : currentView === 'operations' ? 'Операционный центр' : currentView === 'vault' ? 'Реестр документов' : currentView === 'finance' ? 'Финансовый реестр' : currentView === 'intake' ? 'Коммерческий контур' : currentView === 'contracts' ? 'Реестр договоров' : currentView === 'settings' ? 'Системные настройки' : currentView === 'analytics' ? 'Глубокая аналитика' : 'Реестр клиентов'}
                </h1>
                <span className="text-zinc-300 hidden md:inline">/</span>
                <span className="text-[10px] md:text-xs font-mono text-zinc-500 hidden md:inline">СИСТЕМА.АКТИВНА</span>
              </div>
            </div>
            {/* Mobile Network Status */}
            <div className="flex md:hidden items-center gap-2 text-[10px] font-mono text-zinc-500">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-zinc-900">ООО «Вектор»</span>
            </div>
          </div>
          
          <div className="hidden md:flex items-center gap-6">
            <div className="flex items-center gap-2 text-xs font-mono text-zinc-500">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>СЕТЬ.СТАБИЛЬНА</span>
              <span className="text-zinc-900 ml-2">ООО «Вектор»</span>
            </div>
            <button onClick={() => window.dispatchEvent(new Event('open-command-palette'))} className="flex items-center gap-2 px-3 py-1.5 border border-zinc-200 hover:border-zinc-300 transition-colors text-xs font-mono text-zinc-500">
              <Command className="w-3 h-3" /><span>CMD+K</span>
            </button>
          </div>
        </header>

        {/* Mobile Omnibar Trigger */}
        <button 
          onClick={() => window.dispatchEvent(new Event('open-command-palette'))}
          className="md:hidden w-full flex items-center gap-3 px-4 py-3 border-b border-zinc-200 bg-zinc-50 text-zinc-500 hover:bg-zinc-100 transition-colors shrink-0"
        >
          <Search className="w-4 h-4" />
          <span className="text-sm font-medium">Поиск по базе...</span>
        </button>

        {currentView === 'dashboard' ? (<Dashboard />) : currentView === 'operations' ? (<OperationsCenter />) : currentView === 'vault' ? (<DocumentVault />) : currentView === 'finance' ? (<FinancialDashboard />) : currentView === 'intake' ? (<IntakeEngine />) : currentView === 'contracts' ? (<ContractManager />) : currentView === 'settings' ? (<SettingsHub />) : currentView === 'analytics' ? (<AnalyticsEngine />) : (<ClientMasterData />)}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="flex md:hidden fixed bottom-0 left-0 w-full h-16 bg-white/90 backdrop-blur-md border-t border-zinc-200 z-50 justify-around items-center">
        <button onClick={() => setCurrentView('dashboard')} className={`flex flex-col items-center justify-center min-h-[48px] min-w-[48px] ${currentView === 'dashboard' ? 'text-zinc-900' : 'text-zinc-400'}`}>
          <LayoutDashboard className="w-5 h-5" />
        </button>
        <button onClick={() => setCurrentView('clients')} className={`flex flex-col items-center justify-center min-h-[48px] min-w-[48px] ${currentView === 'clients' ? 'text-zinc-900' : 'text-zinc-400'}`}>
          <Users className="w-5 h-5" />
        </button>
        <button onClick={() => setCurrentView('operations')} className={`flex flex-col items-center justify-center min-h-[48px] min-w-[48px] ${currentView === 'operations' ? 'text-zinc-900' : 'text-zinc-400'}`}>
          <CalendarDays className="w-5 h-5" />
        </button>
        <button onClick={() => setIsCommunicatorOpen(true)} className={`relative flex flex-col items-center justify-center min-h-[48px] min-w-[48px] ${isCommunicatorOpen ? 'text-zinc-900' : 'text-zinc-400'}`}>
          <MessageSquare className="w-5 h-5" />
          <span className="absolute top-3 right-3 w-1.5 h-1.5 bg-rose-600 rounded-full" />
        </button>
      </nav>

      <CommandPalette onNavigate={(view) => setCurrentView(view)} />
      <GlobalCommunicator isOpen={isCommunicatorOpen} onClose={() => setIsCommunicatorOpen(false)} />
      <LiveToastContainer />
    </div>
  );
}
