"use client";

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, FileText, Users, PlusCircle, FileSignature, Briefcase, FolderLock, Terminal, Settings } from 'lucide-react';

interface CommandPaletteProps {
  onNavigate: (view: 'dashboard' | 'operations' | 'vault' | 'finance' | 'intake' | 'clients' | 'contracts' | 'settings' | 'analytics') => void;
}

// --- Mock Data ---
const mockResults = {
  commands: [
    { id: 'c1', title: 'Создать новый договор', icon: FileSignature, action: 'contracts' },
    { id: 'c2', title: 'Добавить лид (Коммерческий контур)', icon: PlusCircle, action: 'intake' },
    { id: 'c3', title: 'Открыть Операционный центр', icon: Briefcase, action: 'operations' },
    { id: 'c4', title: 'Системные настройки', icon: Settings, action: 'settings' },
  ],
  clients: [
    { id: 'cl1', title: 'ООО Вектор (ИНН: 8602123456)', icon: Users, action: 'clients' },
    { id: 'cl2', title: 'ИП Смирнов А.В. (Сургут)', icon: Users, action: 'clients' },
    { id: 'cl3', title: 'ПАО СургутНефтеХим', icon: Users, action: 'clients' },
  ],
  documents: [
    { id: 'd1', title: 'Исковое_заявление_v2.md', icon: FileText, action: 'vault' },
    { id: 'd2', title: 'Договор_оказания_услуг_Пирожков.pdf', icon: FolderLock, action: 'vault' },
    { id: 'd3', title: 'Отзыв_на_иск_А75-1024.docx', icon: FileText, action: 'vault' },
  ]
};

export default function CommandPalette({ onNavigate }: CommandPaletteProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  // Global Keyboard Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };

    const handleCustomEvent = () => setIsOpen(true);

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('open-command-palette', handleCustomEvent);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('open-command-palette', handleCustomEvent);
    };
  }, [isOpen]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  // Filter logic
  const normalizedQuery = query.toLowerCase();
  const filteredCommands = mockResults.commands.filter(item => item.title.toLowerCase().includes(normalizedQuery));
  const filteredClients = mockResults.clients.filter(item => item.title.toLowerCase().includes(normalizedQuery));
  const filteredDocuments = mockResults.documents.filter(item => item.title.toLowerCase().includes(normalizedQuery));

  const hasResults = filteredCommands.length > 0 || filteredClients.length > 0 || filteredDocuments.length > 0;

  const handleSelect = (action: string) => {
    onNavigate(action as any);
    setIsOpen(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="command-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-white/80 backdrop-blur-sm z-50 flex items-start justify-center pt-[15vh]"
        >
          <motion.div
            key="command-modal"
            initial={{ opacity: 0, scale: 0.98, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -10 }}
            transition={{ type: 'spring', stiffness: 500, damping: 40 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-white/95 backdrop-blur-md border border-zinc-200 shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Input Area */}
            <div className="flex items-center px-4 py-4 border-b border-zinc-200">
              <Search className="w-5 h-5 text-zinc-400 mr-4 shrink-0" strokeWidth={1.5} />
              <input
                ref={inputRef}
                type="text"
                placeholder="Поиск по досье, делам, документам или командам... (Cmd+K)"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="flex-1 bg-transparent border-none outline-none text-zinc-900 font-mono text-sm placeholder:text-zinc-400"
              />
              <div className="flex items-center gap-1 text-[10px] font-mono text-zinc-400 ml-4 shrink-0">
                <kbd className="px-1.5 py-0.5 border border-zinc-200 rounded-sm">ESC</kbd>
              </div>
            </div>

            {/* Results Area */}
            <div className="max-h-[60vh] overflow-y-auto p-2 flex flex-col gap-4">
              {!hasResults && (
                <div className="px-4 py-8 text-center text-sm font-mono text-zinc-500">
                  Глобальный индекс не нашел совпадений.
                </div>
              )}

              {filteredCommands.length > 0 && (
                <div className="flex flex-col">
                  <div className="px-3 py-2 text-[10px] font-mono text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                    <Terminal className="w-3 h-3" /> Команды
                  </div>
                  {filteredCommands.map(item => (
                    <button
                      key={item.id}
                      onClick={() => handleSelect(item.action)}
                      className="w-full text-left px-3 py-2.5 hover:bg-zinc-50 flex items-center gap-3 text-sm text-zinc-900 transition-colors group"
                    >
                      <item.icon className="w-4 h-4 text-zinc-400 group-hover:text-zinc-900 transition-colors" strokeWidth={1.5} />
                      <span>{item.title}</span>
                    </button>
                  ))}
                </div>
              )}

              {filteredClients.length > 0 && (
                <div className="flex flex-col">
                  <div className="px-3 py-2 text-[10px] font-mono text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                    <Users className="w-3 h-3" /> Досье клиентов
                  </div>
                  {filteredClients.map(item => (
                    <button
                      key={item.id}
                      onClick={() => handleSelect(item.action)}
                      className="w-full text-left px-3 py-2.5 hover:bg-zinc-50 flex items-center gap-3 text-sm text-zinc-900 transition-colors group"
                    >
                      <item.icon className="w-4 h-4 text-zinc-400 group-hover:text-zinc-900 transition-colors" strokeWidth={1.5} />
                      <span>{item.title}</span>
                    </button>
                  ))}
                </div>
              )}

              {filteredDocuments.length > 0 && (
                <div className="flex flex-col">
                  <div className="px-3 py-2 text-[10px] font-mono text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                    <FolderLock className="w-3 h-3" /> Реестр документов
                  </div>
                  {filteredDocuments.map(item => (
                    <button
                      key={item.id}
                      onClick={() => handleSelect(item.action)}
                      className="w-full text-left px-3 py-2.5 hover:bg-zinc-50 flex items-center gap-3 text-sm text-zinc-900 transition-colors group"
                    >
                      <item.icon className="w-4 h-4 text-zinc-400 group-hover:text-zinc-900 transition-colors" strokeWidth={1.5} />
                      <span>{item.title}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            
            {/* Footer */}
            <div className="px-4 py-3 border-t border-zinc-100 bg-zinc-50 flex items-center justify-between text-[10px] font-mono text-zinc-400 uppercase tracking-widest">
              <span>Полнотекстовый поиск</span>
              <span>Сургут / Югра</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
