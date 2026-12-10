"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Shield, Server, ArrowLeft, ChevronRight } from 'lucide-react';

interface AuditEvent {
  id: string;
  timestamp: string;
  subject: string;
  action: string;
  actionType: 'READ' | 'WRITE' | 'DELETE' | 'AUTH' | 'SYSTEM';
  object: string;
  ip: string;
}

// Generate more mock data to demonstrate pagination
const MOCK_AUDIT_LOGS: AuditEvent[] = Array.from({ length: 120 }, (_, i) => ({
  id: `evt-${(i + 1).toString().padStart(3, '0')}`,
  timestamp: `14.04.2026 15:${(60 - Math.floor(i / 2)).toString().padStart(2, '0')}:${(i % 60).toString().padStart(2, '0')}.000`,
  subject: i % 3 === 0 ? 'СИСТЕМА' : i % 2 === 0 ? 'В.В. Устюжин' : 'И.П. Пирожков',
  action: i % 5 === 0 ? 'AUTH_SUCCESS' : i % 4 === 0 ? 'RECORD_DELETED' : i % 3 === 0 ? 'DOCUMENT_DOWNLOAD' : 'CONTRACT_GENERATED',
  actionType: i % 5 === 0 ? 'AUTH' : i % 4 === 0 ? 'DELETE' : i % 3 === 0 ? 'READ' : 'WRITE',
  object: `OBJ-${Math.floor(Math.random() * 1000)}`,
  ip: i % 3 === 0 ? '127.0.0.1' : '85.26.144.12'
}));

const getActionColor = (type: AuditEvent['actionType']) => {
  switch (type) {
    case 'DELETE': return 'text-rose-600';
    case 'AUTH': return 'text-emerald-600';
    case 'WRITE': return 'text-zinc-900 font-medium';
    case 'SYSTEM': return 'text-blue-600';
    case 'READ':
    default: return 'text-zinc-500';
  }
};

function Skeleton() {
  return (
    <div className="w-full flex flex-col gap-4 animate-pulse p-8">
      <div className="w-48 h-4 bg-zinc-100 mb-8" />
      {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
        <div key={i} className="w-full h-6 bg-zinc-50" />
      ))}
    </div>
  );
}

export default function AuditLog() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 50;

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 800);
    return () => clearTimeout(timer);
  }, []);

  if (!isLoaded) return <Skeleton />;

  const totalPages = Math.ceil(MOCK_AUDIT_LOGS.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedLogs = MOCK_AUDIT_LOGS.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="w-full bg-white flex flex-col h-full">
      <header className="px-8 py-6 border-b border-zinc-200 flex items-center justify-between shrink-0">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-medium tracking-tight text-zinc-900 flex items-center gap-2">
            <Shield className="w-4 h-4" />
            Журнал аудита и телеметрии
          </h2>
          <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
            Неизменяемый реестр событий безопасности
          </span>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-mono text-zinc-400 uppercase tracking-widest">
          <Server className="w-3.5 h-3.5" />
          Криптографический шлюз активен
        </div>
      </header>

      <div className="flex-1 overflow-x-auto flex flex-col">
        <table className="w-full text-left border-collapse whitespace-nowrap">
          <thead>
            <tr className="border-b border-zinc-200">
              <th className="px-8 py-4 text-[10px] font-mono text-zinc-400 uppercase tracking-widest font-normal">Таймстемп</th>
              <th className="px-8 py-4 text-[10px] font-mono text-zinc-400 uppercase tracking-widest font-normal">Субъект</th>
              <th className="px-8 py-4 text-[10px] font-mono text-zinc-400 uppercase tracking-widest font-normal">Событие</th>
              <th className="px-8 py-4 text-[10px] font-mono text-zinc-400 uppercase tracking-widest font-normal">Объект</th>
              <th className="px-8 py-4 text-[10px] font-mono text-zinc-400 uppercase tracking-widest font-normal">IP-адрес</th>
            </tr>
          </thead>
          <tbody>
            {paginatedLogs.map((log, index) => (
              <motion.tr 
                key={log.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: index * 0.01 }}
                className="border-b border-zinc-100 hover:bg-zinc-50 transition-colors"
              >
                <td className="px-8 py-3 text-xs font-mono text-zinc-500">{log.timestamp}</td>
                <td className="px-8 py-3 text-sm text-zinc-900">{log.subject}</td>
                <td className={`px-8 py-3 text-xs font-mono tracking-wide ${getActionColor(log.actionType)}`}>
                  {log.action}
                </td>
                <td className="px-8 py-3 text-xs font-mono text-zinc-500">{log.object}</td>
                <td className="px-8 py-3 text-xs font-mono text-zinc-400">{log.ip}</td>
              </motion.tr>
            ))}
          </tbody>
        </table>
        
        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between p-8 border-t border-zinc-200 mt-auto">
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
              Отображено {startIndex + 1}-{Math.min(startIndex + itemsPerPage, MOCK_AUDIT_LOGS.length)} из {MOCK_AUDIT_LOGS.length}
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
    </div>
  );
}
