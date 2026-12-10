"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, UploadCloud, CheckCircle2, Circle, Clock, FileText, ShieldCheck } from 'lucide-react';

// --- Types ---
type EventStatus = 'Завершено' | 'Текущее' | 'Ожидается';
type DocumentStatus = 'Ожидает загрузки' | 'На проверке' | 'Принято';

interface TimelineEvent {
  id: string;
  date: string;
  title: string;
  description: string;
  status: EventStatus;
}

interface RequiredDocument {
  id: string;
  title: string;
  description: string;
  status: DocumentStatus;
}

interface ClientSession {
  clientName: string;
  caseId: string;
  jurisdiction: string;
  leadAttorney: string;
  currentPhase: string;
  progressPercentage: number;
  events: TimelineEvent[];
  requiredDocuments: RequiredDocument[];
}

// --- Mock Data ---
const mockClientSession: ClientSession = {
  clientName: 'ООО «Вектор»',
  caseId: 'А40-2023/8472',
  jurisdiction: 'Арбитражный суд г. Москвы',
  leadAttorney: 'Элеонора Вэнс',
  currentPhase: 'ФАЗА 2: Подготовка к судебному заседанию',
  progressPercentage: 45,
  events: [
    { id: 'ev-1', date: '14.10.2023', title: 'Инициация производства', description: 'Формирование правовой позиции и подписание договора на оказание юридических услуг.', status: 'Завершено' },
    { id: 'ev-2', date: '15.11.2023', title: 'Подача искового заявления', description: 'Исковое заявление зарегистрировано в канцелярии суда.', status: 'Завершено' },
    { id: 'ev-3', date: '20.04.2026', title: 'Сбор доказательной базы', description: 'Анализ встречных требований и подготовка дополнительных процессуальных документов.', status: 'Текущее' },
    { id: 'ev-4', date: '15.05.2026', title: 'Заседание Арбитражного суда', description: 'Рассмотрение дела по существу в суде первой инстанции.', status: 'Ожидается' },
    { id: 'ev-5', date: '30.05.2026', title: 'Вынесение решения', description: 'Оглашение резолютивной части решения суда.', status: 'Ожидается' },
  ],
  requiredDocuments: [
    { id: 'doc-1', title: 'Акт сверки взаиморасчетов за Q3 2023', description: 'Оригинал с подписью генерального директора и печатью организации.', status: 'Принято' },
    { id: 'doc-2', title: 'Выписка из ЕГРЮЛ', description: 'Расширенная выписка, полученная не позднее 30 дней назад.', status: 'На проверке' },
    { id: 'doc-3', title: 'Доверенность на представителя', description: 'Нотариально заверенная копия доверенности на ведение дел в суде.', status: 'Ожидает загрузки' },
  ]
};

// --- Components ---

function Skeleton() {
  return (
    <div className="min-h-full bg-white p-8 lg:p-16 flex flex-col gap-16 w-full animate-pulse max-w-6xl mx-auto">
      {/* Header Skeleton */}
      <div className="flex flex-col gap-6">
        <div className="w-32 h-3 bg-zinc-100 rounded-none" />
        <div className="w-3/4 h-12 bg-zinc-100 rounded-none" />
        <div className="w-full h-px bg-zinc-100 mt-4" />
      </div>
      
      {/* Body Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
        <div className="lg:col-span-5 flex flex-col gap-8">
          <div className="w-48 h-4 bg-zinc-100 rounded-none" />
          <div className="pl-4 border-l border-zinc-100 flex flex-col gap-8 ml-2">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="flex flex-col gap-2">
                <div className="w-20 h-3 bg-zinc-100 rounded-none" />
                <div className="w-48 h-4 bg-zinc-200 rounded-none" />
              </div>
            ))}
          </div>
        </div>
        <div className="lg:col-span-7 flex flex-col gap-8">
          <div className="w-48 h-4 bg-zinc-100 rounded-none" />
          <div className="w-full h-48 border border-zinc-100 bg-zinc-50/50 rounded-none" />
          <div className="flex flex-col gap-4 mt-4">
            {[1, 2].map(i => (
              <div key={i} className="w-full h-16 border border-zinc-100 bg-white rounded-none" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ClientPortal() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [data, setData] = useState<ClientSession | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setData(mockClientSession);
      setIsLoaded(true);
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  if (!isLoaded || !data) return <Skeleton />;

  return (
    <div className="h-full bg-white text-zinc-900 overflow-y-auto">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        className="max-w-6xl mx-auto p-8 lg:p-16 flex flex-col gap-16"
      >
        {/* Status Header */}
        <header className="flex flex-col gap-8">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <div className="flex flex-col gap-4">
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                Статус производства // Дело {data.caseId}
              </span>
              <h1 className="text-4xl lg:text-5xl font-serif font-medium tracking-tight text-zinc-900">
                {data.currentPhase}
              </h1>
            </div>
            <div className="flex flex-col gap-1 text-right">
              <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">Ведущий адвокат</span>
              <span className="text-sm font-medium text-zinc-900">{data.leadAttorney}</span>
            </div>
          </div>

          {/* Minimalist Progress Bar */}
          <div className="flex flex-col gap-3 mt-4">
            <div className="flex justify-between items-center text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
              <span>Прогресс</span>
              <span>{data.progressPercentage}%</span>
            </div>
            <div className="w-full h-px bg-zinc-200 relative">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${data.progressPercentage}%` }}
                transition={{ duration: 1.5, ease: "easeOut", delay: 0.2 }}
                className="absolute top-0 left-0 h-full bg-zinc-900"
              />
            </div>
          </div>
        </header>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-24">
          
          {/* Left Column: Chronology */}
          <section className="lg:col-span-5 flex flex-col gap-8">
            <h2 className="text-xs font-mono text-zinc-500 uppercase tracking-widest flex items-center gap-3">
              <Clock className="w-4 h-4" />
              Хронология и действия
            </h2>
            
            <div className="border-l border-zinc-200 ml-2 mt-2 flex flex-col gap-8">
              {data.events.map((event, index) => (
                <motion.div 
                  key={event.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 + 0.3, type: 'spring', stiffness: 500, damping: 40 }}
                  className="relative pl-8"
                >
                  {/* Timeline Node */}
                  <div className={`absolute left-[-4.5px] top-1.5 w-2 h-2 rounded-full ${
                    event.status === 'Завершено' ? 'bg-zinc-300' :
                    event.status === 'Текущее' ? 'bg-zinc-900 shadow-[0_0_0_4px_rgba(24,24,27,0.1)]' :
                    'bg-white border border-zinc-300'
                  }`} />
                  
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-3">
                      <span className={`text-xs font-mono ${event.status === 'Ожидается' ? 'text-zinc-400' : 'text-zinc-500'}`}>
                        {event.date}
                      </span>
                      {event.status === 'Текущее' && (
                        <span className="text-[9px] font-mono bg-zinc-100 text-zinc-900 px-1.5 py-0.5 uppercase tracking-widest">
                          Активно
                        </span>
                      )}
                    </div>
                    <h3 className={`text-sm font-medium ${event.status === 'Ожидается' ? 'text-zinc-500' : 'text-zinc-900'}`}>
                      {event.title}
                    </h3>
                    <p className={`text-xs leading-relaxed mt-1 ${event.status === 'Ожидается' ? 'text-zinc-400' : 'text-zinc-600'}`}>
                      {event.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>

          {/* Right Column: Secure Dropzone & Documents */}
          <section className="lg:col-span-7 flex flex-col gap-8">
            <h2 className="text-xs font-mono text-zinc-500 uppercase tracking-widest flex items-center gap-3">
              <ShieldCheck className="w-4 h-4" />
              Защищенный обмен документами
            </h2>

            {/* Dropzone */}
            <div className="w-full border border-dashed border-zinc-300 bg-zinc-50/50 p-8 lg:p-12 flex flex-col items-center justify-center text-center gap-4 cursor-pointer hover:bg-zinc-50 transition-colors group">
              <div className="w-10 h-10 bg-white border border-zinc-200 flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform duration-300">
                <UploadCloud className="w-5 h-5 text-zinc-400 group-hover:text-zinc-900 transition-colors" />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-sm font-medium text-zinc-900">Перетащите файлы сюда или нажмите для выбора</span>
                <span className="text-xs font-mono text-zinc-500">Система протоколирования загружена. Поддерживаются PDF, DOCX, JPG.</span>
              </div>
              
              {/* Security Reassurance */}
              <div className="mt-4 flex items-center gap-2 text-[10px] font-mono text-zinc-400 uppercase tracking-widest bg-white px-3 py-1.5 border border-zinc-200">
                <Lock className="w-3 h-3" />
                <span>Сквозное шифрование. Доступно только вашим адвокатам.</span>
              </div>
            </div>

            {/* Required Documents List */}
            <div className="flex flex-col gap-4 mt-4">
              <h3 className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-2">Запрошенные документы</h3>
              
              {data.requiredDocuments.map((doc, index) => (
                <motion.div 
                  key={doc.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 + 0.5, type: 'spring', stiffness: 500, damping: 40 }}
                  className="flex items-start justify-between p-4 border border-zinc-200 bg-white"
                >
                  <div className="flex items-start gap-4">
                    <div className="mt-0.5">
                      {doc.status === 'Принято' ? (
                        <CheckCircle2 className="w-4 h-4 text-zinc-900" />
                      ) : doc.status === 'На проверке' ? (
                        <Clock className="w-4 h-4 text-zinc-400" />
                      ) : (
                        <Circle className="w-4 h-4 text-zinc-300" />
                      )}
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className={`text-sm font-medium ${doc.status === 'Принято' ? 'text-zinc-900 line-through opacity-50' : 'text-zinc-900'}`}>
                        {doc.title}
                      </span>
                      <span className="text-xs text-zinc-500 leading-relaxed max-w-md">
                        {doc.description}
                      </span>
                    </div>
                  </div>
                  
                  <div className="shrink-0 ml-4">
                    <span className={`text-[10px] font-mono uppercase tracking-widest px-2 py-1 border ${
                      doc.status === 'Принято' ? 'border-zinc-200 text-zinc-500 bg-zinc-50' :
                      doc.status === 'На проверке' ? 'border-zinc-300 text-zinc-600 bg-zinc-50' :
                      'border-zinc-900 text-zinc-900 bg-white'
                    }`}>
                      {doc.status}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>

          </section>
        </div>
        
        {/* Footer */}
        <footer className="mt-12 pt-8 border-t border-zinc-200 flex justify-between items-center text-[10px] font-mono text-zinc-400 uppercase tracking-widest">
          <span>Protokol OS // Клиентский портал</span>
          <span className="flex items-center gap-2">
            <ShieldCheck className="w-3 h-3" />
            Безопасное соединение
          </span>
        </footer>
      </motion.div>
    </div>
  );
}
