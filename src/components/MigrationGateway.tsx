"use client";

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Upload, FileText, CheckCircle2, AlertCircle, Database } from 'lucide-react';

// --- Types ---
type Step = 'UPLOAD' | 'MAPPING' | 'ASSIMILATION' | 'COMPLETE';

interface CsvColumn {
  originalName: string;
  mappedTo: string;
}

// --- Mock Data ---
const MOCK_CSV_COLUMNS = [
  'ФИО_Клиента',
  'Телефон',
  'ИНН',
  'Тип_Дела',
  'Сумма_Иска',
  'Дата_Обращения',
  'Комментарий_Менеджера'
];

const SCHEMA_OPTIONS = [
  { value: 'ignore', label: 'Игнорировать' },
  { value: 'Client.name', label: 'Client.name' },
  { value: 'Client.phone', label: 'Client.phone' },
  { value: 'Client.inn', label: 'Client.inn' },
  { value: 'Case.type', label: 'Case.type' },
  { value: 'Case.amount', label: 'Case.amount' },
  { value: 'Case.date', label: 'Case.date' },
  { value: 'Note.content', label: 'Note.content' },
];

export default function MigrationGateway() {
  const [step, setStep] = useState<Step>('UPLOAD');
  const [file, setFile] = useState<File | null>(null);
  const [columns, setColumns] = useState<CsvColumn[]>([]);
  const [progress, setProgress] = useState(0);
  const [isAssimilating, setIsAssimilating] = useState(false);
  const [result, setResult] = useState<{ success: boolean; rowsInserted?: number; error?: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Handlers ---
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && selectedFile.name.endsWith('.csv')) {
      setFile(selectedFile);
      // Симуляция парсинга CSV
      setTimeout(() => {
        setColumns(MOCK_CSV_COLUMNS.map(col => ({ originalName: col, mappedTo: 'ignore' })));
        setStep('MAPPING');
      }, 600);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile && droppedFile.name.endsWith('.csv')) {
      setFile(droppedFile);
      // Симуляция парсинга CSV
      setTimeout(() => {
        setColumns(MOCK_CSV_COLUMNS.map(col => ({ originalName: col, mappedTo: 'ignore' })));
        setStep('MAPPING');
      }, 600);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleMappingChange = (index: number, value: string) => {
    const newColumns = [...columns];
    newColumns[index].mappedTo = value;
    setColumns(newColumns);
  };

  const startAssimilation = async () => {
    setStep('ASSIMILATION');
    setIsAssimilating(true);
    setProgress(0);

    // Анимация прогресс-бара
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + Math.random() * 15;
      });
    }, 400);

    try {
      const mappingRecord = columns.reduce((acc, col) => {
        acc[col.originalName] = col.mappedTo;
        return acc;
      }, {} as Record<string, string>);

      const response = await fetch('/api/migration/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: file?.name || 'legacy_data.csv',
          mapping: mappingRecord,
          rowCount: 14250 // Симуляция количества строк
        })
      });

      const data = await response.json();
      
      clearInterval(progressInterval);
      setProgress(100);
      
      setTimeout(() => {
        setResult(data);
        setStep('COMPLETE');
        setIsAssimilating(false);
      }, 500);

    } catch (error) {
      clearInterval(progressInterval);
      setResult({ success: false, error: 'Сетевая ошибка при обращении к шлюзу миграции' });
      setStep('COMPLETE');
      setIsAssimilating(false);
    }
  };

  const resetGateway = () => {
    setStep('UPLOAD');
    setFile(null);
    setColumns([]);
    setProgress(0);
    setResult(null);
  };

  return (
    <div className="bg-white text-zinc-900 min-h-full p-8 font-sans max-w-4xl mx-auto">
      <header className="mb-12 border-b border-zinc-200 pb-6">
        <div className="flex items-center gap-3 mb-2">
          <Database className="w-5 h-5 text-zinc-900" />
          <h1 className="text-2xl font-medium tracking-tight uppercase">Шлюз миграции</h1>
        </div>
        <p className="text-xs font-mono text-zinc-500 uppercase tracking-widest">
          Пакетная вставка легаси-данных (CSV)
        </p>
      </header>

      <AnimatePresence mode="wait">
        {/* STEP 1: UPLOAD */}
        {step === 'UPLOAD' && (
          <motion.div
            key="upload"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex flex-col gap-6"
          >
            <div 
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-zinc-300 hover:border-zinc-900 transition-colors p-16 flex flex-col items-center justify-center cursor-pointer bg-zinc-50/50"
            >
              <input 
                type="file" 
                accept=".csv" 
                className="hidden" 
                ref={fileInputRef}
                onChange={handleFileSelect}
              />
              <Upload className="w-8 h-8 text-zinc-400 mb-4" />
              <span className="text-sm font-medium tracking-tight text-zinc-900">
                Загрузить CSV-файл
              </span>
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mt-2">
                Перетащите файл сюда или нажмите для выбора
              </span>
            </div>
          </motion.div>
        )}

        {/* STEP 2: MAPPING */}
        {step === 'MAPPING' && (
          <motion.div
            key="mapping"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex flex-col gap-8"
          >
            <div className="flex items-center justify-between bg-zinc-50 p-4 border border-zinc-200">
              <div className="flex items-center gap-3">
                <FileText className="w-4 h-4 text-zinc-500" />
                <span className="text-sm font-mono text-zinc-900">{file?.name}</span>
              </div>
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                Парсинг CSV завершен
              </span>
            </div>

            <div>
              <h2 className="text-sm font-medium tracking-tight uppercase mb-4">Маппинг полей</h2>
              <div className="w-full">
                <div className="grid grid-cols-2 gap-4 border-b border-zinc-900 pb-2 mb-4">
                  <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Столбцы из файла</span>
                  <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Схема Protokol OS</span>
                </div>
                
                <div className="flex flex-col gap-2">
                  {columns.map((col, idx) => (
                    <div key={idx} className="grid grid-cols-2 gap-4 items-center py-2 border-b border-zinc-100 last:border-0">
                      <span className="text-sm font-mono text-zinc-900">{col.originalName}</span>
                      <select 
                        value={col.mappedTo}
                        onChange={(e) => handleMappingChange(idx, e.target.value)}
                        className="bg-transparent border-b border-zinc-300 text-sm font-mono text-zinc-900 py-1 focus:outline-none focus:border-zinc-900 appearance-none cursor-pointer rounded-none"
                      >
                        {SCHEMA_OPTIONS.map(opt => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end mt-4">
              <button 
                onClick={startAssimilation}
                className="bg-zinc-900 text-white px-8 py-3 text-xs font-mono uppercase tracking-widest hover:bg-zinc-800 transition-colors"
              >
                Запустить ассимиляцию
              </button>
            </div>
          </motion.div>
        )}

        {/* STEP 3: ASSIMILATION (PROGRESS) */}
        {step === 'ASSIMILATION' && (
          <motion.div
            key="assimilation"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex flex-col gap-12 py-12"
          >
            <div className="flex flex-col items-center justify-center gap-4">
              <span className="text-sm font-mono uppercase tracking-widest text-zinc-900 animate-pulse">
                Ассимиляция данных...
              </span>
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                Выполняется пакетная вставка
              </span>
            </div>

            <div className="w-full h-px bg-zinc-200 relative">
              <motion.div 
                className="absolute top-0 left-0 h-full bg-zinc-900"
                style={{ width: `${progress}%` }}
                transition={{ ease: "linear", duration: 0.2 }}
              />
            </div>
            <div className="flex justify-between text-[10px] font-mono text-zinc-500">
              <span>0%</span>
              <span>{Math.round(progress)}%</span>
            </div>
          </motion.div>
        )}

        {/* STEP 4: COMPLETE */}
        {step === 'COMPLETE' && result && (
          <motion.div
            key="complete"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col gap-8 py-8"
          >
            {result.success ? (
              <div className="flex flex-col items-center justify-center gap-6 text-center">
                <CheckCircle2 className="w-12 h-12 text-zinc-900" />
                <div className="flex flex-col gap-2">
                  <h2 className="text-xl font-medium tracking-tight uppercase text-zinc-900">Ассимиляция завершена</h2>
                  <p className="text-sm font-mono text-zinc-500">
                    Успешно импортировано строк: {result.rowsInserted?.toLocaleString('ru-RU')}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center gap-6 text-center">
                <AlertCircle className="w-12 h-12 text-rose-600" />
                <div className="flex flex-col gap-2">
                  <h2 className="text-xl font-medium tracking-tight uppercase text-zinc-900">Ошибка ассимиляции</h2>
                  <p className="text-sm font-mono text-rose-600">
                    {result.error}
                  </p>
                </div>
              </div>
            )}

            <div className="flex justify-center mt-8">
              <button 
                onClick={resetGateway}
                className="border border-zinc-900 text-zinc-900 px-8 py-3 text-xs font-mono uppercase tracking-widest hover:bg-zinc-50 transition-colors"
              >
                Новая миграция
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
