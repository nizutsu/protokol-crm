"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FileSignature, Lock, CheckCircle, AlertCircle, ArrowLeft, FileCode2, Printer, ChevronRight, RefreshCw, FileText } from 'lucide-react';

// --- Types ---
interface Contract {
  id: string;
  number: string;
  date: string;
  client: string;
  subject: string;
  signStatus: 'Подписан' | 'На подписании' | 'Черновик';
  finStatus: 'Оплачен' | 'Аванс не получен' | 'АВАНС ПРОСРОЧЕН';
}

// --- Mock Data ---
const mockContracts: Contract[] = [
  {
    id: 'cnt-001',
    number: '75-АБ/2026',
    date: '10.04.2026',
    client: 'ООО «СургутНефтеХим»',
    subject: 'Абонентское юридическое обслуживание',
    signStatus: 'Подписан',
    finStatus: 'Оплачен'
  },
  {
    id: 'cnt-002',
    number: '76-СУД/2026',
    date: '05.04.2026',
    client: 'ПАО «Меридиан Траст»',
    subject: 'Представтельство в суде (А41-2024/1102)',
    signStatus: 'Подписан',
    finStatus: 'АВАНС ПРОСРОЧЕН'
  },
  {
    id: 'cnt-003',
    number: '77-КОНС/2026',
    date: '12.04.2026',
    client: 'ИП Устюжин В.В.',
    subject: 'Подготовка правового заключения',
    signStatus: 'На подписании',
    finStatus: 'Аванс не получен'
  }
];

const rawTemplate = `# ДОГОВОР ОБ ОКАЗАНИИ ЮРИДИЧЕСКИХ УСЛУГ № {{CONTRACT_NUMBER}}

г. Сургут, ХМАО - Югра
Дата: {{DATE}}

Индивидуальный предприниматель Пирожков И.П., действующий на основании ОГРНИП 315860200012345, именуемый в дальнейшем "Исполнитель", с одной стороны, и
{{CLIENT_NAME}} (ИНН: {{INN}}), именуемое(ый) в дальнейшем "Заказчик", заключили настоящий договор о нижеследующем:

1. ПРЕДМЕТ ДОГОВОРА
1.1. Исполнитель обязуется оказать Заказчику юридические услуги по делу {{CASE_NUMBER}}, а Заказчик обязуется оплатить эти услуги.
1.2. Услуги включают: правовой анализ ситуации, подготовку процессуальных документов, представительство в Арбитражном суде ХМАО - Югры.

2. СТОИМОСТЬ УСЛУГ И ПОРЯДОК РАСЧЕТОВ
2.1. Стоимость услуг составляет {{AMOUNT}} рублей.
2.2. Заказчик выплачивает аванс в размере 100% в течение 3 (трех) рабочих дней с момента подписания.

3. ОТВЕТСТВЕННОСТЬ СТОРОН
3.1. За неисполнение обязательств стороны несут ответственность согласно законодательству РФ.

ИСПОЛНИТЕЛЬ:
ИП Пирожков И.П.
ИНН 860200112233
_________________ /Пирожков И.П./

ЗАКАЗЧИК:
{{CLIENT_NAME}}
ИНН {{INN}}
_________________ /________________/`;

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

export default function ContractManager() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [view, setView] = useState<'registry' | 'generator' | 'detail'>('registry');
  const [selectedContract, setSelectedContract] = useState<Contract | null>(null);
  
  // Generator State
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGenerated, setIsGenerated] = useState(false);
  const [compiledText, setCompiledText] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 400);
    return () => clearTimeout(timer);
  }, []);

  const handleGenerate = () => {
    setIsGenerating(true);
    // Simulate algorithmic data injection
    setTimeout(() => {
      const filled = rawTemplate
        .replace('{{CONTRACT_NUMBER}}', '78-СУД/2026')
        .replace('{{DATE}}', '12.04.2026')
        .replace(/{{CLIENT_NAME}}/g, 'ООО «СургутНефтеХим»')
        .replace(/{{INN}}/g, '8602123456')
        .replace('{{CASE_NUMBER}}', 'А75-1024/2026')
        .replace('{{AMOUNT}}', '350 000');
      
      setCompiledText(filled);
      setIsGenerated(true);
      setIsGenerating(false);
    }, 1200);
  };

  if (!isLoaded) return <Skeleton />;

  return (
    <div className="h-full bg-white text-zinc-900 flex flex-col overflow-hidden">
      <AnimatePresence mode="wait">
        
        {/* PART 1: THE REGISTRY */}
        {view === 'registry' && (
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
                <h1 className="text-2xl font-medium tracking-tight text-zinc-900">Реестр договоров</h1>
                <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mt-1">
                  Обязательства и биллинг
                </span>
              </div>
              <button 
                onClick={() => { setView('generator'); setIsGenerated(false); setCompiledText(''); }}
                className="px-4 py-2 bg-zinc-900 text-white text-xs font-mono uppercase tracking-widest hover:bg-zinc-800 transition-colors flex items-center gap-2"
              >
                <FileSignature className="w-3.5 h-3.5" />
                Создать договор
              </button>
            </header>

            <div className="w-full text-left border-collapse">
              {/* Table Header */}
              <div className="grid grid-cols-12 gap-4 pb-4 border-b border-zinc-200 text-[10px] font-mono text-zinc-400 uppercase tracking-widest">
                <div className="col-span-2">Номер / Дата</div>
                <div className="col-span-3">Клиент</div>
                <div className="col-span-3">Предмет</div>
                <div className="col-span-2">Статус подписания</div>
                <div className="col-span-2 text-right">Финансовый статус</div>
              </div>

              {/* Table Body */}
              <div className="flex flex-col">
                {mockContracts.map((contract, index) => (
                  <motion.div 
                    key={contract.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => { setSelectedContract(contract); setView('detail'); }}
                    className="grid grid-cols-12 gap-4 py-5 border-b border-zinc-100 group hover:bg-zinc-50 cursor-pointer transition-colors items-center"
                  >
                    <div className="col-span-2 flex flex-col gap-1">
                      <span className="text-sm font-mono text-zinc-900 group-hover:underline decoration-zinc-300 underline-offset-4">{contract.number}</span>
                      <span className="text-[10px] font-mono text-zinc-400">{contract.date}</span>
                    </div>
                    <div className="col-span-3">
                      <span className="text-xs text-zinc-900">{contract.client}</span>
                    </div>
                    <div className="col-span-3">
                      <span className="text-xs text-zinc-600 truncate block pr-4">{contract.subject}</span>
                    </div>
                    <div className="col-span-2">
                      <span className={`text-[10px] font-mono uppercase tracking-widest flex items-center gap-1.5 ${
                        contract.signStatus === 'Подписан' ? 'text-zinc-900' : 'text-zinc-400'
                      }`}>
                        {contract.signStatus === 'Подписан' && <CheckCircle className="w-3 h-3" />}
                        {contract.signStatus}
                      </span>
                    </div>
                    <div className="col-span-2 text-right flex justify-end">
                      <span className={`text-[10px] font-mono uppercase tracking-widest px-2 py-1 ${
                        contract.finStatus === 'АВАНС ПРОСРОЧЕН' ? 'text-rose-600 bg-rose-50 border border-rose-100 font-bold' : 
                        contract.finStatus === 'Оплачен' ? 'text-zinc-500' : 'text-zinc-600 bg-zinc-100'
                      }`}>
                        {contract.finStatus}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* PART 2: OBSIDIAN TEMPLATING & 1-CLICK GENERATOR */}
        {view === 'generator' && (
          <motion.div 
            key="generator"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="flex-1 flex flex-col h-full"
          >
            <header className="shrink-0 px-8 lg:px-12 py-6 border-b border-zinc-200 flex items-center justify-between bg-white">
              <div className="flex items-center gap-6">
                <button 
                  onClick={() => setView('registry')}
                  className="flex items-center gap-2 text-xs font-mono text-zinc-500 hover:text-zinc-900 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  НАЗАД
                </button>
                <div className="w-px h-4 bg-zinc-200" />
                <h1 className="text-sm font-medium tracking-wide text-zinc-900 uppercase">Генерация договора</h1>
              </div>
              
              <button 
                onClick={handleGenerate}
                disabled={isGenerating || isGenerated}
                className="px-4 py-2 bg-zinc-900 text-white text-xs font-mono uppercase tracking-widest hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
              >
                {isGenerating ? (
                  <><RefreshCw className="w-3.5 h-3.5 animate-spin" /> Алгоритм генерации...</>
                ) : isGenerated ? (
                  <><CheckCircle className="w-3.5 h-3.5" /> Сгенерировано</>
                ) : (
                  <><FileCode2 className="w-3.5 h-3.5" /> Генерировать из карточки клиента</>
                )}
              </button>
            </header>

            <div className="flex-1 flex overflow-hidden">
              {/* Left Pane: Raw Markdown Template */}
              <div className="w-1/2 border-r border-zinc-200 flex flex-col bg-zinc-50">
                <div className="shrink-0 p-3 border-b border-zinc-200 flex items-center gap-2 bg-zinc-100/50">
                  <FileCode2 className="w-3.5 h-3.5 text-zinc-400" />
                  <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Obsidian Protocol // Raw Markdown</span>
                </div>
                <div className="flex-1 p-6 overflow-y-auto">
                  <pre className="text-[10px] font-mono text-zinc-600 whitespace-pre-wrap leading-relaxed">
                    {rawTemplate}
                  </pre>
                </div>
              </div>

              {/* Right Pane: Compiled Output */}
              <div className="w-1/2 flex flex-col bg-zinc-100/30">
                <div className="shrink-0 p-3 border-b border-zinc-200 flex items-center justify-between bg-white">
                  <div className="flex items-center gap-2">
                    <FileText className="w-3.5 h-3.5 text-zinc-400" />
                    <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Compiled Document // Предпросмотр</span>
                  </div>
                  {isGenerated && (
                    <button className="text-[10px] font-mono text-zinc-500 hover:text-zinc-900 flex items-center gap-1 transition-colors">
                      <Printer className="w-3 h-3" /> ПЕЧАТЬ
                    </button>
                  )}
                </div>
                <div className="flex-1 p-8 lg:p-12 overflow-y-auto flex justify-center">
                  {isGenerated ? (
                    <div className="w-full max-w-2xl bg-white border border-zinc-200 shadow-sm p-12">
                      <div className="font-serif text-sm text-zinc-900 leading-relaxed whitespace-pre-wrap">
                        {compiledText}
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center text-zinc-400 gap-4 h-full">
                      <FileSignature className="w-8 h-8 opacity-20" />
                      <span className="text-[10px] font-mono uppercase tracking-widest">Ожидание запуска алгоритма...</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* PART 3: CONTRACT DETAIL & PRODUCTION LOCK */}
        {view === 'detail' && selectedContract && (
          <motion.div 
            key="detail"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="flex-1 overflow-y-auto p-8 lg:p-12 max-w-3xl mx-auto w-full flex flex-col"
          >
            <button 
              onClick={() => { setView('registry'); setSelectedContract(null); }}
              className="flex items-center gap-2 text-xs font-mono text-zinc-500 hover:text-zinc-900 transition-colors self-start mb-8"
            >
              <ArrowLeft className="w-4 h-4" />
              НАЗАД К РЕЕСТРУ
            </button>

            {/* THE PRODUCTION LOCK */}
            {(selectedContract.finStatus === 'Аванс не получен' || selectedContract.finStatus === 'АВАНС ПРОСРОЧЕН') && (
              <div className="bg-zinc-100 border border-zinc-200 p-5 flex items-start gap-4 mb-10">
                <Lock className="w-5 h-5 text-zinc-900 shrink-0 mt-0.5" />
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-bold text-zinc-900 uppercase tracking-widest">Производство заблокировано</span>
                  <span className="text-xs text-zinc-700">Задачи по данному договору заморожены до поступления первого платежа. Операционный центр не принимает новые вводные.</span>
                </div>
              </div>
            )}

            <header className="flex flex-col gap-4 mb-12 pb-8 border-b border-zinc-200">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono bg-zinc-100 text-zinc-600 px-2 py-1">
                  ДОГОВОР {selectedContract.number}
                </span>
                <span className="text-xs font-mono text-zinc-500">{selectedContract.date}</span>
              </div>
              <h1 className="text-2xl font-serif font-medium tracking-tight text-zinc-900 mt-2">
                {selectedContract.subject}
              </h1>
              <span className="text-sm text-zinc-600">{selectedContract.client}</span>
            </header>

            <div className="flex flex-col gap-8">
              <section className="flex flex-col gap-4">
                <h2 className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Статус исполнения</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 border border-zinc-200 flex flex-col gap-2 bg-zinc-50/50">
                    <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">Юридический статус</span>
                    <span className="text-sm font-medium text-zinc-900">{selectedContract.signStatus}</span>
                  </div>
                  <div className={`p-4 border flex flex-col gap-2 ${selectedContract.finStatus === 'АВАНС ПРОСРОЧЕН' ? 'border-rose-200 bg-rose-50/30' : 'border-zinc-200 bg-zinc-50/50'}`}>
                    <span className={`text-[10px] font-mono uppercase tracking-widest ${selectedContract.finStatus === 'АВАНС ПРОСРОЧЕН' ? 'text-rose-600' : 'text-zinc-400'}`}>Финансовый статус</span>
                    <span className={`text-sm font-medium ${selectedContract.finStatus === 'АВАНС ПРОСРОЧЕН' ? 'text-rose-600' : 'text-zinc-900'}`}>{selectedContract.finStatus}</span>
                  </div>
                </div>
              </section>

              <section className="flex flex-col gap-4 mt-4">
                <h2 className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Связанные документы</h2>
                <div className="flex items-center justify-between p-4 border border-zinc-200 hover:bg-zinc-50 transition-colors cursor-pointer">
                  <div className="flex items-center gap-3">
                    <FileText className="w-4 h-4 text-zinc-400" />
                    <span className="text-xs font-mono text-zinc-900">Скан-копия_договора.pdf</span>
                  </div>
                  <span className="text-[10px] font-mono text-zinc-400">2.4 MB</span>
                </div>
              </section>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
