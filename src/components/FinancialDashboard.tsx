"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FileText, Download, Printer, ArrowRight, CheckCircle2, AlertCircle, Clock, FileSignature } from 'lucide-react';

// --- Types ---
type TransactionStatus = 'Оплачено' | 'В ожидании' | 'Просрочено';
type TransactionType = 'Гонорар' | 'Расход' | 'Пошлина';

interface Transaction {
  id: string;
  date: string;
  type: TransactionType;
  description: string;
  caseId: string;
  hoursVolume: string;
  amount: number;
  status: TransactionStatus;
}

interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
  total: number;
}

interface InvoicePreview {
  invoiceNumber: string;
  date: string;
  dueDate: string;
  clientName: string;
  clientAddress: string;
  clientInn: string;
  items: InvoiceItem[];
  subtotal: number;
  tax: number;
  total: number;
}

// --- Mock Data ---
const mockTransactions: Transaction[] = [
  { id: 'tr-001', date: '12.04.2026', type: 'Гонорар', description: 'Консультация по арбитражному спору', caseId: 'А40-2023/8472', hoursVolume: '4.5 ч', amount: 67500, status: 'Оплачено' },
  { id: 'tr-002', date: '10.04.2026', type: 'Расход', description: 'Оплата государственной пошлины', caseId: 'СИП-2024/0193', hoursVolume: '—', amount: 12000, status: 'Оплачено' },
  { id: 'tr-003', date: '08.04.2026', type: 'Гонорар', description: 'Подготовка процессуальных документов (Иск)', caseId: 'А40-2023/8472', hoursVolume: '12.0 ч', amount: 180000, status: 'В ожидании' },
  { id: 'tr-004', date: '01.04.2026', type: 'Гонорар', description: 'Представительство в суде первой инстанции', caseId: 'УД-2023/5510', hoursVolume: '8.0 ч', amount: 120000, status: 'Просрочено' },
  { id: 'tr-005', date: '28.03.2026', type: 'Пошлина', description: 'Нотариальное заверение доказательств', caseId: 'А41-2024/1102', hoursVolume: '—', amount: 15400, status: 'Оплачено' },
  { id: 'tr-006', date: '25.03.2026', type: 'Гонорар', description: 'Анализ договоров контрагента', caseId: 'А41-2024/1102', hoursVolume: '6.5 ч', amount: 97500, status: 'Оплачено' },
];

const mockInvoicePreview: InvoicePreview = {
  invoiceNumber: 'INV-2026-089',
  date: '12.04.2026',
  dueDate: '26.04.2026',
  clientName: 'ООО «Вектор»',
  clientAddress: '115225, г. Москва, ул. Большая Тульская, д. 17',
  clientInn: '7701234567',
  items: [
    { id: 'i-1', description: 'Анализ материалов дела и выработка правовой позиции', quantity: 10, rate: 15000, total: 150000 },
    { id: 'i-2', description: 'Подготовка искового заявления в Арбитражный суд', quantity: 12, rate: 15000, total: 180000 },
    { id: 'i-3', description: 'Участие в предварительном судебном заседании', quantity: 4, rate: 15000, total: 60000 },
    { id: 'i-4', description: 'Оплата государственной пошлины (возмещение)', quantity: 1, rate: 45000, total: 45000 },
  ],
  subtotal: 435000,
  tax: 0, // УСН
  total: 435000
};

const MOCK_ACT_MARKDOWN = `# АКТ ОБ ОКАЗАНИИ ЮРИДИЧЕСКИХ УСЛУГ
## по договору № {{CONTRACT_NUMBER}} от {{CONTRACT_DATE}}

г. Москва                                       «{{CURRENT_DATE}}»

**ООО «Protokol Legal Partners»**, именуемое в дальнейшем «Исполнитель», в лице Генерального директора, действующего на основании Устава, с одной стороны, и
**{{CLIENT_NAME}}**, именуемое в дальнейшем «Заказчик», в лице Генерального директора, действующего на основании Устава, с другой стороны,

составили настоящий Акт о нижеследующем:

1. Исполнитель оказал, а Заказчик принял следующие юридические услуги по делу № {{CASE_NUMBER}}:
   - Анализ материалов дела и выработка правовой позиции (10 ч.)
   - Подготовка искового заявления в Арбитражный суд (12 ч.)
   - Участие в предварительном судебном заседании (4 ч.)

2. Общая стоимость оказанных услуг составляет **{{AMOUNT}}** (Четыреста тридцать пять тысяч рублей 00 копеек), НДС не облагается в связи с применением Исполнителем УСН.

3. Услуги оказаны в полном объеме, в установленные сроки и с надлежащим качеством. Стороны претензий друг к другу не имеют.

**ИСПОЛНИТЕЛЬ:**
________________ / ______________ /

**ЗАКАЗЧИК:**
________________ / ______________ /
`;

const MOCK_AGREEMENT_MARKDOWN = `# СОГЛАШЕНИЕ О РАСТОРЖЕНИИ
## договора об оказании юридических услуг № {{CONTRACT_NUMBER}}

г. Москва                                       «{{CURRENT_DATE}}»

**ООО «Protokol Legal Partners»**, именуемое в дальнейшем «Исполнитель», с одной стороны, и
**{{CLIENT_NAME}}**, именуемое в дальнейшем «Заказчик», с другой стороны,

заключили настоящее Соглашение о нижеследующем:

1. Стороны пришли к соглашению расторгнуть Договор об оказании юридических услуг № {{CONTRACT_NUMBER}} от {{CONTRACT_DATE}} с момента подписания настоящего Соглашения.
2. Обязательства Сторон по Договору прекращаются с момента его расторжения.
3. Взаиморасчеты между Сторонами произведены в полном объеме. Претензий финансового или иного характера Стороны друг к другу не имеют.

**ИСПОЛНИТЕЛЬ:**
________________ / ______________ /

**ЗАКАЗЧИК:**
________________ / ______________ /
`;

// --- Utilities ---
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('ru-RU', { 
    style: 'currency', 
    currency: 'RUB', 
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount).replace('RUB', '₽');
};

// --- Components ---

function Skeleton() {
  return (
    <div className="min-h-full bg-white p-8 lg:p-12 flex flex-col gap-12 w-full animate-pulse">
      <div className="w-full h-12 border-b border-zinc-200 flex items-center">
        <div className="w-32 h-6 bg-zinc-100 rounded-none" />
      </div>
      <div className="flex flex-col gap-6">
        <div className="w-full h-8 border-b border-zinc-200 flex gap-4 pb-4">
          <div className="w-1/6 h-3 bg-zinc-100 rounded-none" />
          <div className="w-1/3 h-3 bg-zinc-100 rounded-none" />
          <div className="w-1/6 h-3 bg-zinc-100 rounded-none" />
        </div>
        {[1, 2, 3, 4, 5].map(i => (
          <div key={i} className="w-full h-12 border-b border-zinc-100 flex items-center gap-4 pb-4">
            <div className="w-1/6 h-4 bg-zinc-100 rounded-none" />
            <div className="w-1/3 h-4 bg-zinc-100 rounded-none" />
            <div className="w-1/6 h-4 bg-zinc-100 rounded-none" />
          </div>
        ))}
      </div>
    </div>
  );
}

function TimeTrackerWidget() {
  const [isActive, setIsActive] = useState(false);
  const [seconds, setSeconds] = useState(5045); // 01:24:05

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isActive) {
      interval = setInterval(() => {
        setSeconds(s => s + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isActive]);

  const formatTime = (totalSeconds: number) => {
    const h = Math.floor(totalSeconds / 3600).toString().padStart(2, '0');
    const m = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, '0');
    const s = (totalSeconds % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  return (
    <div className="flex items-center justify-between border-b border-zinc-200 pb-6 mb-8">
      <div className="flex items-center gap-6">
        <div className="flex flex-col">
          <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest mb-1">Глобальный таймер</span>
          <div className="flex items-center gap-3">
            {isActive ? (
              <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
            ) : (
              <div className="w-1.5 h-1.5 bg-zinc-300 rounded-full" />
            )}
            <span className="font-mono text-3xl tracking-tight text-zinc-900 leading-none">{formatTime(seconds)}</span>
          </div>
        </div>
        <div className="h-8 w-px bg-zinc-200 mx-2" />
        <div className="flex flex-col">
          <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest mb-1">Активное дело</span>
          <span className="font-mono text-sm text-zinc-900">А40-2023/8472</span>
        </div>
      </div>
      
      <button 
        onClick={() => setIsActive(!isActive)} 
        className={`px-6 py-2 text-xs font-mono uppercase tracking-widest border transition-colors ${
          isActive 
            ? 'border-red-200 text-red-600 hover:bg-red-50' 
            : 'border-zinc-200 text-zinc-900 hover:bg-zinc-50'
        }`}
      >
        {isActive ? 'ОСТАНОВИТЬ ЗАПИСЬ' : 'НАЧАТЬ ЗАПИСЬ'}
      </button>
    </div>
  );
}

export default function FinancialDashboard() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [view, setView] = useState<'ledger' | 'generator'>('ledger');
  const [generatorTab, setGeneratorTab] = useState<'invoices' | 'acts' | 'agreements'>('invoices');
  const [markdownContent, setMarkdownContent] = useState(MOCK_ACT_MARKDOWN);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (generatorTab === 'acts') {
      setMarkdownContent(MOCK_ACT_MARKDOWN);
    } else if (generatorTab === 'agreements') {
      setMarkdownContent(MOCK_AGREEMENT_MARKDOWN);
    }
  }, [generatorTab]);

  if (!isLoaded) return <Skeleton />;

  return (
    <div className="h-full bg-white text-zinc-900 overflow-hidden relative flex flex-col">
      <div className="p-8 lg:p-12 flex-1 overflow-y-auto">
        <TimeTrackerWidget />

        {/* Navigation Tabs */}
        <div className="flex items-center gap-8 border-b border-zinc-200 mb-8">
          <button 
            onClick={() => setView('ledger')}
            className={`pb-4 text-xs font-mono uppercase tracking-widest transition-colors relative ${
              view === 'ledger' ? 'text-zinc-900' : 'text-zinc-400 hover:text-zinc-600'
            }`}
          >
            Финансовый реестр
            {view === 'ledger' && <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-px bg-zinc-900" />}
          </button>
          <button 
            onClick={() => setView('generator')}
            className={`pb-4 text-xs font-mono uppercase tracking-widest transition-colors relative ${
              view === 'generator' ? 'text-zinc-900' : 'text-zinc-400 hover:text-zinc-600'
            }`}
          >
            Генератор шаблонов
            {view === 'generator' && <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-px bg-zinc-900" />}
          </button>
        </div>

        <AnimatePresence mode="wait">
          {view === 'ledger' ? (
            <motion.div
              key="ledger"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ type: 'spring', stiffness: 500, damping: 40 }}
              className="flex flex-col"
            >
              {/* Ledger Table */}
              <div className="grid grid-cols-12 gap-4 pb-4 border-b border-zinc-200 text-[10px] font-mono text-zinc-400 uppercase tracking-widest">
                <div className="col-span-1">Дата</div>
                <div className="col-span-1">Тип</div>
                <div className="col-span-4">Описание</div>
                <div className="col-span-2">Дело</div>
                <div className="col-span-1 text-right">Часы/Объем</div>
                <div className="col-span-2 text-right">Сумма</div>
                <div className="col-span-1 text-right">Статус</div>
              </div>

              <div className="flex flex-col">
                {mockTransactions.map((tr) => (
                  <div 
                    key={tr.id}
                    className="grid grid-cols-12 gap-4 py-4 border-b border-zinc-100 items-center hover:bg-zinc-50 transition-colors"
                  >
                    <div className="col-span-1 text-xs font-mono text-zinc-500">{tr.date}</div>
                    <div className="col-span-1 text-xs text-zinc-500">{tr.type}</div>
                    <div className="col-span-4 text-sm font-medium text-zinc-900 truncate pr-4">{tr.description}</div>
                    <div className="col-span-2 text-xs font-mono text-zinc-500">{tr.caseId}</div>
                    <div className="col-span-1 text-xs font-mono text-zinc-500 text-right">{tr.hoursVolume}</div>
                    <div className="col-span-2 text-sm font-mono text-zinc-900 text-right">{formatCurrency(tr.amount)}</div>
                    <div className="col-span-1 flex justify-end">
                      {tr.status === 'Оплачено' && <span className="text-xs text-zinc-500 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> {tr.status}</span>}
                      {tr.status === 'В ожидании' && <span className="text-xs text-zinc-400 flex items-center gap-1"><Clock className="w-3 h-3" /> {tr.status}</span>}
                      {tr.status === 'Просрочено' && <span className="text-xs text-rose-600 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> {tr.status}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="generator"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ type: 'spring', stiffness: 500, damping: 40 }}
              className="flex flex-col h-full"
            >
              {/* Generator Sub-Tabs */}
              <div className="flex items-center gap-4 mb-8">
                <button 
                  onClick={() => setGeneratorTab('invoices')}
                  className={`px-4 py-2 text-[10px] font-mono uppercase tracking-widest border transition-colors ${
                    generatorTab === 'invoices' ? 'border-zinc-900 bg-zinc-900 text-white' : 'border-zinc-200 text-zinc-500 hover:border-zinc-300'
                  }`}
                >
                  СЧЕТА
                </button>
                <button 
                  onClick={() => setGeneratorTab('acts')}
                  className={`px-4 py-2 text-[10px] font-mono uppercase tracking-widest border transition-colors ${
                    generatorTab === 'acts' ? 'border-zinc-900 bg-zinc-900 text-white' : 'border-zinc-200 text-zinc-500 hover:border-zinc-300'
                  }`}
                >
                  АКТЫ
                </button>
                <button 
                  onClick={() => setGeneratorTab('agreements')}
                  className={`px-4 py-2 text-[10px] font-mono uppercase tracking-widest border transition-colors ${
                    generatorTab === 'agreements' ? 'border-zinc-900 bg-zinc-900 text-white' : 'border-zinc-200 text-zinc-500 hover:border-zinc-300'
                  }`}
                >
                  СОГЛАШЕНИЯ
                </button>
              </div>

              {generatorTab === 'invoices' ? (
                <div className="flex flex-col items-center bg-zinc-50/50 -mx-8 lg:-mx-12 -mb-8 lg:-mb-12 p-8 lg:p-12 min-h-[800px]">
                  {/* Swiss Style Invoice Preview */}
                  <div className="w-full max-w-4xl bg-white border border-zinc-200 shadow-sm p-12 lg:p-20">
                    
                    {/* Invoice Header */}
                    <div className="flex justify-between items-start border-b-2 border-zinc-900 pb-12 mb-12">
                      <div>
                        <h1 className="text-4xl lg:text-5xl font-sans font-bold tracking-tighter text-zinc-900 uppercase leading-none">СЧЕТ-ФАКТУРА</h1>
                        <p className="text-sm font-mono text-zinc-500 mt-4">№ {mockInvoicePreview.invoiceNumber} // ОТ {mockInvoicePreview.date}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold text-zinc-900 uppercase tracking-widest">Protokol Legal Partners</div>
                        <div className="text-xs text-zinc-500 mt-2 leading-relaxed">
                          Пресненская наб., 12<br/>
                          Москва, 123317<br/>
                          ИНН: 7701234567<br/>
                          КПП: 770101001
                        </div>
                      </div>
                    </div>

                    {/* Client Info & Meta */}
                    <div className="grid grid-cols-2 gap-12 mb-16">
                      <div>
                        <div className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest mb-2">Плательщик</div>
                        <div className="text-lg font-medium text-zinc-900 mb-1">{mockInvoicePreview.clientName}</div>
                        <div className="text-sm text-zinc-500 leading-relaxed">
                          {mockInvoicePreview.clientAddress}<br/>
                          ИНН: {mockInvoicePreview.clientInn}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest mb-2">Срок оплаты</div>
                        <div className="text-lg font-mono text-zinc-900">{mockInvoicePreview.dueDate}</div>
                      </div>
                    </div>

                    {/* Invoice Items */}
                    <div className="mb-16">
                      <div className="grid grid-cols-12 gap-4 pb-4 border-b border-zinc-900 text-[10px] font-mono text-zinc-900 uppercase tracking-widest">
                        <div className="col-span-6">Описание услуг</div>
                        <div className="col-span-2 text-right">Кол-во (ч)</div>
                        <div className="col-span-2 text-right">Ставка</div>
                        <div className="col-span-2 text-right">Сумма</div>
                      </div>
                      
                      <div className="flex flex-col">
                        {mockInvoicePreview.items.map((item) => (
                          <div key={item.id} className="grid grid-cols-12 gap-4 py-4 border-b border-zinc-200">
                            <div className="col-span-6 text-sm text-zinc-900 pr-4">{item.description}</div>
                            <div className="col-span-2 text-sm font-mono text-zinc-500 text-right">{item.quantity}</div>
                            <div className="col-span-2 text-sm font-mono text-zinc-500 text-right">{formatCurrency(item.rate)}</div>
                            <div className="col-span-2 text-sm font-mono text-zinc-900 text-right">{formatCurrency(item.total)}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Totals */}
                    <div className="flex justify-end">
                      <div className="w-1/2">
                        <div className="flex justify-between py-2 border-b border-zinc-200">
                          <span className="text-sm text-zinc-500">Подытог</span>
                          <span className="text-sm font-mono text-zinc-900">{formatCurrency(mockInvoicePreview.subtotal)}</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-zinc-200">
                          <span className="text-sm text-zinc-500">НДС (Без НДС, УСН)</span>
                          <span className="text-sm font-mono text-zinc-900">{formatCurrency(mockInvoicePreview.tax)}</span>
                        </div>
                        <div className="flex justify-between py-4 mt-2">
                          <span className="text-lg font-bold text-zinc-900 uppercase tracking-widest">Итого к оплате</span>
                          <span className="text-xl font-mono font-bold text-zinc-900">{formatCurrency(mockInvoicePreview.total)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Footer / Actions */}
                    <div className="mt-24 pt-8 border-t border-zinc-200 flex items-center justify-between">
                      <div className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">
                        Сгенерировано алгоритмически // Protokol OS
                      </div>
                      <div className="flex items-center gap-4">
                        <button className="flex items-center gap-2 px-4 py-2 border border-zinc-200 text-xs font-mono text-zinc-900 hover:bg-zinc-50 transition-colors">
                          <Printer className="w-3 h-3" />
                          <span>ПЕЧАТЬ</span>
                        </button>
                        <button className="flex items-center gap-2 px-4 py-2 bg-zinc-900 text-white text-xs font-mono hover:bg-zinc-800 transition-colors">
                          <Download className="w-3 h-3" />
                          <span>ЭКСПОРТ PDF</span>
                        </button>
                      </div>
                    </div>

                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col min-h-[600px] border border-zinc-200">
                  <div className="flex-1 grid grid-cols-2">
                    {/* Left Pane: Markdown Editor */}
                    <div className="border-r border-zinc-200 flex flex-col bg-zinc-50/30">
                      <div className="p-4 border-b border-zinc-200 bg-white flex items-center justify-between">
                        <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Markdown Исходник</span>
                        <FileText className="w-4 h-4 text-zinc-400" />
                      </div>
                      <textarea
                        value={markdownContent}
                        onChange={(e) => setMarkdownContent(e.target.value)}
                        className="flex-1 w-full p-6 bg-transparent resize-none outline-none font-mono text-sm text-zinc-800 leading-relaxed"
                        spellCheck={false}
                      />
                    </div>
                    
                    {/* Right Pane: Compiled Preview */}
                    <div className="flex flex-col bg-white">
                      <div className="p-4 border-b border-zinc-200 flex items-center justify-between">
                        <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Предпросмотр документа</span>
                        <FileSignature className="w-4 h-4 text-zinc-400" />
                      </div>
                      <div className="flex-1 p-12 overflow-y-auto">
                        <div className="max-w-xl mx-auto font-serif text-zinc-900 whitespace-pre-wrap leading-relaxed">
                          {markdownContent
                            .replace(/# (.*)/g, '<h1 class="text-2xl font-bold mb-4 text-center uppercase tracking-wide">$1</h1>')
                            .replace(/## (.*)/g, '<h2 class="text-lg mb-8 text-center">$1</h2>')
                            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                            .replace(/{{(.*?)}}/g, '<span class="bg-zinc-100 px-1 font-mono text-xs text-zinc-600 border border-zinc-200">$1</span>')
                          }
                          <div dangerouslySetInnerHTML={{ 
                            __html: markdownContent
                              .replace(/# (.*)/g, '<h1 class="text-2xl font-bold mb-4 text-center uppercase tracking-wide">$1</h1>')
                              .replace(/## (.*)/g, '<h2 class="text-lg mb-8 text-center">$1</h2>')
                              .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                              .replace(/{{(.*?)}}/g, '<span class="bg-zinc-100 px-1 font-mono text-xs text-zinc-600 border border-zinc-200">$1</span>')
                              .split('\n').map(line => {
                                if (line.startsWith('<h')) return line;
                                return `<p class="mb-4">${line}</p>`;
                              }).join('')
                          }} className="hidden" />
                          
                          {/* Rendered output for simplicity in preview without complex markdown parser */}
                          <div className="prose prose-zinc prose-sm max-w-none">
                            {markdownContent.split('\n').map((line, i) => {
                              if (line.startsWith('# ')) return <h1 key={i} className="text-2xl font-bold mb-4 text-center uppercase tracking-wide">{line.replace('# ', '')}</h1>;
                              if (line.startsWith('## ')) return <h2 key={i} className="text-lg mb-8 text-center">{line.replace('## ', '')}</h2>;
                              
                              let formattedLine = line;
                              const parts = formattedLine.split(/(\*\*.*?\*\*|{{.*?}})/g);
                              
                              return (
                                <p key={i} className="mb-4 min-h-[1.5em]">
                                  {parts.map((part, j) => {
                                    if (part.startsWith('**') && part.endsWith('**')) {
                                      return <strong key={j}>{part.slice(2, -2)}</strong>;
                                    }
                                    if (part.startsWith('{{') && part.endsWith('}}')) {
                                      return <span key={j} className="bg-zinc-100 px-1 font-mono text-xs text-zinc-600 border border-zinc-200">{part.slice(2, -2)}</span>;
                                    }
                                    return <span key={j}>{part}</span>;
                                  })}
                                </p>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Action Bar */}
                  <div className="p-4 border-t border-zinc-200 bg-white flex justify-end">
                    <button className="px-6 py-3 bg-zinc-900 text-white text-xs font-mono uppercase tracking-widest hover:bg-zinc-800 transition-colors flex items-center gap-2">
                      <FileSignature className="w-4 h-4" />
                      СГЕНЕРИРОВАТЬ И ПРИКРЕПИТЬ К ДЕЛУ
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
