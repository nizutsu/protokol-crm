"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';

// --- Types ---
interface AnalyticsData {
  winRate: number;
  lossRate: number;
  revenue: number[];
  funnel: {
    stage: string;
    count: number;
    conversion: string;
  }[];
}

// --- Mock Data ---
const mockData: AnalyticsData = {
  winRate: 84,
  lossRate: 16,
  revenue: [12.5, 14.2, 13.8, 16.5, 18.0, 17.2, 21.5, 24.0, 22.8, 26.5, 31.0, 38.5], // in millions
  funnel: [
    { stage: 'Карантин (Входящие)', count: 1240, conversion: '100%' },
    { stage: 'Первичный анализ', count: 850, conversion: '68.5%' },
    { stage: 'Оценка перспектив', count: 420, conversion: '49.4%' },
    { stage: 'Коммерческое предложение', count: 280, conversion: '66.6%' },
    { stage: 'Договор подписан', count: 115, conversion: '41.0%' },
  ]
};

const months = ['ЯНВ', 'ФЕВ', 'МАР', 'АПР', 'МАЙ', 'ИЮН', 'ИЮЛ', 'АВГ', 'СЕН', 'ОКТ', 'НОЯ', 'ДЕК'];

// --- Components ---
function Skeleton() {
  return (
    <div className="min-h-full bg-white p-8 lg:p-12 flex flex-col gap-12 w-full animate-pulse max-w-7xl mx-auto">
      <div className="flex gap-4 border-b border-zinc-200 pb-4">
        <div className="w-32 h-8 bg-zinc-100 rounded-none" />
        <div className="w-32 h-8 bg-zinc-100 rounded-none" />
        <div className="w-48 h-8 bg-zinc-100 rounded-none" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="h-48 bg-zinc-50 border border-zinc-100" />
        <div className="h-48 bg-zinc-50 border border-zinc-100" />
        <div className="h-64 bg-zinc-50 border border-zinc-100 lg:col-span-2" />
      </div>
    </div>
  );
}

export default function AnalyticsEngine() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [data, setData] = useState<AnalyticsData | null>(null);

  useEffect(() => {
    // Simulate data aggregation
    const timer = setTimeout(() => {
      setData(mockData);
      setIsLoaded(true);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  if (!isLoaded || !data) return <Skeleton />;

  // SVG Line Chart Calculations
  const maxRevenue = Math.max(...data.revenue) * 1.1; // 10% headroom
  const chartHeight = 200;
  const chartWidth = 1000;
  
  const points = data.revenue.map((val, i) => {
    const x = (i / (data.revenue.length - 1)) * chartWidth;
    const y = chartHeight - (val / maxRevenue) * chartHeight;
    return `${x},${y}`;
  }).join(' L ');

  const pathD = `M ${points}`;

  return (
    <div className="min-h-full bg-white text-zinc-900 flex flex-col p-8 lg:p-12 max-w-7xl mx-auto w-full">
      
      {/* Header & Filters */}
      <header className="flex flex-col gap-8 mb-12">
        <div className="flex flex-col">
          <h1 className="text-2xl font-medium tracking-tight text-zinc-900">Глубокая аналитика</h1>
          <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mt-1">
            Сводка и агрегация данных
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <select className="bg-transparent border-b border-zinc-300 text-sm font-mono text-zinc-900 py-1.5 pr-8 focus:outline-none focus:border-zinc-900 appearance-none cursor-pointer rounded-none">
            <option>2026 ГОД</option>
            <option>2025 ГОД</option>
            <option>2024 ГОД</option>
          </select>
          
          <select className="bg-transparent border-b border-zinc-300 text-sm font-mono text-zinc-900 py-1.5 pr-8 focus:outline-none focus:border-zinc-900 appearance-none cursor-pointer rounded-none">
            <option>ВСЕ КВАРТАЛЫ</option>
            <option>I КВАРТАЛ</option>
            <option>II КВАРТАЛ</option>
            <option>III КВАРТАЛ</option>
            <option>IV КВАРТАЛ</option>
          </select>

          <select className="bg-transparent border-b border-zinc-300 text-sm font-mono text-zinc-900 py-1.5 pr-8 focus:outline-none focus:border-zinc-900 appearance-none cursor-pointer rounded-none">
            <option>ВСЕ ЮРИСТЫ (СВОДКА)</option>
            <option>УСТЮЖИН В.В.</option>
            <option>ПИРОЖКОВ И.П.</option>
            <option>СМИРНОВА А.А.</option>
          </select>
        </div>
      </header>

      {/* Strategy Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
        
        {/* Win/Loss Ratio */}
        <section className="flex flex-col gap-6">
          <h2 className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest border-b border-zinc-200 pb-2">
            Судебная статистика
          </h2>
          <div className="flex flex-col gap-4 mt-4">
            <div className="flex items-end justify-between font-mono">
              <div className="flex flex-col">
                <span className="text-3xl tracking-tighter text-zinc-900">{data.winRate}%</span>
                <span className="text-[10px] text-zinc-500 uppercase tracking-widest">Выиграно</span>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-3xl tracking-tighter text-zinc-400">{data.lossRate}%</span>
                <span className="text-[10px] text-zinc-400 uppercase tracking-widest">Проиграно</span>
              </div>
            </div>
            
            {/* 1px Indicator Line */}
            <div className="w-full h-px flex">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${data.winRate}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="h-full bg-zinc-900" 
              />
              <motion.div 
                initial={{ width: '100%' }}
                animate={{ width: `${data.lossRate}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="h-full bg-zinc-200" 
              />
            </div>
            <div className="text-xs text-zinc-500 mt-2">
              Агрегация данных по 412 завершенным судебным делам за выбранный период.
            </div>
          </div>
        </section>

        {/* Lead Conversion Funnel */}
        <section className="flex flex-col gap-6">
          <h2 className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest border-b border-zinc-200 pb-2">
            Конверсия Воронки
          </h2>
          <div className="flex flex-col mt-2">
            {data.funnel.map((step, index) => (
              <div key={step.stage} className="flex items-center justify-between py-3 border-b border-zinc-100 last:border-0 group">
                <div className="flex items-center gap-4">
                  <span className="text-[10px] font-mono text-zinc-400 w-4">{index + 1}.</span>
                  <span className="text-sm text-zinc-900">{step.stage}</span>
                </div>
                <div className="flex items-center gap-6 font-mono">
                  <span className="text-sm text-zinc-900">{step.count}</span>
                  <span className="text-[10px] text-zinc-400 w-12 text-right">{step.conversion}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Financial Yield */}
        <section className="flex flex-col gap-6 lg:col-span-2 mt-8">
          <div className="flex items-end justify-between border-b border-zinc-200 pb-2">
            <h2 className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
              Финансовая доходность (МЛН РУБ)
            </h2>
            <span className="text-[10px] font-mono text-zinc-900 uppercase tracking-widest">
              Итого: 256.5M ₽
            </span>
          </div>
          
          <div className="w-full mt-8 flex flex-col gap-4">
            {/* Brutalist SVG Chart */}
            <div className="w-full relative h-[200px]">
              <svg 
                viewBox={`0 0 ${chartWidth} ${chartHeight}`} 
                preserveAspectRatio="none" 
                className="w-full h-full overflow-visible"
              >
                <motion.path
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.5, ease: "easeInOut" }}
                  d={pathD}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="text-zinc-900"
                  vectorEffect="non-scaling-stroke"
                />
                {/* Data Points */}
                {data.revenue.map((val, i) => {
                  const x = (i / (data.revenue.length - 1)) * chartWidth;
                  const y = chartHeight - (val / maxRevenue) * chartHeight;
                  return (
                    <motion.circle
                      key={i}
                      initial={{ opacity: 0, r: 0 }}
                      animate={{ opacity: 1, r: 3 }}
                      transition={{ delay: 1 + (i * 0.05) }}
                      cx={x}
                      cy={y}
                      className="fill-zinc-900"
                    />
                  );
                })}
              </svg>
            </div>
            
            {/* X-Axis Labels */}
            <div className="flex justify-between items-center w-full mt-2">
              {months.map((month, i) => (
                <span key={month} className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">
                  {month}
                </span>
              ))}
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
