"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, GitCommit, Lock, Download, FileText, CheckCircle } from 'lucide-react';

// --- Types ---
interface VaultDocument {
  id: string;
  filename: string;
  type: string;
  size: string;
  author: string;
  lastModified: string;
  hash: string;
}

type DiffSegmentType = 'unchanged' | 'insertion' | 'deletion';

interface DiffSegment {
  type: DiffSegmentType;
  text: string;
}

interface DocumentDraft {
  id: string;
  title: string;
  content: string;
  diffContent: DiffSegment[];
}

// --- Mock Data ---
const mockVaultData: VaultDocument[] = [
  { id: 'doc-1', filename: 'Исковое_заявление_ООО_Вектор_v2', type: 'DOCX', size: '1.2 MB', author: 'А. Смирнов', lastModified: '10 мин. назад', hash: 'a7f9e2b...4c9' },
  { id: 'doc-2', filename: 'Приложение_1_Финансовый_отчет_2023', type: 'PDF', size: '14.5 MB', author: 'М. Иванова', lastModified: '2 часа назад', hash: 'b3d1a8f...9b2' },
  { id: 'doc-3', filename: 'Протокол_судебного_заседания_А40', type: 'PDF', size: '4.1 MB', author: 'Секретарь суда', lastModified: '1 день назад', hash: 'c9e4b1a...7f3' },
  { id: 'doc-4', filename: 'Договор_об_оказании_услуг_Подписан', type: 'PDF', size: '850 KB', author: 'Администратор', lastModified: '5 дней назад', hash: 'f2a8c9d...1e4' },
  { id: 'doc-5', filename: 'Переписка_с_ответчиком_Октябрь', type: 'EML', size: '120 KB', author: 'А. Смирнов', lastModified: '1 неделю назад', hash: 'e5b7f2c...8a1' },
];

const mockDocumentDraft: DocumentDraft = {
  id: 'doc-1',
  title: 'ИСКОВОЕ ЗАЯВЛЕНИЕ О ВЗЫСКАНИИ ЗАДОЛЖЕННОСТИ',
  content: `В Арбитражный суд города Москвы
115225, г. Москва, ул. Большая Тульская, д. 17

Истец: ООО «Вектор»
ИНН: 7701234567, ОГРН: 1234567890123
Адрес: 123456, г. Москва, ул. Ленина, д. 1, офис 12

Ответчик: АО «Глобал Строй»
ИНН: 7709876543, ОГРН: 3210987654321
Адрес: 119019, г. Москва, ул. Арбат, д. 10

ИСКОВОЕ ЗАЯВЛЕНИЕ
о взыскании задолженности по договору подряда

Между ООО «Вектор» (далее — Истец) и АО «Глобал Строй» (далее — Ответчик) был заключен Договор строительного подряда № 45-B от 15.03.2023 г. (далее — Договор).
В соответствии с п. 1.1 Договора Истец обязался выполнить строительно-монтажные работы, а Ответчик обязался принять их результат и уплатить обусловленную цену.

Истец свои обязательства выполнил в полном объеме и в установленный срок, что подтверждается Актами о приемке выполненных работ (форма КС-2) и Справками о стоимости выполненных работ и затрат (форма КС-3), подписанными сторонами без замечаний.

Однако Ответчик нарушил свои обязательства по оплате выполненных работ. Согласно п. 3.2 Договора, оплата должна была быть произведена в течение 10 (десяти) рабочих дней с момента подписания Актов КС-2. На сегодняшний день задолженность Ответчика составляет 12 500 000 (двенадцать миллионов пятьсот тысяч) рублей.`,
  diffContent: [
    { type: 'unchanged', text: 'В Арбитражный суд города Москвы\n115225, г. Москва, ул. Большая Тульская, д. 17\n\nИстец: ООО «Вектор»\nИНН: 7701234567, ОГРН: 1234567890123\nАдрес: 123456, г. Москва, ул. Ленина, д. 1, офис 12\n\nОтветчик: АО «Глобал Строй»\nИНН: 7709876543, ОГРН: 3210987654321\nАдрес: 119019, г. Москва, ул. Арбат, д. 10\n\nИСКОВОЕ ЗАЯВЛЕНИЕ\nо взыскании задолженности по договору подряда\n\nМежду ООО «Вектор» (далее — Истец) и АО «Глобал Строй» (далее — Ответчик) был заключен Договор строительного подряда № 45-B от 15.03.2023 г. (далее — Договор).\nВ соответствии с п. 1.1 Договора Истец обязался выполнить строительно-монтажные работы, а Ответчик обязался принять их результат и уплатить обусловленную цену.\n\nИстец свои обязательства выполнил в полном объеме и в установленный срок, что подтверждается Актами о приемке выполненных работ (форма КС-2) и Справками о стоимости выполненных работ и затрат (форма КС-3), подписанными сторонами без замечаний.\n\nОднако Ответчик нарушил свои обязательства по оплате выполненных работ. Согласно п. 3.2 Договора, оплата должна была быть произведена в течение 10 (десяти) рабочих дней с момента подписания Актов КС-2. На сегодняшний день задолженность Ответчика составляет ' },
    { type: 'deletion', text: '10 000 000 (десять миллионов) рублей.' },
    { type: 'insertion', text: '12 500 000 (двенадцать миллионов пятьсот тысяч) рублей, включая неустойку за просрочку платежа.' }
  ]
};

// --- Components ---

function Skeleton() {
  return (
    <div className="min-h-full bg-white p-8 lg:p-12 flex flex-col gap-12 w-full animate-pulse">
      <div className="w-full h-32 border border-dashed border-zinc-300 flex items-center justify-center">
        <div className="w-48 h-4 bg-zinc-100 rounded-none" />
      </div>
      <div className="flex flex-col gap-6">
        <div className="w-full h-8 border-b border-zinc-200 flex gap-4 pb-4">
          <div className="w-1/4 h-3 bg-zinc-100 rounded-none" />
          <div className="w-1/6 h-3 bg-zinc-100 rounded-none" />
          <div className="w-1/6 h-3 bg-zinc-100 rounded-none" />
        </div>
        {[1, 2, 3, 4, 5].map(i => (
          <div key={i} className="w-full h-12 border-b border-zinc-100 flex items-center gap-4 pb-4">
            <div className="w-1/3 h-4 bg-zinc-200 rounded-none" />
            <div className="w-16 h-4 bg-zinc-100 rounded-none" />
            <div className="w-20 h-4 bg-zinc-100 rounded-none" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DocumentVault() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [view, setView] = useState<'vault' | 'drafter'>('vault');
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [isDiffMode, setIsDiffMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 600);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery), 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleOpenDocument = (id: string) => {
    setSelectedDocId(id);
    setView('drafter');
  };

  const handleCloseDocument = () => {
    setView('vault');
    setTimeout(() => {
      setSelectedDocId(null);
      setIsDiffMode(false);
    }, 200);
  };

  if (!isLoaded) return <Skeleton />;

  const filteredDocs = mockVaultData.filter(doc => 
    doc.filename.toLowerCase().includes(debouncedQuery.toLowerCase()) || 
    doc.author.toLowerCase().includes(debouncedQuery.toLowerCase())
  );

  return (
    <div className="h-full bg-white text-zinc-900 overflow-hidden relative">
      <AnimatePresence mode="wait">
        {view === 'vault' ? (
          <motion.div
            key="vault"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 500, damping: 40 }}
            className="h-full p-8 lg:p-12 flex flex-col gap-12 overflow-y-auto"
          >
            {/* Header */}
            <header className="flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <h1 className="text-sm font-medium tracking-wide uppercase text-zinc-900 flex items-center gap-3">
                  <Lock className="w-4 h-4 text-zinc-500" />
                  Криптографический реестр файлов
                </h1>
                <p className="text-xs font-mono text-zinc-500">ЗАЩИЩЕННЫЙ АНКЛАВ // СКВОЗНОЕ ШИФРОВАНИЕ</p>
              </div>
              <div className="relative w-full max-w-md">
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Поиск по названию файла или автору..." 
                  className="w-full pl-4 pr-4 py-2 border-b border-zinc-300 text-sm font-mono text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-zinc-900 transition-colors bg-transparent"
                />
              </div>
            </header>

            {/* Upload Dropzone */}
            <div className="w-full py-12 border border-dashed border-zinc-300 flex items-center justify-center cursor-pointer hover:bg-zinc-50 transition-colors">
              <span className="text-xs font-mono text-zinc-500 uppercase tracking-widest">
                Защищенная зона загрузки // Перетащите или нажмите для выбора файлов
              </span>
            </div>

            {/* Ledger Table */}
            <div className="flex flex-col">
              {/* Table Header */}
              <div className="grid grid-cols-12 gap-4 pb-4 border-b border-zinc-200 text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                <div className="col-span-4">Название файла</div>
                <div className="col-span-1">Формат</div>
                <div className="col-span-1">Размер</div>
                <div className="col-span-2">Автор</div>
                <div className="col-span-2">Дата изменения</div>
                <div className="col-span-2">Хэш (SHA-256)</div>
              </div>

              {/* Table Rows */}
              <div className="flex flex-col">
                {filteredDocs.map((doc) => (
                  <div 
                    key={doc.id}
                    onClick={() => handleOpenDocument(doc.id)}
                    className="grid grid-cols-12 gap-4 py-4 border-b border-zinc-200 items-center cursor-pointer hover:bg-zinc-50 transition-colors group"
                  >
                    <div className="col-span-4 flex items-center gap-3">
                      <FileText className="w-4 h-4 text-zinc-400 group-hover:text-zinc-900 transition-colors" />
                      <span className="text-sm font-medium text-zinc-900 truncate">{doc.filename}</span>
                    </div>
                    <div className="col-span-1 text-xs font-mono text-zinc-500">{doc.type}</div>
                    <div className="col-span-1 text-xs font-mono text-zinc-500">{doc.size}</div>
                    <div className="col-span-2 text-xs text-zinc-600 truncate">{doc.author}</div>
                    <div className="col-span-2 text-xs font-mono text-zinc-500">{doc.lastModified}</div>
                    <div className="col-span-2 flex items-center justify-between">
                      <span className="text-xs font-mono text-zinc-500">{doc.hash}</span>
                      <Download className="w-4 h-4 text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity hover:text-zinc-900" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="drafter"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ type: 'spring', stiffness: 500, damping: 40 }}
            className="h-full flex flex-col bg-white"
          >
            {/* Drafter Header */}
            <header className="h-16 border-b border-zinc-200 flex items-center justify-between px-8 shrink-0 bg-white/80 backdrop-blur-md sticky top-0 z-10">
              <div className="flex items-center gap-6">
                <button 
                  onClick={handleCloseDocument}
                  className="flex items-center gap-2 text-xs font-mono text-zinc-500 hover:text-zinc-900 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>ВЕРНУТЬСЯ В РЕЕСТР</span>
                </button>
                <div className="h-4 w-px bg-zinc-200" />
                <span className="text-sm font-medium text-zinc-900">{mockDocumentDraft.title}</span>
              </div>

              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2 text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                  <CheckCircle className="w-3 h-3 text-zinc-400" />
                  <span>Алгоритмическое структурирование активно</span>
                </div>
                
                {/* Diff Toggle */}
                <button 
                  onClick={() => setIsDiffMode(!isDiffMode)}
                  className={`flex items-center gap-2 px-3 py-1.5 border transition-colors text-xs font-mono ${
                    isDiffMode 
                      ? 'border-zinc-400 text-zinc-900 bg-zinc-50' 
                      : 'border-zinc-200 text-zinc-500 hover:border-zinc-300 hover:text-zinc-900'
                  }`}
                >
                  <GitCommit className="w-3 h-3" />
                  <span>КОНТРОЛЬ ВЕРСИЙ</span>
                </button>
              </div>
            </header>

            {/* Drafter Body */}
            <div className="flex-1 overflow-y-auto p-8 lg:p-16">
              <div className="max-w-3xl mx-auto w-full">
                <div className="font-serif text-lg leading-relaxed text-zinc-900 whitespace-pre-wrap">
                  {isDiffMode ? (
                    mockDocumentDraft.diffContent.map((segment, idx) => {
                      if (segment.type === 'insertion') {
                        return <span key={idx} className="bg-emerald-50 text-emerald-900 px-1 rounded-sm">{segment.text}</span>;
                      }
                      if (segment.type === 'deletion') {
                        return <span key={idx} className="bg-rose-50 text-rose-900 line-through px-1 rounded-sm opacity-70">{segment.text}</span>;
                      }
                      return <span key={idx}>{segment.text}</span>;
                    })
                  ) : (
                    mockDocumentDraft.content
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
