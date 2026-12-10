"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Settings2, AlertCircle, Clock, Calendar as CalendarIcon, Inbox, Landmark, ChevronRight, CheckCircle2 } from 'lucide-react';

// --- Types ---
type WidgetId = 'scout' | 'tasks' | 'schedule' | 'quarantine' | 'finance';

interface WidgetConfig {
  id: WidgetId;
  label: string;
  isVisible: boolean;
}

interface ScoutAlert {
  id: string;
  caseNumber: string;
  court: string;
  update: string;
  time: string;
  isCritical: boolean;
}

interface Task {
  id: string;
  title: string;
  caseRef: string;
  dueDate: string;
  isOverdue: boolean;
}

interface ScheduleItem {
  id: string;
  time: string;
  title: string;
  location: string;
  type: 'court' | 'meeting';
}

interface Lead {
  id: string;
  name: string;
  issue: string;
  time: string;
}

// --- Mock Data ---
const MOCK_SCOUT_ALERTS: ScoutAlert[] = [
  { id: 'sa-1', caseNumber: 'А75-1024/2026', court: 'АС ХМАО - Югры', update: 'Опубликовано определение об отложении судебного разбирательства', time: '10:15', isCritical: false },
  { id: 'sa-2', caseNumber: 'А41-2024/1102', court: 'АС Московской области', update: 'Подано ходатайство об ознакомлении с материалами дела (от истца)', time: '09:30', isCritical: true },
  { id: 'sa-3', caseNumber: '2-154/2026', court: 'Сургутский городской суд', update: 'Изготовлено мотивированное решение', time: 'Вчера', isCritical: false },
];

const MOCK_TASKS: Task[] = [
  { id: 't-1', title: 'Подготовить отзыв на исковое заявление', caseRef: 'А75-1024/2026', dueDate: 'Сегодня', isOverdue: false },
  { id: 't-2', title: 'Направить адвокатский запрос в Росреестр', caseRef: 'ООО «Вектор»', dueDate: 'Вчера', isOverdue: true },
  { id: 't-3', title: 'Согласовать проект мирового соглашения', caseRef: 'ИП Пирожков И.П.', dueDate: 'Сегодня', isOverdue: false },
];

const MOCK_SCHEDULE: ScheduleItem[] = [
  { id: 'sch-1', time: '10:00', title: 'Предварительное судебное заседание', location: 'АС ХМАО - Югры, зал 302', type: 'court' },
  { id: 'sch-2', time: '14:30', title: 'Встреча с доверителем (ООО «СургутНефтеХим»)', location: 'Офис (Переговорная 1)', type: 'meeting' },
  { id: 'sch-3', time: '16:00', title: 'Судебное заседание (ВКС)', location: 'Сургутский городской суд', type: 'court' },
];

const MOCK_LEADS: Lead[] = [
  { id: 'l-1', name: 'В.В. Устюжин', issue: 'Оспаривание кадастровой стоимости', time: '1 час назад' },
  { id: 'l-2', name: 'ООО «СеверСтрой»', issue: 'Взыскание дебиторской задолженности (подряд)', time: '3 часа назад' },
];

// --- Components ---

function Skeleton() {
  return (
    <div className="min-h-full bg-zinc-50 p-8 lg:p-12 flex flex-col gap-8 w-full animate-pulse max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div className="w-64 h-8 bg-zinc-200" />
        <div className="w-32 h-8 bg-zinc-200" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="h-64 bg-white border border-zinc-200 lg:col-span-2" />
        <div className="h-64 bg-white border border-zinc-200" />
        <div className="h-64 bg-white border border-zinc-200" />
        <div className="h-64 bg-white border border-zinc-200 lg:col-span-2" />
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  
  const [widgets, setWidgets] = useState<WidgetConfig[]>([
    { id: 'scout', label: 'Радар Скаута', isVisible: true },
    { id: 'tasks', label: 'Горящие задачи', isVisible: true },
    { id: 'schedule', label: 'Календарь на день', isVisible: true },
    { id: 'quarantine', label: 'Карантин (Лиды)', isVisible: true },
    { id: 'finance', label: 'Финансовый пульс', isVisible: true },
  ]);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 300);
    return () => clearTimeout(timer);
  }, []);

  const toggleWidget = (id: WidgetId) => {
    setWidgets(prev => prev.map(w => w.id === id ? { ...w, isVisible: !w.isVisible } : w));
  };

  const isVisible = (id: WidgetId) => widgets.find(w => w.id === id)?.isVisible ?? false;

  if (!isLoaded) return <Skeleton />;

  return (
    <div className="h-full bg-zinc-50 text-zinc-900 flex flex-col overflow-hidden relative">
      <div className="flex-1 overflow-y-auto p-8 lg:p-12 max-w-7xl mx-auto w-full flex flex-col">
        
        {/* Header & Config Toggle */}
        <header className="flex items-end justify-between mb-10 pb-6 border-b border-zinc-200">
          <div>
            <h1 className="text-2xl font-medium tracking-tight text-zinc-900 uppercase">Командный центр</h1>
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mt-2 block">
              Оперативная сводка
            </span>
          </div>
          
          <button 
            onClick={() => setIsConfigOpen(!isConfigOpen)}
            className={`flex items-center gap-2 px-4 py-2 text-[10px] font-mono uppercase tracking-widest transition-colors border ${isConfigOpen ? 'bg-zinc-900 text-white border-zinc-900' : 'bg-white text-zinc-500 border-zinc-200 hover:border-zinc-300 hover:text-zinc-900'}`}
          >
            <Settings2 className="w-3.5 h-3.5" />
            Настроить панель
          </button>
        </header>

        {/* Configuration Panel */}
        <AnimatePresence>
          {isConfigOpen && (
            <motion.div 
              initial={{ height: 0, opacity: 0, marginBottom: 0 }}
              animate={{ height: 'auto', opacity: 1, marginBottom: 40 }}
              exit={{ height: 0, opacity: 0, marginBottom: 0 }}
              className="overflow-hidden"
            >
              <div className="bg-white border border-zinc-200 p-6 flex flex-col gap-4">
                <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">Конфигурация виджетов</span>
                <div className="flex flex-wrap gap-4">
                  {widgets.map(widget => (
                    <label key={widget.id} className="flex items-center gap-2 cursor-pointer group">
                      <div className={`w-4 h-4 border flex items-center justify-center transition-colors ${widget.isVisible ? 'bg-zinc-900 border-zinc-900' : 'bg-transparent border-zinc-300 group-hover:border-zinc-400'}`}>
                        {widget.isVisible && <CheckCircle2 className="w-3 h-3 text-white" />}
                      </div>
                      <span className={`text-xs font-mono uppercase tracking-widest transition-colors ${widget.isVisible ? 'text-zinc-900' : 'text-zinc-500'}`}>
                        {widget.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bento Grid */}
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-min">
          <AnimatePresence mode="popLayout">
            
            {/* WIDGET 1: SCOUT ALERTS */}
            {isVisible('scout') && (
              <motion.div 
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="bg-white border border-zinc-200 flex flex-col lg:col-span-2 row-span-2"
              >
                <div className="p-4 border-b border-zinc-100 flex justify-between items-center bg-zinc-50/50">
                  <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                    <AlertCircle className="w-3.5 h-3.5" />
                    Радар Скаута
                  </span>
                  <span className="text-[10px] font-mono text-zinc-400">Обновлено: Только что</span>
                </div>
                <div className="flex flex-col flex-1">
                  {MOCK_SCOUT_ALERTS.map((alert, idx) => (
                    <div key={alert.id} className={`p-5 flex flex-col gap-2 ${idx !== MOCK_SCOUT_ALERTS.length - 1 ? 'border-b border-zinc-100' : ''} hover:bg-zinc-50 transition-colors cursor-pointer group`}>
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-mono font-medium text-zinc-900 group-hover:underline decoration-zinc-300 underline-offset-4">{alert.caseNumber}</span>
                          {alert.isCritical && <span className="px-1.5 py-0.5 bg-rose-50 text-rose-600 text-[10px] font-mono uppercase tracking-widest border border-rose-100">Важно</span>}
                        </div>
                        <span className="text-[10px] font-mono text-zinc-400">{alert.time}</span>
                      </div>
                      <span className="text-xs text-zinc-500">{alert.court}</span>
                      <p className="text-sm text-zinc-900 mt-1 leading-relaxed">{alert.update}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* WIDGET 2: BURNING TASKS */}
            {isVisible('tasks') && (
              <motion.div 
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="bg-white border border-zinc-200 flex flex-col row-span-2"
              >
                <div className="p-4 border-b border-zinc-100 flex justify-between items-center bg-zinc-50/50">
                  <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5" />
                    Горящие задачи
                  </span>
                </div>
                <div className="flex flex-col flex-1 p-5 gap-4">
                  {MOCK_TASKS.map(task => (
                    <div key={task.id} className="flex flex-col gap-1.5 group cursor-pointer">
                      <div className="flex justify-between items-start gap-4">
                        <span className="text-sm text-zinc-900 leading-snug group-hover:text-zinc-600 transition-colors">{task.title}</span>
                        <span className={`text-[10px] font-mono uppercase tracking-widest shrink-0 ${task.isOverdue ? 'text-rose-600 font-bold' : 'text-zinc-400'}`}>
                          {task.dueDate}
                        </span>
                      </div>
                      <span className="text-xs font-mono text-zinc-400">{task.caseRef}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* WIDGET 3: TODAY'S SCHEDULE */}
            {isVisible('schedule') && (
              <motion.div 
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="bg-white border border-zinc-200 flex flex-col lg:col-span-2"
              >
                <div className="p-4 border-b border-zinc-100 flex justify-between items-center bg-zinc-50/50">
                  <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                    <CalendarIcon className="w-3.5 h-3.5" />
                    Календарь на день
                  </span>
                </div>
                <div className="flex flex-col p-5 gap-6">
                  {MOCK_SCHEDULE.map(item => (
                    <div key={item.id} className="flex gap-6 items-start">
                      <div className="w-12 text-right shrink-0">
                        <span className="text-sm font-mono text-zinc-900">{item.time}</span>
                      </div>
                      <div className="flex flex-col gap-1 border-l-2 border-zinc-200 pl-4 relative">
                        <div className="absolute w-2 h-2 bg-white border-2 border-zinc-900 rounded-full -left-[5px] top-1.5" />
                        <span className="text-sm font-medium text-zinc-900">{item.title}</span>
                        <span className="text-xs text-zinc-500">{item.location}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* WIDGET 4: QUARANTINE (LEADS) */}
            {isVisible('quarantine') && (
              <motion.div 
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="bg-white border border-zinc-200 flex flex-col"
              >
                <div className="p-4 border-b border-zinc-100 flex justify-between items-center bg-zinc-50/50">
                  <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                    <Inbox className="w-3.5 h-3.5" />
                    Карантин
                  </span>
                  <span className="px-2 py-0.5 bg-zinc-100 text-zinc-900 text-[10px] font-mono">{MOCK_LEADS.length} НОВЫХ</span>
                </div>
                <div className="flex flex-col flex-1 p-5 gap-4">
                  {MOCK_LEADS.map(lead => (
                    <div key={lead.id} className="flex flex-col gap-1 group cursor-pointer">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-zinc-900">{lead.name}</span>
                        <span className="text-[10px] font-mono text-zinc-400">{lead.time}</span>
                      </div>
                      <span className="text-xs text-zinc-500 truncate">{lead.issue}</span>
                    </div>
                  ))}
                  <button className="mt-2 text-[10px] font-mono uppercase tracking-widest text-zinc-500 hover:text-zinc-900 transition-colors flex items-center gap-1 w-max">
                    В коммерческий контур <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </motion.div>
            )}

            {/* WIDGET 5: FINANCIAL PULSE */}
            {isVisible('finance') && (
              <motion.div 
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="bg-white border border-zinc-200 flex flex-col"
              >
                <div className="p-4 border-b border-zinc-100 flex justify-between items-center bg-zinc-50/50">
                  <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                    <Landmark className="w-3.5 h-3.5" />
                    Финансовый пульс
                  </span>
                </div>
                <div className="flex flex-col flex-1 p-6 justify-center items-center text-center gap-2">
                  <span className="text-4xl font-mono tracking-tight text-rose-600">2</span>
                  <span className="text-xs font-mono uppercase tracking-widest text-zinc-500">Договора с просроченным авансом</span>
                  <span className="text-[10px] text-zinc-400 mt-2 max-w-[200px] leading-relaxed">Производство по данным делам заблокировано до поступления средств.</span>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </motion.div>

      </div>
    </div>
  );
}
