"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Filter, Search, ArrowRight, Clock, AlertCircle, Phone, MessageSquare, Globe, Inbox, UserPlus, X } from 'lucide-react';
import { DndContext, DragOverlay, closestCorners, KeyboardSensor, PointerSensor, useSensor, useSensors, DragStartEvent, DragOverEvent, DragEndEvent } from '@dnd-kit/core';
import { SortableContext, arrayMove, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ManualIntakeForm, ManualIntakeFormData } from './SystemForms';

// --- Types ---
type LeadSource = 'Telegram' | 'Сайт' | 'Звонок' | 'Партнеры' | 'Ручной ввод';
type FunnelStageId = 'stage-1' | 'stage-2' | 'stage-3' | 'stage-4';

interface Lead {
  id: string;
  date: string;
  source: LeadSource;
  contactName: string;
  contactInfo: string;
  issueSummary: string;
  algorithmicScore: number; // 1-100
}

interface FunnelComment {
  id: string;
  author: string;
  date: string;
  text: string;
}

interface FunnelCard {
  id: string;
  clientName: string;
  caseType: string;
  potentialValue: number;
  daysInStage: number;
  slaLimit: number;
  comments: FunnelComment[];
}

interface FunnelStage {
  id: FunnelStageId;
  title: string;
  cards: FunnelCard[];
}

// --- Mock Data ---
const mockLeads: Lead[] = [
  { id: 'ld-001', date: 'Сегодня, 10:15', source: 'Сайт', contactName: 'ИП Смирнов А.В.', contactInfo: '+7 (999) 123-45-67', issueSummary: 'Блокировка счета по 115-ФЗ. Требуется срочная разблокировка.', algorithmicScore: 92 },
  { id: 'ld-002', date: 'Сегодня, 09:30', source: 'Telegram', contactName: 'Елена (Представитель)', contactInfo: '@elena_corp', issueSummary: 'Корпоративный конфликт, вывод активов генеральным директором.', algorithmicScore: 85 },
  { id: 'ld-003', date: 'Вчера, 18:45', source: 'Звонок', contactName: 'ООО «ТехСтрой»', contactInfo: 'info@techstroy.ru', issueSummary: 'Взыскание дебиторской задолженности по договору подряда (сумма 15 млн).', algorithmicScore: 78 },
  { id: 'ld-004', date: 'Вчера, 14:20', source: 'Партнеры', contactName: 'Михаил Юрьевич', contactInfo: '+7 (903) 000-11-22', issueSummary: 'Сопровождение сделки M&A, аудит IT-компании.', algorithmicScore: 95 },
  { id: 'ld-005', date: '10.04.2026', source: 'Сайт', contactName: 'Аноним', contactInfo: 'Не указан', issueSummary: 'Консультация по налогам.', algorithmicScore: 12 },
];

const mockFunnelStages: FunnelStage[] = [
  {
    id: 'stage-1',
    title: 'Первичная консультация',
    cards: [
      { 
        id: 'fc-101', 
        clientName: 'ЗАО «Альфа-Инвест»', 
        caseType: 'Налоговый спор', 
        potentialValue: 1500000, 
        daysInStage: 1, 
        slaLimit: 2,
        comments: [
          { id: 'c-1', author: 'Система', date: '14.04.2026, 09:00', text: 'Сделка квалифицирована и добавлена в воронку.' }
        ]
      },
      { id: 'fc-102', clientName: 'Виктор Пелевин', caseType: 'Защита чести и достоинства', potentialValue: 500000, daysInStage: 2, slaLimit: 2, comments: [] },
    ]
  },
  {
    id: 'stage-2',
    title: 'Анализ документов',
    cards: [
      { id: 'fc-201', clientName: 'ООО «Логистик Плюс»', caseType: 'Таможенный спор', potentialValue: 3200000, daysInStage: 4, slaLimit: 5, comments: [] },
    ]
  },
  {
    id: 'stage-3',
    title: 'Подготовка КП',
    cards: [
      { id: 'fc-301', clientName: 'ГК «Монолит»', caseType: 'Банкротство застройщика', potentialValue: 8500000, daysInStage: 2, slaLimit: 3, comments: [] },
      { id: 'fc-302', clientName: 'IT-Синдикат', caseType: 'Регистрация ПО в реестре', potentialValue: 800000, daysInStage: 1, slaLimit: 3, comments: [] },
    ]
  },
  {
    id: 'stage-4',
    title: 'Согласование договора',
    cards: [
      { 
        id: 'fc-401', 
        clientName: 'ПАО «ЭнергоСбыт»', 
        caseType: 'Антимонопольный спор (ФАС)', 
        potentialValue: 12000000, 
        daysInStage: 8, 
        slaLimit: 5, 
        comments: [
          { id: 'c-2', author: 'Алексей Смирнов', date: '12.04.2026, 14:30', text: 'Клиент запрашивает дополнительные правки в пункт 4.2 договора. Юристы взяли в работу.' },
          { id: 'c-3', author: 'Система', date: '13.04.2026, 00:00', text: 'ВНИМАНИЕ: Нарушение SLA на этапе "Согласование договора".' }
        ]
      },
      { id: 'fc-402', clientName: 'ИП Воронов', caseType: 'Защита интеллектуальной собственности', potentialValue: 350000, daysInStage: 1, slaLimit: 5, comments: [] },
    ]
  }
];

// --- Helpers ---
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(amount);
};

const getSourceIcon = (source: LeadSource) => {
  switch (source) {
    case 'Telegram': return <MessageSquare className="w-3 h-3" />;
    case 'Сайт': return <Globe className="w-3 h-3" />;
    case 'Звонок': return <Phone className="w-3 h-3" />;
    case 'Ручной ввод': return <UserPlus className="w-3 h-3" />;
    default: return <Inbox className="w-3 h-3" />;
  }
};

// --- DnD Components ---
const SortableCard: React.FC<{ card: FunnelCard; onClick: () => void }> = ({ card, onClick }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: card.id, data: { type: 'Card', card } });
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0 : 1,
  };
  
  const isSlaBreached = card.daysInStage > card.slaLimit;
  
  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      {...attributes} 
      {...listeners} 
      onClick={onClick}
      className="bg-white border border-zinc-200 p-4 flex flex-col gap-4 cursor-grab active:cursor-grabbing hover:border-zinc-400 transition-colors shadow-sm"
    >
      <div className="flex flex-col gap-1">
        <span className="text-sm font-medium text-zinc-900">{card.clientName}</span>
        <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">{card.caseType}</span>
      </div>
      
      <div className="flex items-end justify-between border-t border-zinc-100 pt-3 mt-1">
        <span className="text-xs font-mono text-zinc-900">
          {formatCurrency(card.potentialValue)}
        </span>
        
        <div className="flex flex-col items-end gap-1">
          <span className="text-[9px] font-mono text-zinc-400 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {card.daysInStage} дн.
          </span>
          {isSlaBreached && (
            <span className="text-[9px] font-mono text-rose-600 flex items-center gap-1">
              <AlertCircle className="w-3 h-3" />
              SLA: Просрочено
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function CardOverlay({ card }: { card: FunnelCard }) {
  const isSlaBreached = card.daysInStage > card.slaLimit;
  return (
    <div className="bg-white border border-zinc-900 shadow-sm p-4 flex flex-col gap-4 cursor-grabbing rotate-2 scale-105 transition-transform">
      <div className="flex flex-col gap-1">
        <span className="text-sm font-medium text-zinc-900">{card.clientName}</span>
        <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">{card.caseType}</span>
      </div>
      
      <div className="flex items-end justify-between border-t border-zinc-100 pt-3 mt-1">
        <span className="text-xs font-mono text-zinc-900">
          {formatCurrency(card.potentialValue)}
        </span>
        
        <div className="flex flex-col items-end gap-1">
          <span className="text-[9px] font-mono text-zinc-400 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {card.daysInStage} дн.
          </span>
          {isSlaBreached && (
            <span className="text-[9px] font-mono text-rose-600 flex items-center gap-1">
              <AlertCircle className="w-3 h-3" />
              SLA: Просрочено
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

import { useDroppable } from '@dnd-kit/core';

const Column: React.FC<{ stage: FunnelStage; onCardClick: (card: FunnelCard) => void }> = ({ stage, onCardClick }) => {
  const { setNodeRef, isOver } = useDroppable({ id: stage.id, data: { type: 'Column', stage } });
  
  return (
    <div className="flex flex-col">
      <div className="pb-3 border-b-2 border-zinc-900 mb-4 flex items-center justify-between">
        <h3 className="text-xs font-mono text-zinc-900 uppercase tracking-widest">
          {stage.title}
        </h3>
        <span className="text-[10px] font-mono text-zinc-400">
          {stage.cards.length}
        </span>
      </div>
      
      <div 
        ref={setNodeRef} 
        className={`flex flex-col gap-4 flex-1 p-2 -mx-2 min-h-[150px] transition-colors ${isOver ? 'bg-zinc-50' : ''}`}
      >
        <SortableContext items={stage.cards.map(c => c.id)} strategy={verticalListSortingStrategy}>
          {stage.cards.map((card) => <SortableCard key={card.id} card={card} onClick={() => onCardClick(card)} />)}
        </SortableContext>
        
        {stage.cards.length === 0 && !isOver && (
          <div className="w-full h-24 border border-dashed border-zinc-200 bg-zinc-50/50 flex items-center justify-center">
            <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">Пусто</span>
          </div>
        )}
      </div>
    </div>
  );
}

// --- Deal Card Component ---
function DealCardContent({ 
  card, 
  stage, 
  onClose, 
  onAddComment 
}: { 
  card: FunnelCard; 
  stage: FunnelStage; 
  onClose: () => void; 
  onAddComment: (text: string) => void; 
}) {
  const [commentText, setCommentText] = useState('');
  const isSlaBreached = card.daysInStage > card.slaLimit;

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="p-8 border-b border-zinc-200 flex flex-col gap-6 shrink-0">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium tracking-tight text-zinc-900 uppercase">Досье сделки</h2>
          <button onClick={onClose} className="text-zinc-400 hover:text-zinc-900 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-xl font-medium text-zinc-900">{card.clientName}</span>
          <span className="text-xs font-mono text-zinc-500 uppercase tracking-widest">{card.caseType}</span>
          <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest mt-4">Этап: {stage.title}</span>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 gap-4 p-8 border-b border-zinc-200 shrink-0">
        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Сумма</span>
          <span className="text-sm font-mono text-zinc-900">{formatCurrency(card.potentialValue)}</span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Время на этапе</span>
          <span className="text-sm font-mono text-zinc-900 flex items-center gap-2">
            {card.daysInStage} дн.
            {isSlaBreached && <span className="text-rose-600 text-[10px] uppercase">(SLA нарушен)</span>}
          </span>
        </div>
      </div>

      {/* Commentary Stream */}
      <div className="flex-1 overflow-y-auto p-8 flex flex-col gap-8">
        <h3 className="text-[10px] font-mono text-zinc-900 uppercase tracking-widest">Хронология</h3>
        <div className="flex flex-col gap-8 border-l-2 border-zinc-200 pl-4 ml-2">
          {card.comments.length === 0 ? (
            <span className="text-xs text-zinc-400 font-mono uppercase tracking-widest">Нет записей</span>
          ) : (
            card.comments.map(comment => (
              <div key={comment.id} className="flex flex-col gap-2 relative">
                <div className="absolute w-2 h-2 bg-zinc-200 rounded-full -left-[21px] top-1.5" />
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-mono text-zinc-400">{comment.date}</span>
                  <span className="text-xs font-medium text-zinc-900">{comment.author}</span>
                </div>
                <p className="text-sm text-zinc-700 whitespace-pre-wrap leading-relaxed">{comment.text}</p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Input Zone */}
      <div className="p-8 border-t border-zinc-200 bg-white flex flex-col gap-4 shrink-0">
        <textarea
          value={commentText}
          onChange={e => setCommentText(e.target.value)}
          placeholder="Текст записи..."
          className="w-full bg-transparent border-b border-zinc-300 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 focus:ring-0 transition-colors placeholder:text-zinc-400 resize-none min-h-[80px]"
        />
        <button
          onClick={() => {
            if (commentText.trim()) {
              onAddComment(commentText.trim());
              setCommentText('');
            }
          }}
          disabled={!commentText.trim()}
          className="w-full bg-zinc-900 text-white py-4 text-xs font-mono uppercase tracking-widest hover:bg-zinc-800 transition-colors disabled:opacity-50"
        >
          Добавить запись
        </button>
      </div>
    </div>
  );
}

// --- Main Component ---

function Skeleton() {
  return (
    <div className="min-h-full bg-white p-8 lg:p-12 flex flex-col gap-8 w-full animate-pulse max-w-7xl mx-auto">
      <div className="w-48 h-4 bg-zinc-100 rounded-none mb-4" />
      <div className="flex gap-8 border-b border-zinc-200 pb-px">
        <div className="w-32 h-6 bg-zinc-200 rounded-none" />
        <div className="w-32 h-6 bg-zinc-100 rounded-none" />
      </div>
      <div className="flex flex-col gap-4 mt-8">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="w-full h-16 bg-zinc-50 border border-zinc-100 rounded-none" />
        ))}
      </div>
    </div>
  );
}

export default function IntakeEngine() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState<'quarantine' | 'funnel'>('quarantine');
  const [stages, setStages] = useState<FunnelStage[]>(mockFunnelStages);
  const [activeCard, setActiveCard] = useState<FunnelCard | null>(null);
  const [leads, setLeads] = useState<Lead[]>(mockLeads);
  const [isManualIntakeOpen, setIsManualIntakeOpen] = useState(false);
  const [selectedDealId, setSelectedDealId] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 600);
    return () => clearTimeout(timer);
  }, []);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const card = active.data.current?.card;
    if (card) setActiveCard(card);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    if (activeId === overId) return;

    const isActiveCard = active.data.current?.type === 'Card';
    const isOverCard = over.data.current?.type === 'Card';
    const isOverColumn = over.data.current?.type === 'Column';

    if (!isActiveCard) return;

    setStages((prev) => {
      const activeStageIndex = prev.findIndex(s => s.cards.some(c => c.id === activeId));
      const activeStage = prev[activeStageIndex];
      const activeCardIndex = activeStage.cards.findIndex(c => c.id === activeId);
      const activeCard = activeStage.cards[activeCardIndex];

      if (isOverCard) {
        const overStageIndex = prev.findIndex(s => s.cards.some(c => c.id === overId));
        const overStage = prev[overStageIndex];
        const overCardIndex = overStage.cards.findIndex(c => c.id === overId);

        if (activeStageIndex !== overStageIndex) {
          const newStages = [...prev];
          newStages[activeStageIndex] = { ...activeStage, cards: activeStage.cards.filter(c => c.id !== activeId) };
          newStages[overStageIndex] = { ...overStage, cards: [...overStage.cards.slice(0, overCardIndex), activeCard, ...overStage.cards.slice(overCardIndex)] };
          return newStages;
        } else {
          const newStages = [...prev];
          newStages[activeStageIndex] = { ...activeStage, cards: arrayMove(activeStage.cards, activeCardIndex, overCardIndex) };
          return newStages;
        }
      }

      if (isOverColumn) {
        const overStageIndex = prev.findIndex(s => s.id === overId);
        if (activeStageIndex !== overStageIndex) {
          const newStages = [...prev];
          newStages[activeStageIndex] = { ...activeStage, cards: activeStage.cards.filter(c => c.id !== activeId) };
          newStages[overStageIndex] = { ...prev[overStageIndex], cards: [...prev[overStageIndex].cards, activeCard] };
          return newStages;
        }
      }

      return prev;
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveCard(null);
    const { active, over } = event;
    if (!over) return;
    
    const activeId = active.id;
    const overId = over.id;

    if (activeId === overId) return;

    setStages((prev) => {
      const activeStageIndex = prev.findIndex(s => s.cards.some(c => c.id === activeId));
      const overStageIndex = prev.findIndex(s => s.cards.some(c => c.id === overId));
      
      if (activeStageIndex === overStageIndex && activeStageIndex !== -1) {
        const stage = prev[activeStageIndex];
        const activeCardIndex = stage.cards.findIndex(c => c.id === activeId);
        const overCardIndex = stage.cards.findIndex(c => c.id === overId);
        const newStages = [...prev];
        newStages[activeStageIndex] = { ...stage, cards: arrayMove(stage.cards, activeCardIndex, overCardIndex) };
        return newStages;
      }
      return prev;
    });
  };

  const handleAddComment = (cardId: string, text: string) => {
    setStages(prev => prev.map(stage => ({
      ...stage,
      cards: stage.cards.map(card => {
        if (card.id === cardId) {
          const now = new Date();
          const dateStr = `${now.getDate().toString().padStart(2, '0')}.${(now.getMonth() + 1).toString().padStart(2, '0')}.${now.getFullYear()}, ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
          return {
            ...card,
            comments: [
              ...card.comments,
              {
                id: `c-${Date.now()}`,
                author: 'Текущий пользователь',
                date: dateStr,
                text
              }
            ]
          };
        }
        return card;
      })
    })));
  };

  // Derive selected deal from state
  let selectedDeal: FunnelCard | null = null;
  let selectedDealStage: FunnelStage | null = null;
  if (selectedDealId) {
    for (const stage of stages) {
      const card = stage.cards.find(c => c.id === selectedDealId);
      if (card) {
        selectedDeal = card;
        selectedDealStage = stage;
        break;
      }
    }
  }

  if (!isLoaded) return <Skeleton />;

  return (
    <div className="min-h-full bg-white text-zinc-900 flex flex-col">
      
      {/* Header & Internal Tabs */}
      <header className="px-8 lg:px-12 pt-8 lg:pt-12 flex flex-col gap-8 max-w-7xl mx-auto w-full">
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <h1 className="text-xl font-medium tracking-tight text-zinc-900">Коммерческий контур</h1>
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mt-1">
              Модуль приема и маршрутизации
            </span>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input 
                type="text" 
                placeholder="Поиск по базе..." 
                className="pl-9 pr-4 py-2 border border-zinc-200 text-sm font-mono text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-zinc-900 transition-colors bg-transparent w-64"
              />
            </div>
            <button className="p-2 border border-zinc-200 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50 transition-colors">
              <Filter className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex gap-8 border-b border-zinc-200">
          <button 
            onClick={() => setActiveTab('quarantine')}
            className={`pb-3 text-xs font-mono uppercase tracking-widest transition-colors relative ${
              activeTab === 'quarantine' ? 'text-zinc-900' : 'text-zinc-400 hover:text-zinc-600'
            }`}
          >
            Карантин (Лиды)
            {activeTab === 'quarantine' && (
              <motion.div layoutId="activeTabIndicator" className="absolute bottom-0 left-0 right-0 h-0.5 bg-zinc-900" />
            )}
          </button>
          <button 
            onClick={() => setActiveTab('funnel')}
            className={`pb-3 text-xs font-mono uppercase tracking-widest transition-colors relative ${
              activeTab === 'funnel' ? 'text-zinc-900' : 'text-zinc-400 hover:text-zinc-600'
            }`}
          >
            Воронка продаж
            {activeTab === 'funnel' && (
              <motion.div layoutId="activeTabIndicator" className="absolute bottom-0 left-0 right-0 h-0.5 bg-zinc-900" />
            )}
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 p-8 lg:p-12 max-w-7xl mx-auto w-full relative">
        <AnimatePresence mode="wait">
          
          {/* TAB 1: QUARANTINE (LEADS) */}
          {activeTab === 'quarantine' && (
            <motion.div 
              key="quarantine"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                    Необработанные входящие запросы ({leads.length})
                  </span>
                  <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                    Алгоритмический скоринг активен
                  </span>
                </div>
                <button 
                  onClick={() => setIsManualIntakeOpen(true)}
                  className="px-4 py-2 bg-zinc-900 text-white text-[10px] font-mono uppercase tracking-widest hover:bg-zinc-800 transition-colors"
                >
                  + РУЧНОЙ ВВОД ЛИДА
                </button>
              </div>

              <div className="w-full text-left border-collapse">
                {/* Table Header */}
                <div className="grid grid-cols-12 gap-4 pb-4 border-b border-zinc-200 text-[10px] font-mono text-zinc-400 uppercase tracking-widest">
                  <div className="col-span-2">Дата / Источник</div>
                  <div className="col-span-3">Контакт</div>
                  <div className="col-span-4">Суть проблемы</div>
                  <div className="col-span-1 text-center">Скоринг</div>
                  <div className="col-span-2 text-right">Действия</div>
                </div>

                {/* Table Body */}
                <div className="flex flex-col">
                  {leads.map((lead, index) => (
                    <motion.div 
                      key={lead.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: index * 0.05 }}
                      className="grid grid-cols-12 gap-4 py-5 border-b border-zinc-100 group hover:bg-zinc-50/50 transition-colors items-center"
                    >
                      <div className="col-span-2 flex flex-col gap-1.5">
                        <span className="text-xs font-mono text-zinc-900">{lead.date}</span>
                        <span className="text-[10px] font-mono text-zinc-500 flex items-center gap-1.5">
                          {getSourceIcon(lead.source)}
                          {lead.source}
                        </span>
                      </div>
                      
                      <div className="col-span-3 flex flex-col gap-1">
                        <span className="text-sm font-medium text-zinc-900">{lead.contactName}</span>
                        <span className="text-xs text-zinc-500">{lead.contactInfo}</span>
                      </div>
                      
                      <div className="col-span-4 pr-4">
                        <p className="text-xs text-zinc-700 leading-relaxed line-clamp-2">
                          {lead.issueSummary}
                        </p>
                      </div>
                      
                      <div className="col-span-1 flex justify-center">
                        <div className={`text-xs font-mono px-2 py-1 border ${
                          lead.algorithmicScore >= 80 ? 'border-emerald-200 text-emerald-700 bg-emerald-50' :
                          lead.algorithmicScore >= 50 ? 'border-amber-200 text-amber-700 bg-amber-50' :
                          'border-zinc-200 text-zinc-500 bg-zinc-50'
                        }`}>
                          {lead.algorithmicScore}
                        </div>
                      </div>
                      
                      <div className="col-span-2 flex items-center justify-end gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="text-[10px] font-mono text-zinc-400 hover:text-rose-600 uppercase tracking-widest transition-colors">
                          В отказ
                        </button>
                        <button className="text-[10px] font-mono text-zinc-900 hover:text-emerald-600 uppercase tracking-widest transition-colors flex items-center gap-1">
                          Квалифицировать
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 2: SALES FUNNEL (DnD Kanban) */}
          {activeTab === 'funnel' && (
            <motion.div 
              key="funnel"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col"
            >
              <div className="flex items-center justify-between mb-6">
                <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                  Архитектура сделок
                </span>
                <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">
                  Правила маршрутизации активны
                </span>
              </div>

              {/* Kanban Grid */}
              <DndContext 
                sensors={sensors} 
                collisionDetection={closestCorners} 
                onDragStart={handleDragStart}
                onDragOver={handleDragOver}
                onDragEnd={handleDragEnd}
              >
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pb-8">
                  {stages.map((stage) => (
                    <Column key={stage.id} stage={stage} onCardClick={(card) => setSelectedDealId(card.id)} />
                  ))}
                </div>
                
                <DragOverlay>
                  {activeCard ? <CardOverlay card={activeCard} /> : null}
                </DragOverlay>
              </DndContext>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Slide-over Modal for Manual Intake */}
        <AnimatePresence>
          {isManualIntakeOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsManualIntakeOpen(false)}
                className="fixed inset-0 bg-zinc-900/20 backdrop-blur-sm z-40"
              />
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-white shadow-2xl z-50 overflow-y-auto border-l border-zinc-200"
              >
                <ManualIntakeForm 
                  onCancel={() => setIsManualIntakeOpen(false)}
                  onSuccess={(data) => {
                    const newLead: Lead = {
                      id: `ld-manual-${Date.now()}`,
                      date: 'Только что',
                      source: 'Ручной ввод',
                      contactName: data.clientType === 'B2B' ? data.companyName : `${data.firstName} ${data.lastName}`,
                      contactInfo: data.phone,
                      issueSummary: data.issue,
                      algorithmicScore: Math.floor(Math.random() * 40) + 40,
                    };
                    setLeads([newLead, ...leads]);
                    setIsManualIntakeOpen(false);
                  }}
                />
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Slide-over Modal for Deal Card */}
        <AnimatePresence>
          {selectedDeal && selectedDealStage && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedDealId(null)}
                className="fixed inset-0 bg-zinc-900/20 backdrop-blur-sm z-40"
              />
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-white shadow-2xl z-50 border-l border-zinc-200"
              >
                <DealCardContent 
                  card={selectedDeal} 
                  stage={selectedDealStage} 
                  onClose={() => setSelectedDealId(null)} 
                  onAddComment={(text) => handleAddComment(selectedDeal!.id, text)} 
                />
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
