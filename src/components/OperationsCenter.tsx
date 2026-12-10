"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar as CalendarIcon, CheckSquare, AlertTriangle, FileCode2, Clock, ChevronRight, ChevronLeft, Info, Check } from 'lucide-react';

// --- Types ---
type Priority = 'critical' | 'active' | 'background';
type EventType = 'hearing' | 'meeting' | 'deadline';

interface Task {
  id: string;
  title: string;
  caseId: string;
  deadline: string;
  priority: Priority;
  isAutomated: boolean;
  note?: string;
  completed: boolean;
  isOverdue?: boolean;
}

interface CalendarEvent {
  id: string;
  date: string;
  time: string;
  title: string;
  type: EventType;
  attorney: string;
  location: string;
}

// --- Mock Data ---
const mockTasks: Task[] = [
  { 
    id: 't1', 
    title: 'Подготовить отзыв на исковое заявление', 
    caseId: 'А75-1024/2026', 
    deadline: 'Вчера, 18:00', 
    priority: 'critical', 
    isAutomated: true, 
    note: 'Основания_для_отзыва.md\n\n- Истек срок исковой давности (ст. 196 ГК РФ)\n- Отсутствуют первичные доказательства поставки товара', 
    completed: false,
    isOverdue: true
  },
  { 
    id: 't2', 
    title: 'Согласовать проект мирового соглашения с доверителем', 
    caseId: 'А75-883/2025', 
    deadline: 'Завтра, 12:00', 
    priority: 'active', 
    isAutomated: false, 
    completed: false 
  },
  { 
    id: 't3', 
    title: 'Оплатить государственную пошлину за подачу апелляции', 
    caseId: 'А75-3301/2026', 
    deadline: '15.04.2026', 
    priority: 'background', 
    isAutomated: false, 
    completed: true 
  },
  { 
    id: 't4', 
    title: 'Направить адвокатский запрос в ФНС', 
    caseId: 'А40-9912/2026', 
    deadline: 'Сегодня, 19:00', 
    priority: 'critical', 
    isAutomated: false, 
    completed: false 
  },
];

const mockEvents: CalendarEvent[] = [
  { id: 'e1', date: '2026-04-15', time: '10:00', title: 'Предварительное судебное заседание', type: 'hearing', attorney: 'В.В. Устюжин', location: 'АС ХМАО - Югры, зал 404' },
  { id: 'e2', date: '2026-04-15', time: '11:30', title: 'Основное заседание по делу А75-883/2025', type: 'hearing', attorney: 'В.В. Устюжин', location: 'АС ХМАО - Югры, зал 302' }, // CONFLICT!
  { id: 'e3', date: '2026-04-18', time: '15:00', title: 'Встреча с клиентом (ООО «СургутНефтеХим»)', type: 'meeting', attorney: 'И.П. Пирожков', location: 'Переговорная 1' },
  { id: 'e4', date: '2026-04-20', time: '23:59', title: 'Истекает срок подачи кассационной жалобы', type: 'deadline', attorney: 'В.В. Устюжин', location: 'Мой Арбитр' },
  { id: 'e5', date: '2026-04-08', time: '09:30', title: 'Ознакомление с материалами дела', type: 'hearing', attorney: 'И.П. Пирожков', location: 'АС ХМАО - Югры' },
];

// --- Helpers ---
const getEventsForDate = (date: string) => mockEvents.filter(e => e.date === date).sort((a, b) => a.time.localeCompare(b.time));

const checkConflict = (events: CalendarEvent[]) => {
  const hearings = events.filter(e => e.type === 'hearing');
  if (hearings.length < 2) return false;
  const attorneys = hearings.map(h => h.attorney);
  return new Set(attorneys).size !== attorneys.length; // True if duplicate attorney on same day for hearings
};

// --- Components ---

function Skeleton() {
  return (
    <div className="min-h-full bg-white p-8 lg:p-12 flex flex-col gap-8 w-full animate-pulse max-w-7xl mx-auto">
      <div className="w-48 h-4 bg-zinc-100 rounded-none mb-4" />
      <div className="flex gap-8 border-b border-zinc-200 pb-px">
        <div className="w-32 h-6 bg-zinc-200 rounded-none" />
        <div className="w-32 h-6 bg-zinc-100 rounded-none" />
      </div>
      <div className="grid grid-cols-7 gap-px bg-zinc-200 mt-8">
        {Array.from({ length: 35 }).map((_, i) => (
          <div key={i} className="h-24 bg-white" />
        ))}
      </div>
    </div>
  );
}

export default function OperationsCenter() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState<'calendar' | 'tasks'>('calendar');
  const [tasks, setTasks] = useState<Task[]>(mockTasks);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 600);
    return () => clearTimeout(timer);
  }, []);

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  if (!isLoaded) return <Skeleton />;

  // Calendar Grid Generation (April 2026)
  const daysInMonth = 30;
  const firstDayOfWeek = 2; // Wednesday (0=Mon, 1=Tue, 2=Wed)
  const calendarGrid = Array.from({ length: 35 }, (_, i) => {
    const dayNum = i - firstDayOfWeek + 1;
    if (dayNum > 0 && dayNum <= daysInMonth) return { date: `2026-04-${dayNum.toString().padStart(2, '0')}`, dayNum };
    return null;
  });

  return (
    <div className="min-h-full bg-white text-zinc-900 flex flex-col">
      
      {/* Header & Internal Tabs */}
      <header className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm px-8 lg:px-12 pt-8 lg:pt-12 flex flex-col gap-8 w-full border-b border-zinc-200">
        <div className="max-w-7xl mx-auto w-full flex flex-col gap-8">
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <h1 className="text-xl font-medium tracking-tight text-zinc-900">Операционный центр</h1>
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mt-1">
                Управление временем и задачами
              </span>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="text-xs font-mono text-zinc-500 flex items-center gap-2 px-3 py-1.5 border border-zinc-200 bg-white">
                <Clock className="w-3.5 h-3.5" />
                <span>Апрель 2026</span>
              </div>
            </div>
          </div>

          <div className="flex gap-8">
            <button 
              onClick={() => setActiveTab('calendar')}
              className={`pb-3 text-xs font-mono uppercase tracking-widest transition-colors relative ${
                activeTab === 'calendar' ? 'text-zinc-900' : 'text-zinc-400 hover:text-zinc-600'
              }`}
            >
              Календарь
              {activeTab === 'calendar' && (
                <motion.div layoutId="activeTabIndicatorOps" className="absolute bottom-0 left-0 right-0 h-0.5 bg-zinc-900" />
              )}
            </button>
            <button 
              onClick={() => setActiveTab('tasks')}
              className={`pb-3 text-xs font-mono uppercase tracking-widest transition-colors relative ${
                activeTab === 'tasks' ? 'text-zinc-900' : 'text-zinc-400 hover:text-zinc-600'
              }`}
            >
              Задачи на сегодня
              {activeTab === 'tasks' && (
                <motion.div layoutId="activeTabIndicatorOps" className="absolute bottom-0 left-0 right-0 h-0.5 bg-zinc-900" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="p-8 lg:p-12 max-w-7xl mx-auto w-full">
        <AnimatePresence mode="wait">
          
          {/* TAB 1: CALENDAR */}
          {activeTab === 'calendar' && (
            <motion.div 
              key="calendar"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col"
            >
              <div className="grid grid-cols-7 gap-px bg-zinc-200 border border-zinc-200">
                {/* Days of week header */}
                {['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'].map(day => (
                  <div key={day} className="bg-zinc-50 p-2 text-[10px] font-mono text-zinc-500 uppercase tracking-widest text-center">
                    {day}
                  </div>
                ))}
                
                {/* Calendar Grid */}
                {calendarGrid.map((day, i) => {
                  if (!day) return <div key={`empty-${i}`} className="bg-zinc-50/50 min-h-[120px]" />;
                  
                  const dayEvents = getEventsForDate(day.date);
                  const hasOverlap = checkConflict(dayEvents);

                  return (
                    <div key={day.date} className="bg-white min-h-[120px] p-2 flex flex-col gap-2 group hover:bg-zinc-50 transition-colors relative">
                      <div className="flex items-center justify-between">
                        <span className={`text-xs font-mono ${day.dayNum === 12 ? 'bg-zinc-900 text-white px-1.5 py-0.5' : 'text-zinc-400 group-hover:text-zinc-900'}`}>
                          {day.dayNum}
                        </span>
                        {hasOverlap && (
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                        )}
                      </div>
                      
                      <div className="flex flex-col gap-1.5">
                        {dayEvents.map(event => (
                          <div key={event.id} className="flex flex-col gap-0.5">
                            <div className="flex items-center gap-1">
                              <span className="text-[9px] font-mono text-zinc-500">{event.time}</span>
                              {event.type === 'hearing' && <div className="w-1.5 h-1.5 bg-zinc-900 rounded-none" />}
                              {event.type === 'meeting' && <div className="w-1.5 h-1.5 border border-zinc-900 rounded-none" />}
                              {event.type === 'deadline' && <div className="w-1.5 h-1.5 bg-rose-600 rounded-none" />}
                            </div>
                            <span className={`text-[10px] leading-tight ${hasOverlap && event.type === 'hearing' ? 'text-rose-600 font-medium' : 'text-zinc-700'}`}>
                              {event.title}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Overlap Warning Tooltip (Visible on hover if conflict exists) */}
                      {hasOverlap && (
                        <div className="absolute top-full left-0 mt-2 w-48 bg-white border border-rose-200 shadow-lg p-3 z-10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                          <div className="flex items-start gap-2">
                            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                            <div className="flex flex-col gap-1">
                              <span className="text-[10px] font-mono text-rose-600 uppercase tracking-widest">Накладка в расписании</span>
                              <span className="text-xs text-zinc-700">Обнаружено два судебных заседания у одного юриста в один день.</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              
              <div className="mt-6 flex items-center gap-6 text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                <div className="flex items-center gap-2"><div className="w-2 h-2 bg-zinc-900" /> Судебное заседание</div>
                <div className="flex items-center gap-2"><div className="w-2 h-2 border border-zinc-900" /> Встреча</div>
                <div className="flex items-center gap-2"><div className="w-2 h-2 bg-rose-600" /> Процессуальный дедлайн</div>
              </div>
            </motion.div>
          )}

          {/* TAB 2: TASKS */}
          {activeTab === 'tasks' && (
            <motion.div 
              key="tasks"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-12"
            >
              {/* Priority Group: CRITICAL */}
              <section className="flex flex-col gap-4">
                <h2 className="text-[10px] font-mono text-rose-600 uppercase tracking-widest border-b border-rose-100 pb-2">
                  Критично (Сегодня)
                </h2>
                <div className="flex flex-col gap-3">
                  {tasks.filter(t => t.priority === 'critical').map(task => (
                    <div key={task.id} className={`flex flex-col p-4 border transition-colors ${task.completed ? 'border-zinc-200 bg-zinc-50 opacity-50' : task.isOverdue ? 'border-rose-500 bg-rose-50' : 'border-rose-200 bg-rose-50/30'}`}>
                      <div className="flex items-start gap-4">
                        <button onClick={() => toggleTask(task.id)} className={`mt-0.5 shrink-0 w-4 h-4 border flex items-center justify-center transition-colors ${task.completed ? 'bg-zinc-900 border-zinc-900' : 'border-zinc-400 hover:border-zinc-900'}`}>
                          {task.completed && <Check className="w-3 h-3 text-white" />}
                        </button>
                        <div className="flex flex-col gap-2 flex-1">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex items-center gap-2">
                              <span className={`text-sm font-medium ${task.completed ? 'text-zinc-500 line-through' : 'text-zinc-900'}`}>{task.title}</span>
                              {task.isOverdue && !task.completed && (
                                <span className="flex items-center gap-1 text-[9px] font-mono text-rose-600 bg-rose-100 px-1.5 py-0.5 uppercase tracking-widest">
                                  <AlertTriangle className="w-3 h-3" /> Просрочено
                                </span>
                              )}
                            </div>
                            <span className={`text-[10px] font-mono shrink-0 ${task.isOverdue && !task.completed ? 'text-rose-600 font-bold' : 'text-zinc-500'}`}>{task.deadline}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-[10px] font-mono bg-white border border-zinc-200 px-1.5 py-0.5 text-zinc-600">{task.caseId}</span>
                            {task.isAutomated && (
                              <span className="text-[9px] font-mono text-zinc-500 bg-zinc-100 px-1.5 py-0.5 flex items-center gap-1">
                                <Info className="w-3 h-3" /> Автоматически создано службой мониторинга
                              </span>
                            )}
                          </div>
                          {task.note && !task.completed && (
                            <div className="mt-2 p-3 bg-white border border-zinc-200 flex flex-col gap-2">
                              <div className="flex items-center gap-2 text-[10px] font-mono text-zinc-400 uppercase tracking-widest">
                                <FileCode2 className="w-3 h-3" />
                                Obsidian Protocol Note
                              </div>
                              <pre className="text-xs font-mono text-zinc-700 whitespace-pre-wrap font-sans">{task.note}</pre>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Priority Group: ACTIVE */}
              <section className="flex flex-col gap-4">
                <h2 className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest border-b border-zinc-200 pb-2">
                  В работе
                </h2>
                <div className="flex flex-col gap-3">
                  {tasks.filter(t => t.priority === 'active').map(task => (
                    <div key={task.id} className={`flex flex-col p-4 border transition-colors ${task.completed ? 'border-zinc-200 bg-zinc-50 opacity-50' : 'border-zinc-200 bg-white hover:border-zinc-300'}`}>
                      <div className="flex items-start gap-4">
                        <button onClick={() => toggleTask(task.id)} className={`mt-0.5 shrink-0 w-4 h-4 border flex items-center justify-center transition-colors ${task.completed ? 'bg-zinc-900 border-zinc-900' : 'border-zinc-400 hover:border-zinc-900'}`}>
                          {task.completed && <Check className="w-3 h-3 text-white" />}
                        </button>
                        <div className="flex flex-col gap-2 flex-1">
                          <div className="flex items-start justify-between gap-4">
                            <span className={`text-sm font-medium ${task.completed ? 'text-zinc-500 line-through' : 'text-zinc-900'}`}>{task.title}</span>
                            <span className="text-[10px] font-mono text-zinc-500 shrink-0">{task.deadline}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-[10px] font-mono bg-zinc-50 border border-zinc-200 px-1.5 py-0.5 text-zinc-600">{task.caseId}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Priority Group: BACKGROUND */}
              <section className="flex flex-col gap-4">
                <h2 className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest border-b border-zinc-100 pb-2">
                  Фон
                </h2>
                <div className="flex flex-col gap-3">
                  {tasks.filter(t => t.priority === 'background').map(task => (
                    <div key={task.id} className={`flex flex-col p-4 border transition-colors ${task.completed ? 'border-zinc-100 bg-zinc-50/50 opacity-50' : 'border-zinc-200 bg-white'}`}>
                      <div className="flex items-start gap-4">
                        <button onClick={() => toggleTask(task.id)} className={`mt-0.5 shrink-0 w-4 h-4 border flex items-center justify-center transition-colors ${task.completed ? 'bg-zinc-400 border-zinc-400' : 'border-zinc-300 hover:border-zinc-900'}`}>
                          {task.completed && <Check className="w-3 h-3 text-white" />}
                        </button>
                        <div className="flex flex-col gap-2 flex-1">
                          <div className="flex items-start justify-between gap-4">
                            <span className={`text-sm font-medium ${task.completed ? 'text-zinc-400 line-through' : 'text-zinc-700'}`}>{task.title}</span>
                            <span className="text-[10px] font-mono text-zinc-400 shrink-0">{task.deadline}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-[10px] font-mono bg-zinc-50 border border-zinc-100 px-1.5 py-0.5 text-zinc-500">{task.caseId}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
