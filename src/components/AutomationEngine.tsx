"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Settings2, Play, Square, Plus, Check } from 'lucide-react';

// --- Types ---
interface Protocol {
  id: string;
  title: string;
  description: string;
  isActive: boolean;
  trigger: string;
  condition: string;
  action: string;
}

// --- Options for Selects ---
const TRIGGER_OPTIONS = [
  'Изменился статус в Судебном Скауте',
  'Поступила заявка из внешнего контура',
  'Получен отказ в удовлетворении ходатайства',
  'Истекает срок по задаче (SLA)',
  'Загружен новый документ в реестр'
];

const CONDITION_OPTIONS = [
  'Тип изменения равен "Отложение судебного разбирательства"',
  'Сумма потенциального иска > 5 000 000 ₽',
  'Ответственный сотрудник отсутствует',
  'Клиент имеет статус "VIP"',
  'Документ содержит ключевое слово "Претензия"',
  'Без дополнительных условий'
];

const ACTION_OPTIONS = [
  'Создать задачу в Операционном центре (Приоритет: КРИТИЧНО)',
  'Отправить уведомление клиенту в Коммуникатор',
  'Назначить ответственным старшего партнера',
  'Сгенерировать черновик NDA в Реестре документов',
  'Изменить статус дела на "Требует пересмотра стратегии"',
  'Запланировать внутреннее совещание рабочей группы'
];

// --- Mock Data ---
const INITIAL_PROTOCOLS: Protocol[] = [
  {
    id: 'p-1',
    title: 'Протокол: Радар Скаута',
    description: 'Автоматически создает задачу при переносе заседания.',
    isActive: true,
    trigger: 'Изменился статус в Судебном Скауте',
    condition: 'Тип изменения равен "Отложение судебного разбирательства"',
    action: 'Создать задачу в Операционном центре (Приоритет: КРИТИЧНО)'
  },
  {
    id: 'p-2',
    title: 'Протокол: Новый VIP-лид',
    description: 'Маршрутизирует крупные сделки на старших партнеров.',
    isActive: true,
    trigger: 'Поступила заявка из внешнего контура',
    condition: 'Сумма потенциального иска > 5 000 000 ₽',
    action: 'Назначить ответственным старшего партнера'
  },
  {
    id: 'p-3',
    title: 'Протокол: Блокировка производства',
    description: 'Инициирует пересмотр стратегии при отказах суда.',
    isActive: false,
    trigger: 'Получен отказ в удовлетворении ходатайства',
    condition: 'Без дополнительных условий',
    action: 'Изменить статус дела на "Требует пересмотра стратегии"'
  }
];

function Skeleton() {
  return (
    <div className="h-full bg-white p-8 flex gap-8 animate-pulse">
      <div className="w-1/3 border-r border-zinc-200 pr-8 flex flex-col gap-4">
        <div className="w-32 h-4 bg-zinc-100 mb-8" />
        {[1, 2, 3].map(i => (
          <div key={i} className="w-full h-24 bg-zinc-50 border border-zinc-100" />
        ))}
      </div>
      <div className="flex-1 flex flex-col gap-8">
        <div className="w-64 h-8 bg-zinc-100" />
        <div className="w-full h-32 bg-zinc-50" />
      </div>
    </div>
  );
}

export default function AutomationEngine() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [protocols, setProtocols] = useState<Protocol[]>(INITIAL_PROTOCOLS);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_PROTOCOLS[0].id);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 400);
    return () => clearTimeout(timer);
  }, []);

  if (!isLoaded) return <Skeleton />;

  const selectedProtocol = protocols.find(p => p.id === selectedId) || protocols[0];

  const toggleProtocol = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setProtocols(protocols.map(p => p.id === id ? { ...p, isActive: !p.isActive } : p));
  };

  const updateProtocol = (field: keyof Protocol, value: string) => {
    setProtocols(protocols.map(p => p.id === selectedId ? { ...p, [field]: value } : p));
  };

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2000);
    }, 600);
  };

  return (
    <div className="h-full bg-white flex overflow-hidden">
      {/* Left Sidebar: Registry of Protocols */}
      <div className="w-1/3 min-w-[320px] max-w-[400px] border-r border-zinc-200 flex flex-col bg-white z-10">
        <div className="p-6 border-b border-zinc-200 flex items-center justify-between bg-white">
          <h2 className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Реестр алгоритмов</h2>
          <Settings2 className="w-4 h-4 text-zinc-400" />
        </div>
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2">
          {protocols.map(protocol => (
            <button
              key={protocol.id}
              onClick={() => setSelectedId(protocol.id)}
              className={`w-full text-left p-5 border transition-all ${
                selectedId === protocol.id 
                  ? 'border-zinc-900 bg-zinc-50' 
                  : 'border-zinc-200 bg-white hover:border-zinc-400'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <div className="text-sm font-medium text-zinc-900 pr-4 leading-tight">{protocol.title}</div>
                <div 
                  onClick={(e) => toggleProtocol(protocol.id, e)}
                  className="cursor-pointer flex items-center gap-1.5 shrink-0 mt-0.5"
                >
                  {protocol.isActive ? (
                    <>
                      <Play className="w-3 h-3 text-zinc-900 fill-zinc-900" />
                      <span className="text-[9px] font-mono text-zinc-900 uppercase tracking-widest">Активен</span>
                    </>
                  ) : (
                    <>
                      <Square className="w-3 h-3 text-zinc-400" />
                      <span className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest">Отключен</span>
                    </>
                  )}
                </div>
              </div>
              <div className="text-[10px] text-zinc-500 font-mono leading-tight">
                {protocol.description}
              </div>
            </button>
          ))}
          
          <button className="w-full mt-4 py-4 border border-dashed border-zinc-300 text-[10px] font-mono text-zinc-500 uppercase tracking-widest hover:border-zinc-900 hover:text-zinc-900 transition-colors flex items-center justify-center gap-2">
            <Plus className="w-3 h-3" />
            СОЗДАТЬ АЛГОРИТМ
          </button>
        </div>
      </div>

      {/* Right Pane: Natural Language Builder */}
      <div className="flex-1 flex flex-col bg-white overflow-hidden relative">
        <div className="p-6 border-b border-zinc-200 flex items-center justify-between bg-white z-10">
          <div className="flex items-center gap-4">
            <h1 className="text-lg font-medium text-zinc-900 uppercase tracking-wide">{selectedProtocol.title}</h1>
            <span className="px-2 py-1 bg-zinc-100 text-[9px] font-mono text-zinc-500 uppercase tracking-widest border border-zinc-200">
              ID: {selectedProtocol.id}
            </span>
          </div>
          <button 
            onClick={handleSave}
            disabled={isSaving || saveSuccess}
            className={`px-6 py-2 text-[10px] font-mono uppercase tracking-widest transition-colors flex items-center gap-2 ${
              saveSuccess 
                ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' 
                : 'bg-zinc-900 text-white hover:bg-zinc-800 border border-zinc-900'
            }`}
          >
            {isSaving ? (
              <span className="animate-pulse">СОХРАНЕНИЕ...</span>
            ) : saveSuccess ? (
              <>
                <Check className="w-3 h-3" />
                СОХРАНЕНО
              </>
            ) : (
              'СОХРАНИТЬ АЛГОРИТМ'
            )}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-12 lg:p-24 flex items-center justify-center">
          <div className="max-w-4xl w-full flex flex-col gap-12">
            
            {/* Natural Language Sentence */}
            <div className="text-2xl lg:text-3xl font-light text-zinc-900 leading-loose">
              <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest mr-4 align-middle">КОГДА</span>
              <select 
                value={selectedProtocol.trigger}
                onChange={(e) => updateProtocol('trigger', e.target.value)}
                className="inline-block bg-transparent border-b-2 border-zinc-300 text-zinc-900 font-mono text-lg lg:text-xl outline-none focus:border-zinc-900 transition-colors cursor-pointer appearance-none pr-8 relative"
                style={{ backgroundImage: 'url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%2318181B%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.5rem top 50%', backgroundSize: '0.65rem auto' }}
              >
                {TRIGGER_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
              </select>
              
              <br className="hidden lg:block" />
              <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest mr-4 ml-0 lg:ml-8 align-middle inline-block mt-8 lg:mt-0">И УСЛОВИЕ</span>
              <select 
                value={selectedProtocol.condition}
                onChange={(e) => updateProtocol('condition', e.target.value)}
                className="inline-block bg-transparent border-b-2 border-zinc-300 text-zinc-900 font-mono text-lg lg:text-xl outline-none focus:border-zinc-900 transition-colors cursor-pointer appearance-none pr-8 relative"
                style={{ backgroundImage: 'url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%2318181B%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.5rem top 50%', backgroundSize: '0.65rem auto' }}
              >
                {CONDITION_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
              </select>

              <br className="hidden lg:block" />
              <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest mr-4 ml-0 lg:ml-8 align-middle inline-block mt-8 lg:mt-0">ТОГДА ВЫПОЛНИТЬ</span>
              <select 
                value={selectedProtocol.action}
                onChange={(e) => updateProtocol('action', e.target.value)}
                className="inline-block bg-transparent border-b-2 border-zinc-300 text-zinc-900 font-mono text-lg lg:text-xl outline-none focus:border-zinc-900 transition-colors cursor-pointer appearance-none pr-8 relative"
                style={{ backgroundImage: 'url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%2318181B%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.5rem top 50%', backgroundSize: '0.65rem auto' }}
              >
                {ACTION_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
              </select>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
