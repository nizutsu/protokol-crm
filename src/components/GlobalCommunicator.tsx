"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Phone, Send, Server, X, Paperclip, Reply, FolderLock, FileText, Check, CheckCheck } from 'lucide-react';

// --- Types ---
interface Interaction {
  id: string;
  type: 'tg' | 'wa';
  name: string;
  lastMessage: string;
  time: string;
  unread: boolean;
}

interface ChatMessage {
  id: string;
  sender: 'system' | 'client' | 'user';
  text: string;
  time: string;
  status?: 'sent' | 'read';
  attachment?: {
    name: string;
    size: string;
    type: 'pdf' | 'md';
  };
}

// --- Mock Data ---
const MOCK_INTERACTIONS: Interaction[] = [
  { id: 'msg-1', type: 'tg', name: 'И.П. Пирожков', lastMessage: 'Документы получил, спасибо.', time: '14:30', unread: true },
  { id: 'msg-3', type: 'wa', name: 'В.В. Устюжин', lastMessage: 'Жду реквизиты для оплаты.', time: 'Вчера', unread: false },
];

const MOCK_CHAT: ChatMessage[] = [
  { id: 'c-1', sender: 'system', text: 'Защищенный канал связи установлен. Протокол шифрования активен.', time: '14:10' },
  { id: 'c-2', sender: 'user', text: 'Добрый день. Направляю счет на оплату по договору абонентского обслуживания.', time: '14:12', status: 'read' },
  { id: 'c-3', sender: 'user', text: '', time: '14:12', status: 'read', attachment: { name: 'Счет_на_оплату_А40.pdf', size: '145 KB', type: 'pdf' } },
  { id: 'c-4', sender: 'client', text: 'Документы получил, спасибо. Когда следующий этап?', time: '14:30' },
];

interface GlobalCommunicatorProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function GlobalCommunicator({ isOpen, onClose }: GlobalCommunicatorProps) {
  const [activeTab, setActiveTab] = useState<'chats' | 'dialer'>('chats');
  const [activeChat, setActiveChat] = useState<string | null>(null);
  const [dialNumber, setDialNumber] = useState('');

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-white/90 backdrop-blur-sm z-40"
        />
      )}
      {isOpen && (
        <motion.div
          key="panel"
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          className="fixed top-0 right-0 h-screen w-full max-w-md bg-white border-l border-zinc-200 z-50 flex flex-col"
        >
            {/* Header */}
            <header className="flex flex-col border-b border-zinc-200 shrink-0 bg-white">
              <div className="flex items-center justify-between p-6 pb-4">
                <h2 className="text-sm font-medium tracking-wide uppercase text-zinc-900">Коммуникатор</h2>
                <button onClick={onClose} className="text-zinc-400 hover:text-zinc-900 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex gap-6 px-6">
                <button
                  onClick={() => { setActiveTab('chats'); setActiveChat(null); }}
                  className={`pb-3 text-[10px] font-mono uppercase tracking-widest transition-colors relative ${
                    activeTab === 'chats' ? 'text-zinc-900' : 'text-zinc-400 hover:text-zinc-600'
                  }`}
                >
                  Чаты
                  {activeTab === 'chats' && (
                    <motion.div layoutId="commTabIndicator" className="absolute bottom-0 left-0 right-0 h-0.5 bg-zinc-900" />
                  )}
                </button>
                <button
                  onClick={() => setActiveTab('dialer')}
                  className={`pb-3 text-[10px] font-mono uppercase tracking-widest transition-colors relative ${
                    activeTab === 'dialer' ? 'text-zinc-900' : 'text-zinc-400 hover:text-zinc-600'
                  }`}
                >
                  Вызов (IP-Телефония)
                  {activeTab === 'dialer' && (
                    <motion.div layoutId="commTabIndicator" className="absolute bottom-0 left-0 right-0 h-0.5 bg-zinc-900" />
                  )}
                </button>
              </div>
            </header>

            {/* Content Area */}
            <div className="flex-1 overflow-hidden flex flex-col relative bg-white">
              <AnimatePresence mode="wait">
                
                {/* CHATS VIEW */}
                {activeTab === 'chats' && !activeChat && (
                  <motion.div
                    key="chats-list"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="flex-1 overflow-y-auto flex flex-col"
                  >
                    {MOCK_INTERACTIONS.map((interaction) => (
                      <button
                         key={interaction.id}
                         onClick={() => setActiveChat(interaction.id)}
                         className="w-full text-left p-6 border-b border-zinc-100 transition-colors flex flex-col gap-2 hover:bg-zinc-50 bg-white group relative"
                       >
                         {interaction.unread && (
                           <div className="absolute left-0 top-0 bottom-0 w-1 bg-zinc-900" />
                         )}
                         <div className="flex justify-between items-center w-full">
                           <span className={`text-xs font-mono font-medium ${interaction.unread ? 'text-zinc-900' : 'text-zinc-700'}`}>
                             [{interaction.type.toUpperCase()}] {interaction.name}
                           </span>
                           <span className="text-[10px] font-mono text-zinc-400">{interaction.time}</span>
                         </div>
                         <span className={`text-xs truncate w-full ${interaction.unread ? 'text-zinc-900 font-medium' : 'text-zinc-500'}`}>
                           {interaction.lastMessage}
                         </span>
                       </button>
                    ))}
                  </motion.div>
                )}

                {/* ACTIVE CHAT VIEW */}
                {activeTab === 'chats' && activeChat && (
                  <motion.div
                    key="active-chat"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="flex-1 flex flex-col bg-white h-full absolute inset-0"
                  >
                    <div className="p-4 border-b border-zinc-100 flex items-center justify-between bg-white shrink-0">
                      <button 
                        onClick={() => setActiveChat(null)}
                        className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 hover:text-zinc-900 transition-colors"
                      >
                        ← Назад
                      </button>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono text-zinc-900 uppercase tracking-widest">Защищенный канал связи</span>
                        <Server className="w-3.5 h-3.5 text-zinc-900" />
                      </div>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
                      {MOCK_CHAT.map((msg) => (
                        <div key={msg.id} className="flex flex-col gap-2 w-full group relative border-b border-zinc-100 pb-4 last:border-0">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-mono text-zinc-400">{msg.time}</span>
                              <span className={`text-[10px] font-mono uppercase tracking-widest ${msg.sender === 'system' ? 'text-zinc-900 font-bold' : msg.sender === 'user' ? 'text-zinc-700' : 'text-zinc-500'}`}>
                                {msg.sender === 'system' ? 'СИСТЕМА' : msg.sender === 'user' ? 'ВЫ' : 'КЛИЕНТ'}
                              </span>
                            </div>
                            
                            {/* Hover Actions */}
                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity bg-white pl-2">
                              <button className="text-zinc-400 hover:text-zinc-900 transition-colors" title="Ответить">
                                <Reply className="w-3.5 h-3.5" />
                              </button>
                              <button className="text-zinc-400 hover:text-zinc-900 transition-colors" title="Сохранить в Реестр">
                                <FolderLock className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                          
                          {msg.text && (
                            <div className="text-sm text-zinc-900 leading-relaxed">
                              {msg.text}
                            </div>
                          )}

                          {msg.attachment && (
                            <div className="flex items-center justify-between p-3 border border-zinc-200 bg-white hover:bg-zinc-50 transition-colors cursor-pointer w-full max-w-sm">
                              <div className="flex items-center gap-3">
                                <FileText className="w-4 h-4 text-zinc-400" />
                                <span className="text-xs font-mono text-zinc-900 truncate">{msg.attachment.name}</span>
                              </div>
                              <span className="text-[10px] font-mono text-zinc-400 shrink-0">{msg.attachment.size}</span>
                            </div>
                          )}

                          {/* Read Receipts */}
                          {msg.sender === 'user' && msg.status && (
                            <div className="flex justify-end">
                              {msg.status === 'read' ? (
                                <CheckCheck className="w-3.5 h-3.5 text-zinc-900" />
                              ) : (
                                <Check className="w-3.5 h-3.5 text-zinc-400" />
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                    
                    <div className="p-4 border-t border-zinc-200 flex items-center gap-4 bg-white shrink-0">
                      <button className="p-2 text-zinc-400 hover:text-zinc-900 transition-colors" title="Прикрепить файл">
                        <Paperclip className="w-4 h-4" />
                      </button>
                      <input 
                        type="text" 
                        placeholder="Введите сообщение..." 
                        className="flex-1 bg-transparent border-none outline-none text-sm font-mono text-zinc-900 placeholder:text-zinc-300"
                      />
                      <button className="p-2 text-zinc-400 hover:text-zinc-900 transition-colors">
                        <Send className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* DIALER VIEW */}
                {activeTab === 'dialer' && (
                  <motion.div
                    key="dialer"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="flex-1 flex flex-col items-center justify-center p-8 bg-white"
                  >
                    <div className="text-3xl font-mono tracking-widest text-zinc-900 mb-12 h-10 flex items-center justify-center border-b border-zinc-200 min-w-[240px]">
                      {dialNumber || <span className="text-zinc-200">___</span>}
                    </div>
                    <div className="grid grid-cols-3 gap-4 mb-12">
                      {['1','2','3','4','5','6','7','8','9','*','0','#'].map(n => (
                        <button 
                          key={n}
                          onClick={() => setDialNumber(prev => prev + n)}
                          className="w-16 h-16 flex items-center justify-center border border-zinc-200 text-xl font-mono text-zinc-900 hover:bg-zinc-50 hover:border-zinc-300 transition-all active:scale-95"
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                    <div className="flex gap-4 w-full max-w-[240px]">
                      <button 
                        onClick={() => setDialNumber('')}
                        className="flex-1 py-3 border border-zinc-200 text-zinc-500 text-[10px] font-mono uppercase tracking-widest hover:bg-zinc-50 transition-colors"
                      >
                        СБРОС
                      </button>
                      <button className="flex-[2] py-3 bg-zinc-900 text-white text-[10px] font-mono uppercase tracking-widest hover:bg-zinc-800 transition-colors flex items-center justify-center gap-2">
                        <Phone className="w-3.5 h-3.5" />
                        ВЫЗОВ
                      </button>
                    </div>
                  </motion.div>
                )}

              </AnimatePresence>
            </div>
          </motion.div>
      )}
    </AnimatePresence>
  );
}
