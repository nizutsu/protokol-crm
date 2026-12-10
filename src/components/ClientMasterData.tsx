"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, ArrowLeft, FileText, Briefcase, RefreshCw, Radar, ChevronRight, ChevronDown, Building2, User as UserIcon, FileCode2 } from 'lucide-react';

// --- Types ---
type ClientType = 'ЮЛ' | 'ФЛ' | 'ИП';

interface ClientDoc {
  id: string;
  name: string;
  date: string;
  size: string;
  type: 'pdf' | 'md' | 'docx';
}

interface ScoutLog {
  id: string;
  timestamp: string;
  message: string;
}

interface CaseStage {
  id: string;
  name: string;
  status: 'completed' | 'active' | 'pending';
}

interface CaseEvent {
  id: string;
  date: string;
  title: string;
  type: 'filing' | 'hearing' | 'milestone';
}

interface PostalTracking {
  id: string;
  rpo: string;
  type: string;
  status: string;
  updatedAt: string;
}

interface ClientCase {
  id: string;
  caseNumber: string;
  court: string;
  status: string;
  attorney: string;
  scoutUrl: string;
  scoutLogs: ScoutLog[];
  stages: CaseStage[];
  timeline: CaseEvent[];
}

interface ClientData {
  id: string;
  type: ClientType;
  name: string;
  inn: string;
  kpp?: string;
  ogrn?: string;
  snils?: string;
  address: string;
  status: 'Активен' | 'В архиве' | 'На паузе';
  ltv: number;
  documents: ClientDoc[];
  cases: ClientCase[];
  postalTracking?: PostalTracking[];
}

// --- Mock Data ---
const mockClients: ClientData[] = [
  {
    id: 'cl-001',
    type: 'ЮЛ',
    name: 'ООО «СургутНефтеХим»',
    inn: '8602123456',
    kpp: '860201001',
    ogrn: '1158602001234',
    address: 'ХМАО - Югра, г. Сургут, ул. Ленина, д. 1, офис 404',
    status: 'Активен',
    ltv: 12500000,
    documents: [
      { id: 'd1', name: 'Договор_оказания_услуг.md', date: '12.01.2026', size: '12 KB', type: 'md' },
      { id: 'd2', name: 'Выписка_ЕГРЮЛ_СургутНефтеХим.pdf', date: '10.01.2026', size: '1.2 MB', type: 'pdf' },
      { id: 'd3', name: 'Стратегия_защиты_А41.md', date: '15.02.2026', size: '8 KB', type: 'md' },
    ],
    postalTracking: [
      { id: 'pt-1', rpo: '12345678901234', type: 'Ценное письмо с описью', status: 'Ожидает в отделении', updatedAt: 'Сегодня, 10:00' },
      { id: 'pt-2', rpo: '98765432109876', type: 'Заказное письмо', status: 'Вручено', updatedAt: '10.04.2026' }
    ],
    cases: [
      {
        id: 'cs-101',
        caseNumber: 'А75-1024/2026',
        court: 'Арбитражный суд ХМАО - Югры',
        status: 'Подготовка к заседанию',
        attorney: 'И.П. Пирожков',
        scoutUrl: 'https://kad.arbitr.ru/Card/a75-1024-2026',
        scoutLogs: [
          { id: 'sl-1', timestamp: 'Сегодня, 08:30', message: 'Служба синхронизации обновила статус: Заседание назначено на 15.05.2026.' },
          { id: 'sl-2', timestamp: 'Вчера, 19:45', message: 'Парсинг страницы завершен. Изменений не обнаружено.' }
        ],
        stages: [
          { id: 'st-1', name: 'Претензионный порядок', status: 'completed' },
          { id: 'st-2', name: 'Подача иска', status: 'completed' },
          { id: 'st-3', name: 'Первая инстанция', status: 'active' },
          { id: 'st-4', name: 'Апелляция', status: 'pending' },
        ],
        timeline: [
          { id: 'te-1', date: '10.04.2026', title: 'Опубликовано определение о принятии искового заявления', type: 'filing' },
          { id: 'te-2', date: '15.05.2026', title: 'Предварительное судебное заседание', type: 'hearing' },
        ]
      },
      {
        id: 'cs-102',
        caseNumber: 'А75-883/2025',
        court: 'Арбитражный суд ХМАО - Югры',
        status: 'Апелляция',
        attorney: 'В.В. Устюжин',
        scoutUrl: '',
        scoutLogs: [],
        stages: [
          { id: 'st-1', name: 'Первая инстанция', status: 'completed' },
          { id: 'st-2', name: 'Апелляция', status: 'active' },
          { id: 'st-3', name: 'Кассация', status: 'pending' },
        ],
        timeline: [
          { id: 'te-3', date: '20.03.2026', title: 'Подана апелляционная жалоба', type: 'filing' },
        ]
      }
    ]
  },
  {
    id: 'cl-002',
    type: 'ИП',
    name: 'ИП Устюжин В.В.',
    inn: '860298765432',
    ogrn: '315860200098765',
    address: 'ХМАО - Югра, г. Сургут, пр. Мира, д. 15, кв. 42',
    status: 'Активен',
    ltv: 850000,
    documents: [
      { id: 'd4', name: 'Первичная_консультация.md', date: '05.03.2026', size: '4 KB', type: 'md' },
      { id: 'd5', name: 'Претензия_контрагенту.md', date: '10.03.2026', size: '6 KB', type: 'md' },
    ],
    cases: [
      {
        id: 'cs-201',
        caseNumber: 'А75-3301/2026',
        court: 'Арбитражный суд ХМАО - Югры',
        status: 'Исковое заявление подано',
        attorney: 'В.В. Устюжин',
        scoutUrl: '',
        scoutLogs: [],
        stages: [
          { id: 'st-1', name: 'Претензионный порядок', status: 'completed' },
          { id: 'st-2', name: 'Подача иска', status: 'active' },
        ],
        timeline: [
          { id: 'te-4', date: '11.04.2026', title: 'Исковое заявление направлено в суд', type: 'filing' },
        ]
      }
    ]
  },
  {
    id: 'cl-003',
    type: 'ФЛ',
    name: 'Иванов Алексей Петрович',
    inn: '860211223344',
    snils: '123-456-789 00',
    address: 'ХМАО - Югра, г. Сургут, ул. Университетская, д. 9',
    status: 'В архиве',
    ltv: 150000,
    documents: [
      { id: 'd6', name: 'Акт_выполненных_работ.md', date: '20.12.2025', size: '3 KB', type: 'md' },
    ],
    cases: []
  }
];

// --- Helpers ---
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(amount);
};

// --- Components ---

function Skeleton() {
  return (
    <div className="min-h-full bg-white p-8 lg:p-12 flex flex-col gap-8 w-full animate-pulse max-w-7xl mx-auto">
      <div className="w-64 h-6 bg-zinc-100 rounded-none mb-8" />
      <div className="w-full h-12 bg-zinc-50 border-b border-zinc-100 rounded-none mb-4" />
      {[1, 2, 3, 4, 5].map(i => (
        <div key={i} className="w-full h-16 bg-white border-b border-zinc-100 rounded-none" />
      ))}
    </div>
  );
}

function LocalScout({ caseData }: { caseData: ClientCase }) {
  const [url, setUrl] = useState(caseData.scoutUrl);
  const [isSyncing, setIsSyncing] = useState(false);
  const [logs, setLogs] = useState<ScoutLog[]>(caseData.scoutLogs);

  const handleSync = () => {
    if (!url) return;
    setIsSyncing(true);
    // Simulate parsing algorithm
    setTimeout(() => {
      const newLog: ScoutLog = {
        id: `sl-new-${Date.now()}`,
        timestamp: 'Только что',
        message: 'Парсинг страницы завершен. Алгоритм не выявил новых процессуальных документов.'
      };
      setLogs([newLog, ...logs]);
      setIsSyncing(false);
    }, 1500);
  };

  return (
    <div className="mt-8 pt-6 border-t border-zinc-200 flex flex-col gap-4">
      <div className="flex items-center gap-2 text-xs font-mono text-zinc-500 uppercase tracking-widest">
        <Radar className="w-3.5 h-3.5" />
        <span>Локальный скаут (Алгоритм мониторинга)</span>
      </div>
      
      <div className="flex flex-col gap-2">
        <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">URL карточки дела (КАД / ГАС)</label>
        <div className="flex items-center gap-3">
          <input 
            type="text" 
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://kad.arbitr.ru/..."
            className="flex-1 bg-zinc-50 border border-zinc-200 px-3 py-2 text-xs font-mono text-zinc-900 outline-none focus:border-zinc-400 transition-colors"
          />
          <button 
            onClick={handleSync}
            disabled={isSyncing || !url}
            className="shrink-0 px-4 py-2 bg-zinc-900 text-white text-xs font-mono uppercase tracking-widest hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
          >
            {isSyncing ? (
              <><RefreshCw className="w-3.5 h-3.5 animate-spin" /> Синхронизация...</>
            ) : (
              'Синхронизировать'
            )}
          </button>
        </div>
      </div>

      {logs.length > 0 && (
        <div className="mt-4 flex flex-col gap-2 bg-zinc-50 border border-zinc-200 p-4">
          <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest mb-1">Лог автоматизации</span>
          {logs.map(log => (
            <div key={log.id} className="flex flex-col gap-0.5 border-l-2 border-zinc-300 pl-3 py-0.5">
              <span className="text-[9px] font-mono text-zinc-400">{log.timestamp}</span>
              <span className="text-xs text-zinc-700">{log.message}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ClientMasterData() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [selectedClient, setSelectedClient] = useState<ClientData | null>(null);
  const [expandedCaseId, setExpandedCaseId] = useState<string | null>(null);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 50;

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 500);
    return () => clearTimeout(timer);
  }, []);

  if (!isLoaded) return <Skeleton />;

  // Calculate pagination
  const totalPages = Math.ceil(mockClients.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedClients = mockClients.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="h-full bg-white text-zinc-900 flex flex-col overflow-hidden">
      <AnimatePresence mode="wait">
        
        {/* PART 1: THE REGISTRY */}
        {!selectedClient && (
          <motion.div 
            key="registry"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="flex-1 overflow-y-auto p-8 lg:p-12 max-w-7xl mx-auto w-full flex flex-col"
          >
            <header className="flex items-center justify-between mb-12">
              <div className="flex flex-col">
                <h1 className="text-2xl font-medium tracking-tight text-zinc-900">Реестр клиентов</h1>
                <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mt-1">
                  Глобальная база данных
                </span>
              </div>
              <div className="relative">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input 
                  type="text" 
                  placeholder="Поиск по ИНН или наименованию..." 
                  className="pl-9 pr-4 py-2 border-b border-zinc-300 text-sm font-mono text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-zinc-900 transition-colors bg-transparent w-72"
                />
              </div>
            </header>

            <div className="w-full text-left border-collapse flex flex-col flex-1">
              {/* Table Header */}
              <div className="grid grid-cols-12 gap-4 pb-4 border-b border-zinc-200 text-[10px] font-mono text-zinc-400 uppercase tracking-widest">
                <div className="col-span-1">Тип</div>
                <div className="col-span-4">Наименование / ФИО</div>
                <div className="col-span-3">ИНН</div>
                <div className="col-span-2">Статус</div>
                <div className="col-span-2 text-right">LTV (Выручка)</div>
              </div>

              {/* Table Body */}
              <div className="flex flex-col flex-1">
                {paginatedClients.map((client, index) => (
                  <motion.div 
                    key={client.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => setSelectedClient(client)}
                    className="grid grid-cols-12 gap-4 py-5 border-b border-zinc-100 group hover:bg-zinc-50 cursor-pointer transition-colors items-center"
                  >
                    <div className="col-span-1">
                      <span className="text-[10px] font-mono bg-zinc-100 text-zinc-600 px-2 py-1">
                        {client.type}
                      </span>
                    </div>
                    <div className="col-span-4 flex items-center gap-3">
                      {client.type === 'ЮЛ' ? <Building2 className="w-4 h-4 text-zinc-400" /> : <UserIcon className="w-4 h-4 text-zinc-400" />}
                      <span className="text-sm font-medium text-zinc-900 group-hover:underline decoration-zinc-300 underline-offset-4">{client.name}</span>
                    </div>
                    <div className="col-span-3">
                      <span className="text-xs font-mono text-zinc-500">{client.inn}</span>
                    </div>
                    <div className="col-span-2">
                      <span className={`text-[10px] font-mono uppercase tracking-widest flex items-center gap-1.5 ${
                        client.status === 'Активен' ? 'text-zinc-900' : 'text-zinc-400'
                      }`}>
                        {client.status === 'Активен' && <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />}
                        {client.status}
                      </span>
                    </div>
                    <div className="col-span-2 text-right">
                      <span className="text-xs font-mono text-zinc-900">{formatCurrency(client.ltv)}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
              
              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-8 pt-4 border-t border-zinc-200">
                  <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                    Отображено {startIndex + 1}-{Math.min(startIndex + itemsPerPage, mockClients.length)} из {mockClients.length}
                  </span>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className="p-2 border border-zinc-200 text-zinc-500 hover:text-zinc-900 hover:border-zinc-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <span className="text-xs font-mono text-zinc-900 px-4">
                      {currentPage} / {totalPages}
                    </span>
                    <button 
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                      className="p-2 border border-zinc-200 text-zinc-500 hover:text-zinc-900 hover:border-zinc-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* PART 2: THE MASTER DOSSIER */}
        {selectedClient && (
          <motion.div 
            key="dossier"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="flex-1 overflow-y-auto p-8 lg:p-12 max-w-7xl mx-auto w-full flex flex-col"
          >
            <button 
              onClick={() => { setSelectedClient(null); setExpandedCaseId(null); }}
              className="flex items-center gap-2 text-xs font-mono text-zinc-500 hover:text-zinc-900 transition-colors self-start mb-8"
            >
              <ArrowLeft className="w-4 h-4" />
              НАЗАД К РЕЕСТРУ
            </button>

            <header className="flex items-end justify-between mb-12 pb-8 border-b border-zinc-200">
              <div className="flex flex-col gap-3">
                <span className="text-[10px] font-mono bg-zinc-100 text-zinc-600 px-2 py-1 self-start">
                  {selectedClient.type}
                </span>
                <h1 className="text-3xl font-serif font-medium tracking-tight text-zinc-900">
                  {selectedClient.name}
                </h1>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">Совокупная выручка (LTV)</span>
                <span className="text-xl font-mono text-zinc-900">{formatCurrency(selectedClient.ltv)}</span>
              </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
              
              {/* Left Column: Zones A & B */}
              <div className="lg:col-span-4 flex flex-col gap-12">
                
                {/* Zone A: Core Metadata */}
                <section className="flex flex-col gap-6">
                  <h2 className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                    Фундаментальные данные
                  </h2>
                  <div className="flex flex-col border-t border-zinc-200">
                    <div className="flex justify-between py-3 border-b border-zinc-100">
                      <span className="text-xs text-zinc-500">ИНН</span>
                      <span className="text-xs font-mono text-zinc-900">{selectedClient.inn}</span>
                    </div>
                    {selectedClient.kpp && (
                      <div className="flex justify-between py-3 border-b border-zinc-100">
                        <span className="text-xs text-zinc-500">КПП</span>
                        <span className="text-xs font-mono text-zinc-900">{selectedClient.kpp}</span>
                      </div>
                    )}
                    {selectedClient.ogrn && (
                      <div className="flex justify-between py-3 border-b border-zinc-100">
                        <span className="text-xs text-zinc-500">ОГРН / ОГРНИП</span>
                        <span className="text-xs font-mono text-zinc-900">{selectedClient.ogrn}</span>
                      </div>
                    )}
                    {selectedClient.snils && (
                      <div className="flex justify-between py-3 border-b border-zinc-100">
                        <span className="text-xs text-zinc-500">СНИЛС</span>
                        <span className="text-xs font-mono text-zinc-900">{selectedClient.snils}</span>
                      </div>
                    )}
                    <div className="flex flex-col gap-1 py-3 border-b border-zinc-100">
                      <span className="text-xs text-zinc-500">Юридический адрес</span>
                      <span className="text-xs text-zinc-900 leading-relaxed">{selectedClient.address}</span>
                    </div>
                  </div>
                </section>

                {/* Zone B: The Document Vault (Obsidian Protocol) */}
                <section className="flex flex-col gap-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                      Связанные документы
                    </h2>
                    <span className="text-[9px] font-mono text-zinc-400 bg-zinc-100 px-1.5 py-0.5">OBSIDIAN PROTOCOL</span>
                  </div>
                  <div className="flex flex-col gap-2">
                    {selectedClient.documents.map(doc => (
                      <div key={doc.id} className="flex items-center justify-between p-3 border border-zinc-200 hover:bg-zinc-50 transition-colors cursor-pointer group">
                        <div className="flex items-center gap-3">
                          {doc.type === 'md' ? (
                            <FileCode2 className="w-4 h-4 text-zinc-400 group-hover:text-zinc-900 transition-colors" />
                          ) : (
                            <FileText className="w-4 h-4 text-zinc-400 group-hover:text-zinc-900 transition-colors" />
                          )}
                          <span className="text-xs font-mono text-zinc-900">{doc.name}</span>
                        </div>
                        <span className="text-[10px] font-mono text-zinc-400">{doc.size}</span>
                      </div>
                    ))}
                    {selectedClient.documents.length === 0 && (
                      <span className="text-xs font-mono text-zinc-400 italic">Документы отсутствуют</span>
                    )}
                  </div>
                </section>

                {/* Zone D: Почтовый трекинг и логистика */}
                <section className="flex flex-col gap-6">
                  <h2 className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                    Почтовый трекинг и логистика
                  </h2>
                  <div className="flex flex-col gap-4">
                    <div className="w-full text-left border-collapse">
                      <div className="grid grid-cols-12 gap-2 pb-2 border-b border-zinc-200 text-[9px] font-mono text-zinc-400 uppercase tracking-widest">
                        <div className="col-span-4">РПО</div>
                        <div className="col-span-4">Тип / Статус</div>
                        <div className="col-span-4 text-right">Обновлено</div>
                      </div>
                      <div className="flex flex-col">
                        {selectedClient.postalTracking?.map(track => (
                          <div key={track.id} className="grid grid-cols-12 gap-2 py-3 border-b border-zinc-100 items-center">
                            <div className="col-span-4 text-xs font-mono text-zinc-900">{track.rpo}</div>
                            <div className="col-span-4 flex flex-col gap-0.5">
                              <span className="text-[10px] text-zinc-900">{track.type}</span>
                              <span className={`text-[9px] font-mono uppercase tracking-widest ${track.status === 'Вручено' ? 'text-emerald-600' : 'text-zinc-500'}`}>{track.status}</span>
                            </div>
                            <div className="col-span-4 text-right text-[10px] font-mono text-zinc-400">{track.updatedAt}</div>
                          </div>
                        ))}
                        {(!selectedClient.postalTracking || selectedClient.postalTracking.length === 0) && (
                          <div className="py-4 text-xs font-mono text-zinc-400 italic">Нет активных отправлений</div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-end gap-3 mt-2">
                      <input 
                        type="text" 
                        placeholder="Введите трек-номер..." 
                        className="flex-1 bg-transparent border-b border-zinc-300 py-2 text-xs font-mono text-zinc-900 focus:outline-none focus:border-zinc-900 transition-colors"
                      />
                      <button className="shrink-0 text-[10px] font-mono text-zinc-900 uppercase tracking-widest hover:text-zinc-500 transition-colors pb-2">
                        + ДОБАВИТЬ ТРЕК-НОМЕР
                      </button>
                    </div>
                  </div>
                </section>

              </div>

              {/* Right Column: Zone C (Cases & Assimilated Blueprint) */}
              <div className="lg:col-span-8 flex flex-col gap-6">
                
                <section className="flex flex-col gap-6">
                  <h2 className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                    Дела и производства
                  </h2>
                  
                  <div className="flex flex-col gap-4">
                    {selectedClient.cases.map(caseItem => {
                      const isExpanded = expandedCaseId === caseItem.id;
                      return (
                        <div key={caseItem.id} className="flex flex-col border border-zinc-200 bg-white">
                          {/* Case Header (Clickable) */}
                          <div 
                            onClick={() => setExpandedCaseId(isExpanded ? null : caseItem.id)}
                            className="flex items-center justify-between p-4 cursor-pointer hover:bg-zinc-50 transition-colors"
                          >
                            <div className="flex items-center gap-4">
                              <Briefcase className="w-4 h-4 text-zinc-400" />
                              <div className="flex flex-col gap-1">
                                <span className="text-sm font-mono text-zinc-900">{caseItem.caseNumber}</span>
                                <span className="text-xs text-zinc-500">{caseItem.court}</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-4">
                              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest bg-zinc-100 px-2 py-1">
                                {caseItem.status}
                              </span>
                              {isExpanded ? <ChevronDown className="w-4 h-4 text-zinc-400" /> : <ChevronRight className="w-4 h-4 text-zinc-400" />}
                            </div>
                          </div>

                          {/* Expanded Content (Assimilated Blueprint & Local Scout) */}
                          <AnimatePresence>
                            {isExpanded && (
                              <motion.div 
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden"
                              >
                                <div className="p-6 border-t border-zinc-100 bg-zinc-50/30">
                                  <div className="flex justify-between text-xs mb-8">
                                    <span className="text-zinc-500">Ответственный юрист:</span>
                                    <span className="font-medium text-zinc-900">{caseItem.attorney}</span>
                                  </div>

                                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
                                    {/* Left: Timeline */}
                                    <div className="flex flex-col gap-6">
                                      <h3 className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Хронология производства</h3>
                                      <div className="border-l border-zinc-200 ml-2 pl-6 flex flex-col gap-6">
                                        {caseItem.timeline.map(event => (
                                          <div key={event.id} className="relative">
                                            <div className="absolute -left-[29px] top-1 w-2 h-2 bg-white border border-zinc-400" />
                                            <span className="text-[10px] font-mono text-zinc-400 block mb-1">{event.date}</span>
                                            <p className="text-xs text-zinc-900">{event.title}</p>
                                          </div>
                                        ))}
                                      </div>
                                    </div>

                                    {/* Right: Kanban Blueprint & Scout */}
                                    <div className="flex flex-col gap-8">
                                      <div className="flex flex-col gap-6">
                                        <h3 className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Этапы (Blueprint)</h3>
                                        <div className="flex flex-col gap-2">
                                          {caseItem.stages.map(stage => (
                                            <div key={stage.id} className={`flex items-center justify-between border p-3 ${
                                              stage.status === 'active' ? 'border-zinc-900 bg-white' : 
                                              stage.status === 'completed' ? 'border-zinc-200 bg-zinc-50' : 
                                              'border-dashed border-zinc-200 bg-transparent opacity-50'
                                            }`}>
                                              <p className="text-xs font-medium text-zinc-900">{stage.name}</p>
                                              <span className="text-[9px] font-mono uppercase tracking-widest text-zinc-500">{stage.status}</span>
                                            </div>
                                          ))}
                                        </div>
                                      </div>

                                      <LocalScout caseData={caseItem} />
                                    </div>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                    {selectedClient.cases.length === 0 && (
                      <div className="p-8 border border-dashed border-zinc-300 flex items-center justify-center bg-zinc-50/50">
                        <span className="text-xs font-mono text-zinc-400 uppercase tracking-widest">Активные дела отсутствуют</span>
                      </div>
                    )}
                  </div>
                </section>

              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
