"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Activity, Plus, Calendar, CheckSquare, FileText, ArrowRight, Database, Radar } from 'lucide-react';

// --- Types ---
interface ScoutUpdate {
  id: string;
  court: string;
  caseNumber: string;
  updateText: string;
  timestamp: string;
  isRead: boolean;
}

interface TriggerLog {
  id: string;
  action: string;
  details: string;
  timestamp: string;
  icon: 'calendar' | 'task' | 'document' | 'notify';
}

// --- Mock Data ---
const mockScoutFeed: ScoutUpdate[] = [
  { id: 'u1', court: 'Арбитражный суд г. Москвы', caseNumber: 'А40-2023/8472', updateText: 'Опубликовано определение об отложении судебного разбирательства', timestamp: 'Сегодня, 10:42', isRead: false },
  { id: 'u2', court: 'Девятый арбитражный апелляционный суд', caseNumber: '09АП-1543/2024', updateText: 'Зарегистрирована апелляционная жалоба (Ответчик)', timestamp: 'Сегодня, 09:15', isRead: false },
  { id: 'u3', court: 'Суд по интеллектуальным правам', caseNumber: 'СИП-2024/0193', updateText: 'Приобщение дополнительных документов к материалам дела', timestamp: 'Вчера, 16:30', isRead: true },
  { id: 'u4', court: 'Арбитражный суд Московской области', caseNumber: 'А41-2024/1102', updateText: 'Изготовлено решение в полном объеме', timestamp: 'Вчера, 14:05', isRead: true },
  { id: 'u5', court: 'Арбитражный суд г. Москвы', caseNumber: 'А40-2023/8472', updateText: 'Зарегистрировано ходатайство об ознакомлении с материалами дела', timestamp: '10.04.2026, 11:20', isRead: true },
  { id: 'u6', court: 'Арбитражный суд г. Санкт-Петербурга', caseNumber: 'А56-2023/9910', updateText: 'Опубликована резолютивная часть решения', timestamp: '09.04.2026, 17:45', isRead: true },
];

const mockTriggerLogs: TriggerLog[] = [
  { id: 'l1', action: 'Синхронизировано с календарем', details: 'Заседание 15.05.2026 (А40-2023/8472)', timestamp: 'Сегодня, 10:43', icon: 'calendar' },
  { id: 'l2', action: 'Авто-задача создана', details: 'Ознакомиться с апелляционной жалобой (Отв: Стерлинг М.)', timestamp: 'Сегодня, 09:16', icon: 'task' },
  { id: 'l3', action: 'Документ сохранен в Реестр', details: 'Решение_А41-2024_1102.pdf', timestamp: 'Вчера, 14:06', icon: 'document' },
  { id: 'l4', action: 'Уведомление клиенту отправлено', details: 'Статус дела СИП-2024/0193 обновлен', timestamp: 'Вчера, 16:35', icon: 'notify' },
  { id: 'l5', action: 'Алгоритм парсинга завершен', details: 'Проверено 142 активных дела. Найдено 2 обновления.', timestamp: 'Вчера, 23:59', icon: 'notify' },
];

// --- Components ---

function Skeleton() {
  return (
    <div className="min-h-full bg-white p-8 lg:p-12 flex flex-col gap-12 w-full animate-pulse max-w-7xl mx-auto">
      {/* Header Skeleton */}
      <div className="flex flex-col gap-4">
        <div className="w-48 h-4 bg-zinc-100 rounded-none" />
        <div className="w-full h-12 border-b border-zinc-200 flex items-end pb-2">
          <div className="w-1/3 h-6 bg-zinc-100 rounded-none" />
        </div>
      </div>
      
      {/* Body Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
        <div className="lg:col-span-8 flex flex-col gap-8">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="w-full h-24 border-b border-zinc-100 flex flex-col gap-4 pb-4">
              <div className="flex justify-between">
                <div className="w-1/3 h-3 bg-zinc-100 rounded-none" />
                <div className="w-16 h-3 bg-zinc-100 rounded-none" />
              </div>
              <div className="w-3/4 h-4 bg-zinc-200 rounded-none" />
            </div>
          ))}
        </div>
        <div className="lg:col-span-4 flex flex-col gap-8">
          <div className="w-full h-96 border border-zinc-100 bg-zinc-50/50 p-6 flex flex-col gap-6">
            <div className="w-32 h-3 bg-zinc-200 rounded-none mb-4" />
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="flex gap-4">
                <div className="w-4 h-4 bg-zinc-200 rounded-none shrink-0" />
                <div className="flex flex-col gap-2 w-full">
                  <div className="w-2/3 h-3 bg-zinc-200 rounded-none" />
                  <div className="w-full h-3 bg-zinc-100 rounded-none" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function JudicialScout() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [inputValue, setInputValue] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 700);
    return () => clearTimeout(timer);
  }, []);

  if (!isLoaded) return <Skeleton />;

  return (
    <div className="h-full bg-white text-zinc-900 overflow-y-auto">
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        className="max-w-7xl mx-auto p-8 lg:p-12 flex flex-col gap-12"
      >
        {/* Header & Tracking Control */}
        <header className="flex flex-col gap-8">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-zinc-50 border border-zinc-200 flex items-center justify-center">
              <Radar className="w-5 h-5 text-zinc-900" />
            </div>
            <div className="flex flex-col">
              <h1 className="text-xl font-medium tracking-tight text-zinc-900">Судебный скаут</h1>
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest flex items-center gap-2 mt-1">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                Алгоритм парсинга активен // ГАС Правосудие // КАД
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-4 mt-4">
            <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">Управление мониторингом</label>
            <div className="flex items-center gap-4">
              <input 
                type="text" 
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Введите номер дела для отслеживания (напр. А40-12345/2026)" 
                className="flex-1 bg-transparent border-b border-zinc-300 py-3 outline-none text-sm font-mono text-zinc-900 placeholder:text-zinc-300 focus:border-zinc-900 transition-colors"
              />
              <button className="flex items-center gap-2 px-6 py-3 border border-zinc-200 text-xs font-mono text-zinc-900 hover:bg-zinc-50 transition-colors shrink-0">
                <Plus className="w-3 h-3" />
                <span>ДОБАВИТЬ В ПУЛ</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          
          {/* Left Column: Global Feed */}
          <section className="lg:col-span-8 flex flex-col gap-2">
            <div className="flex items-center justify-between border-b border-zinc-200 pb-4 mb-4">
              <h2 className="text-xs font-mono text-zinc-500 uppercase tracking-widest flex items-center gap-3">
                <Database className="w-4 h-4" />
                Лента обновлений
              </h2>
              <span className="text-[10px] font-mono text-zinc-400">ПОСЛЕДНЯЯ СИНХРОНИЗАЦИЯ: 2 МИН НАЗАД</span>
            </div>

            <div className="flex flex-col">
              {mockScoutFeed.map((update, index) => (
                <motion.div 
                  key={update.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05, type: 'spring', stiffness: 500, damping: 40 }}
                  className="flex gap-6 py-6 border-b border-zinc-100 group hover:bg-zinc-50/50 transition-colors px-4 -mx-4"
                >
                  <div className="pt-1.5 shrink-0 w-4 flex justify-center">
                    {!update.isRead && <div className="w-1.5 h-1.5 bg-zinc-900 rounded-full" />}
                  </div>
                  <div className="flex flex-col gap-2 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">{update.court}</span>
                        <span className="text-zinc-300">/</span>
                        <span className="text-xs font-mono text-zinc-900 bg-zinc-50 px-1.5 py-0.5 border border-zinc-200">{update.caseNumber}</span>
                      </div>
                      <span className="text-[10px] font-mono text-zinc-400">{update.timestamp}</span>
                    </div>
                    <p className="text-sm text-zinc-900 leading-relaxed mt-1">{update.updateText}</p>
                  </div>
                </motion.div>
              ))}
            </div>
            
            <button className="mt-8 text-xs font-mono text-zinc-500 hover:text-zinc-900 transition-colors self-start border-b border-transparent hover:border-zinc-900 pb-0.5">
              ЗАГРУЗИТЬ ИСТОРИЮ
            </button>
          </section>

          {/* Right Column: Automated Trigger Logs */}
          <section className="lg:col-span-4 flex flex-col">
            <div className="flex flex-col gap-6 bg-zinc-50/50 border border-zinc-200 p-8 sticky top-8">
              <h2 className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest flex items-center gap-3 border-b border-zinc-200 pb-4">
                <Activity className="w-4 h-4" />
                Лог автоматизации
              </h2>
              
              <div className="flex flex-col gap-8 mt-2">
                {mockTriggerLogs.map((log, index) => (
                  <motion.div 
                    key={log.id}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 + 0.2, type: 'spring', stiffness: 500, damping: 40 }}
                    className="flex gap-4"
                  >
                    <div className="shrink-0 mt-0.5">
                      {log.icon === 'calendar' && <Calendar className="w-4 h-4 text-zinc-400" />}
                      {log.icon === 'task' && <CheckSquare className="w-4 h-4 text-zinc-400" />}
                      {log.icon === 'document' && <FileText className="w-4 h-4 text-zinc-400" />}
                      {log.icon === 'notify' && <ArrowRight className="w-4 h-4 text-zinc-400" />}
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <span className="text-xs font-medium text-zinc-900">{log.action}</span>
                      <span className="text-xs text-zinc-500 leading-relaxed">{log.details}</span>
                      <span className="text-[9px] font-mono text-zinc-400 mt-1">{log.timestamp}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

        </div>
      </motion.div>
    </div>
  );
}
