"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, ChevronDown, ChevronUp } from 'lucide-react';

// --- Types ---
interface Permissions {
  finance: boolean;
  deleteDocs: boolean;
  intake: boolean;
}

interface Employee {
  id: string;
  name: string;
  position: string;
  role: string;
  lastActive: string;
  status: 'АКТИВЕН' | 'ПРИОСТАНОВЛЕН';
  permissions: Permissions;
}

// --- Mock Data ---
const MOCK_TEAM: Employee[] = [
  {
    id: 'emp-1',
    name: 'И.П. Пирожков',
    position: 'Управляющий партнер',
    role: 'Администратор',
    lastActive: 'Только что',
    status: 'АКТИВЕН',
    permissions: { finance: true, deleteDocs: true, intake: true },
  },
  {
    id: 'emp-2',
    name: 'В.В. Устюжин',
    position: 'Коммерческий директор',
    role: 'Руководитель практики',
    lastActive: '5 минут назад',
    status: 'АКТИВЕН',
    permissions: { finance: true, deleteDocs: false, intake: true },
  },
  {
    id: 'emp-3',
    name: 'А.А. Иванова',
    position: 'Старший юрист',
    role: 'Специалист',
    lastActive: '2 часа назад',
    status: 'АКТИВЕН',
    permissions: { finance: false, deleteDocs: false, intake: false },
  },
  {
    id: 'emp-4',
    name: 'С.С. Петров',
    position: 'Помощник юриста',
    role: 'Ассистент',
    lastActive: '3 дня назад',
    status: 'ПРИОСТАНОВЛЕН',
    permissions: { finance: false, deleteDocs: false, intake: false },
  },
];

// --- Components ---

function Skeleton() {
  return (
    <div className="min-h-full bg-white p-8 lg:p-12 flex flex-col gap-8 w-full animate-pulse max-w-7xl mx-auto">
      <div className="w-64 h-8 bg-zinc-100 rounded-none mb-8" />
      <div className="flex flex-col gap-4">
        <div className="h-12 bg-zinc-50 border-b border-zinc-200" />
        <div className="h-16 bg-white border-b border-zinc-100" />
        <div className="h-16 bg-white border-b border-zinc-100" />
        <div className="h-16 bg-white border-b border-zinc-100" />
      </div>
    </div>
  );
}

export default function TeamManagement() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [team, setTeam] = useState<Employee[]>(MOCK_TEAM);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 400);
    return () => clearTimeout(timer);
  }, []);

  const togglePermission = (empId: string, permKey: keyof Permissions) => {
    setTeam(currentTeam => 
      currentTeam.map(emp => {
        if (emp.id === empId) {
          return {
            ...emp,
            permissions: {
              ...emp.permissions,
              [permKey]: !emp.permissions[permKey]
            }
          };
        }
        return emp;
      })
    );
  };

  if (!isLoaded) return <Skeleton />;

  return (
    <div className="min-h-full bg-white text-zinc-900 flex flex-col">
      <header className="px-8 lg:px-12 pt-8 lg:pt-12 pb-8 flex flex-col gap-2 max-w-7xl mx-auto w-full border-b border-zinc-200">
        <div className="flex items-center gap-3">
          <Shield className="w-5 h-5 text-zinc-900" />
          <h1 className="text-xl font-medium tracking-tight text-zinc-900 uppercase">Команда и роли</h1>
        </div>
        <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest ml-8">
          Реестр сотрудников и матрица доступов
        </span>
      </header>

      <main className="flex-1 p-8 lg:p-12 max-w-7xl mx-auto w-full">
        <div className="flex flex-col w-full">
          {/* Table Header */}
          <div className="grid grid-cols-12 gap-4 pb-4 border-b border-zinc-200 text-[10px] font-mono text-zinc-400 uppercase tracking-widest px-4">
            <div className="col-span-3">Сотрудник (ФИО)</div>
            <div className="col-span-3">Должность</div>
            <div className="col-span-2">Роль в системе</div>
            <div className="col-span-2">Последняя активность</div>
            <div className="col-span-2 text-right">Статус</div>
          </div>

          {/* Table Body */}
          <div className="flex flex-col">
            {team.map((employee) => (
              <div key={employee.id} className="flex flex-col border-b border-zinc-100 last:border-none">
                
                {/* Row */}
                <div 
                  onClick={() => setExpandedId(expandedId === employee.id ? null : employee.id)}
                  className={`grid grid-cols-12 gap-4 py-4 px-4 items-center cursor-pointer transition-colors ${expandedId === employee.id ? 'bg-zinc-50' : 'hover:bg-zinc-50/50'}`}
                >
                  <div className="col-span-3 font-medium text-sm text-zinc-900 flex items-center gap-2">
                    {expandedId === employee.id ? <ChevronUp className="w-3.5 h-3.5 text-zinc-400" /> : <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />}
                    {employee.name}
                  </div>
                  <div className="col-span-3 text-sm text-zinc-600">{employee.position}</div>
                  <div className="col-span-2 text-xs font-mono text-zinc-500">{employee.role}</div>
                  <div className="col-span-2 text-xs text-zinc-400">{employee.lastActive}</div>
                  <div className={`col-span-2 text-right text-[10px] font-mono uppercase tracking-widest ${employee.status === 'АКТИВЕН' ? 'text-zinc-900' : 'text-zinc-400'}`}>
                    {employee.status}
                  </div>
                </div>

                {/* Expanded Access Matrix */}
                <AnimatePresence>
                  {expandedId === employee.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden bg-zinc-50 border-t border-zinc-200"
                    >
                      <div className="p-6 pl-10 flex flex-col gap-6">
                        <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">Матрица доступов</span>
                        
                        <div className="flex flex-col gap-4">
                          <button 
                            onClick={() => togglePermission(employee.id, 'finance')}
                            className="flex items-center gap-3 w-max text-left group"
                          >
                            <span className={`font-mono text-sm transition-colors ${employee.permissions.finance ? 'text-zinc-900' : 'text-zinc-400 group-hover:text-zinc-600'}`}>
                              [{employee.permissions.finance ? 'x' : ' '}]
                            </span>
                            <span className={`text-sm transition-colors ${employee.permissions.finance ? 'text-zinc-900' : 'text-zinc-500 group-hover:text-zinc-700'}`}>
                              Видит финансовый реестр
                            </span>
                          </button>

                          <button 
                            onClick={() => togglePermission(employee.id, 'deleteDocs')}
                            className="flex items-center gap-3 w-max text-left group"
                          >
                            <span className={`font-mono text-sm transition-colors ${employee.permissions.deleteDocs ? 'text-zinc-900' : 'text-zinc-400 group-hover:text-zinc-600'}`}>
                              [{employee.permissions.deleteDocs ? 'x' : ' '}]
                            </span>
                            <span className={`text-sm transition-colors ${employee.permissions.deleteDocs ? 'text-zinc-900' : 'text-zinc-500 group-hover:text-zinc-700'}`}>
                              Может удалять документы (Vault)
                            </span>
                          </button>

                          <button 
                            onClick={() => togglePermission(employee.id, 'intake')}
                            className="flex items-center gap-3 w-max text-left group"
                          >
                            <span className={`font-mono text-sm transition-colors ${employee.permissions.intake ? 'text-zinc-900' : 'text-zinc-400 group-hover:text-zinc-600'}`}>
                              [{employee.permissions.intake ? 'x' : ' '}]
                            </span>
                            <span className={`text-sm transition-colors ${employee.permissions.intake ? 'text-zinc-900' : 'text-zinc-500 group-hover:text-zinc-700'}`}>
                              Доступ к модулю Коммерция (Лиды/Воронка)
                            </span>
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
