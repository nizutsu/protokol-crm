"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Eye, EyeOff, ChevronDown, ChevronUp } from 'lucide-react';
import TeamManagement from './TeamManagement';
import AutomationEngine from './AutomationEngine';
import MigrationGateway from './MigrationGateway';
import { useProtokolStore } from '../lib/store';

type SettingsTab = 'profile' | 'rbac' | 'integrations' | 'company' | 'protocols' | 'migration';
type IntegrationStatus = 'СИНХРОНИЗИРОВАНО' | 'ОШИБКА' | 'ОТКЛЮЧЕНО';

interface Integration {
  id: string;
  name: string;
  status: IntegrationStatus;
  apiKeyLabel: string;
  apiKey: string;
  webhookUrl?: string;
}

const MOCK_INTEGRATIONS: Integration[] = [
  { 
    id: 'int-1', 
    name: 'Mango Office (IP-Телефония)', 
    status: 'СИНХРОНИЗИРОВАНО',
    apiKeyLabel: 'VIF ID / Секретный ключ',
    apiKey: 'vif_8a7b6c5d4e3f2g1h_mock',
    webhookUrl: 'https://api.zvp.ru/webhooks/mango'
  },
  { 
    id: 'int-2', 
    name: 'Telegram Bot API (Уведомления и Клиентский бот)', 
    status: 'СИНХРОНИЗИРОВАНО',
    apiKeyLabel: 'Токен авторизации (Bot Token)',
    apiKey: '7123456789:AAH_xyz_MockToken_12345',
    webhookUrl: 'https://api.zvp.ru/webhooks/telegram'
  },
  { 
    id: 'int-3', 
    name: 'Т-Банк (Бизнес API - Выписки и Счета)', 
    status: 'ОШИБКА',
    apiKeyLabel: 'Токен авторизации (Бизнес API)',
    apiKey: 't.API.v1.mock_token_999888777_error_state',
    webhookUrl: 'https://api.zvp.ru/webhooks/tbank'
  },
  { 
    id: 'int-4', 
    name: 'Почта России (API Трекинг)', 
    status: 'ОТКЛЮЧЕНО',
    apiKeyLabel: 'Токен доступа (Tracking API)',
    apiKey: 'Pochta_Tracking_Key_555_mock'
  },
];

function Skeleton() {
  return (
    <div className="min-h-full bg-white flex flex-col lg:flex-row animate-pulse">
      <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-zinc-200 p-8 lg:p-12 flex flex-col gap-8">
        <div className="w-32 h-6 bg-zinc-100 mb-4" />
        <div className="flex flex-col gap-4">
          <div className="w-24 h-4 bg-zinc-100" />
          <div className="w-32 h-4 bg-zinc-100" />
          <div className="w-20 h-4 bg-zinc-100" />
          <div className="w-28 h-4 bg-zinc-100" />
        </div>
      </aside>
      <main className="flex-1 p-8 lg:p-12">
        <div className="w-48 h-6 bg-zinc-100 mb-8" />
        <div className="w-full h-16 bg-zinc-50 mb-4" />
        <div className="w-full h-16 bg-zinc-50 mb-4" />
        <div className="w-full h-16 bg-zinc-50" />
      </main>
    </div>
  );
}

export default function SettingsHub() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  const { isAudioEnabled, toggleAudio } = useProtokolStore();

  // Profile State
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Integrations State
  const [expandedIntegrationId, setExpandedIntegrationId] = useState<string | null>(null);
  const [visibleKeys, setVisibleKeys] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 400);
    return () => clearTimeout(timer);
  }, []);

  const toggleKeyVisibility = (id: string) => {
    setVisibleKeys(prev => ({ ...prev, [id]: !prev[id] }));
  };

  if (!isLoaded) return <Skeleton />;

  return (
    <div className="min-h-full bg-white text-zinc-900 flex flex-col lg:flex-row">
      {/* Left Sidebar Navigation */}
      <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-zinc-200 p-8 lg:p-12 flex flex-col gap-8">
        <div className="flex flex-col gap-1">
          <h1 className="text-xl font-medium tracking-tight text-zinc-900">Системные настройки</h1>
          <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
            Конфигурация ядра
          </span>
        </div>

        <nav className="flex flex-col gap-4">
          <button
            onClick={() => setActiveTab('profile')}
            className={`text-left text-sm transition-colors ${
              activeTab === 'profile' ? 'text-zinc-900 font-medium' : 'text-zinc-500 hover:text-zinc-900'
            }`}
          >
            Профиль
          </button>
          <button
            onClick={() => setActiveTab('rbac')}
            className={`text-left text-sm transition-colors ${
              activeTab === 'rbac' ? 'text-zinc-900 font-medium' : 'text-zinc-500 hover:text-zinc-900'
            }`}
          >
            Команда и доступы (RBAC)
          </button>
          <button
            onClick={() => setActiveTab('integrations')}
            className={`text-left text-sm transition-colors ${
              activeTab === 'integrations' ? 'text-zinc-900 font-medium' : 'text-zinc-500 hover:text-zinc-900'
            }`}
          >
            Интеграции
          </button>
          <button
            onClick={() => setActiveTab('protocols')}
            className={`text-left text-sm transition-colors ${
              activeTab === 'protocols' ? 'text-zinc-900 font-medium' : 'text-zinc-500 hover:text-zinc-900'
            }`}
          >
            Системные протоколы
          </button>
          <button
            onClick={() => setActiveTab('company')}
            className={`text-left text-sm transition-colors ${
              activeTab === 'company' ? 'text-zinc-900 font-medium' : 'text-zinc-500 hover:text-zinc-900'
            }`}
          >
            Реквизиты компании
          </button>
          <button
            onClick={() => setActiveTab('migration')}
            className={`text-left text-sm transition-colors ${
              activeTab === 'migration' ? 'text-zinc-900 font-medium' : 'text-zinc-500 hover:text-zinc-900'
            }`}
          >
            Шлюз миграции
          </button>
        </nav>
      </aside>

      {/* Right Content Area */}
      <main className="flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          {activeTab === 'profile' && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="p-8 lg:p-12 max-w-5xl flex flex-col gap-8"
            >
              <div className="flex flex-col gap-2 border-b border-zinc-200 pb-4">
                <h2 className="text-lg font-medium text-zinc-900">Персональные настройки</h2>
                <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                  Конфигурация учетной записи и системных предпочтений
                </span>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24">
                {/* Left Column: Personal Data */}
                <div className="flex flex-col gap-8">
                  <div className="flex flex-col gap-6">
                    <h3 className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest mb-2">Личные данные</h3>
                    
                    <div className="flex flex-col gap-1 w-full">
                      <label className="text-[10px] uppercase tracking-wider text-zinc-500 font-mono">Фамилия</label>
                      <input 
                        type="text"
                        defaultValue="Смирнов"
                        className="bg-transparent border-b border-zinc-300 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 transition-colors"
                      />
                    </div>
                    
                    <div className="flex flex-col gap-1 w-full">
                      <label className="text-[10px] uppercase tracking-wider text-zinc-500 font-mono">Имя</label>
                      <input 
                        type="text"
                        defaultValue="Алексей"
                        className="bg-transparent border-b border-zinc-300 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 transition-colors"
                      />
                    </div>

                    <div className="flex flex-col gap-1 w-full">
                      <label className="text-[10px] uppercase tracking-wider text-zinc-500 font-mono">Телефон</label>
                      <input 
                        type="text"
                        defaultValue="+7 (999) 123-45-67"
                        className="bg-transparent border-b border-zinc-300 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 transition-colors font-mono"
                      />
                    </div>

                    <div className="flex flex-col gap-1 w-full">
                      <label className="text-[10px] uppercase tracking-wider text-zinc-500 font-mono">Email</label>
                      <input 
                        type="email"
                        defaultValue="admin@zvp.ru"
                        className="bg-transparent border-b border-zinc-300 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 transition-colors font-mono"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-4 pt-4 border-t border-zinc-100">
                    {!isChangingPassword ? (
                      <button 
                        onClick={() => setIsChangingPassword(true)}
                        className="self-start text-[10px] font-mono uppercase tracking-widest text-zinc-900 border border-zinc-200 px-6 py-3 hover:bg-zinc-50 transition-colors"
                      >
                        Изменить пароль
                      </button>
                    ) : (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="flex flex-col gap-4"
                      >
                        <div className="flex flex-col gap-1 w-full">
                          <label className="text-[10px] uppercase tracking-wider text-zinc-500 font-mono">Старый пароль</label>
                          <input 
                            type="password"
                            className="bg-transparent border-b border-zinc-300 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 transition-colors font-mono"
                          />
                        </div>
                        <div className="flex flex-col gap-1 w-full">
                          <label className="text-[10px] uppercase tracking-wider text-zinc-500 font-mono">Новый пароль</label>
                          <input 
                            type="password"
                            className="bg-transparent border-b border-zinc-300 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 transition-colors font-mono"
                          />
                        </div>
                        <div className="flex gap-4 mt-2">
                          <button 
                            onClick={() => setIsChangingPassword(false)}
                            className="flex-1 bg-zinc-900 text-white text-[10px] font-mono uppercase tracking-widest py-3 hover:bg-zinc-800 transition-colors"
                          >
                            Подтвердить
                          </button>
                          <button 
                            onClick={() => setIsChangingPassword(false)}
                            className="px-6 text-[10px] font-mono uppercase tracking-widest text-zinc-500 hover:text-zinc-900 transition-colors"
                          >
                            Отмена
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </div>
                </div>

                {/* Right Column: System Preferences */}
                <div className="flex flex-col gap-10">
                  <div className="flex flex-col gap-6">
                    <h3 className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest mb-2">Системные предпочтения</h3>
                    
                    <div className="flex flex-col gap-2">
                      <span className="text-sm font-medium text-zinc-900">Акустический отклик системы</span>
                      <span className="text-xs text-zinc-500 mb-2">Синтез звука для тактильной обратной связи при взаимодействии с интерфейсом.</span>
                      <button 
                        onClick={toggleAudio} 
                        className="self-start flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest"
                      >
                        <span className={isAudioEnabled ? 'text-zinc-900 font-bold' : 'text-zinc-400'}>АКТИВЕН</span>
                        <span className="text-zinc-300">/</span>
                        <span className={!isAudioEnabled ? 'text-zinc-900 font-bold' : 'text-zinc-400'}>ОТКЛЮЧЕН</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-6 pt-6 border-t border-zinc-100">
                    <div className="flex flex-col gap-2">
                      <span className="text-sm font-medium text-zinc-900">Уведомления (SSE)</span>
                      <span className="text-xs text-zinc-500 mb-4">Настройка push-уведомлений в реальном времени через Server-Sent Events.</span>
                      
                      <div className="flex flex-col gap-4">
                        <label className="flex items-center gap-3 cursor-pointer group">
                          <input type="checkbox" defaultChecked className="w-4 h-4 border-zinc-300 text-zinc-900 focus:ring-0 rounded-none bg-transparent cursor-pointer" />
                          <span className="text-sm text-zinc-700 group-hover:text-zinc-900 transition-colors">Судебный Скаут (Изменения по делам)</span>
                        </label>
                        <label className="flex items-center gap-3 cursor-pointer group">
                          <input type="checkbox" defaultChecked className="w-4 h-4 border-zinc-300 text-zinc-900 focus:ring-0 rounded-none bg-transparent cursor-pointer" />
                          <span className="text-sm text-zinc-700 group-hover:text-zinc-900 transition-colors">Новые Лиды (Карантин)</span>
                        </label>
                        <label className="flex items-center gap-3 cursor-pointer group">
                          <input type="checkbox" defaultChecked className="w-4 h-4 border-zinc-300 text-zinc-900 focus:ring-0 rounded-none bg-transparent cursor-pointer" />
                          <span className="text-sm text-zinc-700 group-hover:text-zinc-900 transition-colors">Внутренний Коммуникатор (Сообщения)</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'rbac' && (
            <motion.div
              key="rbac"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              <div className="[&>div>header]:hidden">
                <TeamManagement />
              </div>
            </motion.div>
          )}

          {activeTab === 'integrations' && (
            <motion.div
              key="integrations"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="p-8 lg:p-12 max-w-4xl flex flex-col gap-8"
            >
              <div className="flex flex-col gap-2 border-b border-zinc-200 pb-4">
                <h2 className="text-lg font-medium text-zinc-900">Интеграции</h2>
                <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                  API-Шлюз и протоколы синхронизации
                </span>
              </div>

              <div className="flex flex-col">
                {MOCK_INTEGRATIONS.map((integration) => {
                  const isExpanded = expandedIntegrationId === integration.id;
                  const isKeyVisible = visibleKeys[integration.id] || false;
                  
                  let statusColor = 'text-zinc-400';
                  if (integration.status === 'СИНХРОНИЗИРОВАНО') statusColor = 'text-emerald-600';
                  if (integration.status === 'ОШИБКА') statusColor = 'text-rose-600';

                  return (
                    <div key={integration.id} className="border-b border-zinc-100 flex flex-col">
                      {/* Header (Clickable) */}
                      <div 
                        className="flex justify-between items-center py-5 cursor-pointer group"
                        onClick={() => setExpandedIntegrationId(isExpanded ? null : integration.id)}
                      >
                        <span className="text-sm font-medium text-zinc-900 group-hover:text-zinc-600 transition-colors">
                          {integration.name}
                        </span>
                        <div className="flex items-center gap-6">
                          <span className={`text-[10px] font-mono uppercase tracking-widest ${statusColor}`}>
                            {integration.status}
                          </span>
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4 text-zinc-400" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-zinc-400" />
                          )}
                        </div>
                      </div>

                      {/* Expanded Body */}
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                          >
                            <div className="pb-8 pt-2 flex flex-col gap-6">
                              <div className="flex flex-col gap-1 w-full bg-zinc-50 p-4 border border-zinc-100">
                                <label className="text-[10px] uppercase tracking-wider text-zinc-500 font-mono">
                                  {integration.apiKeyLabel}
                                </label>
                                <div className="relative flex items-center mt-1">
                                  <input 
                                    type={isKeyVisible ? 'text' : 'password'}
                                    defaultValue={integration.apiKey}
                                    className="w-full bg-transparent border-b border-zinc-300 py-2 pr-10 text-sm text-zinc-900 outline-none focus:border-zinc-900 transition-colors font-mono"
                                  />
                                  <button 
                                    type="button"
                                    onClick={() => toggleKeyVisibility(integration.id)}
                                    className="absolute right-2 text-zinc-400 hover:text-zinc-900 transition-colors"
                                  >
                                    {isKeyVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                  </button>
                                </div>
                              </div>

                              {integration.webhookUrl && (
                                <div className="flex flex-col gap-1 w-full bg-zinc-50 p-4 border border-zinc-100">
                                  <label className="text-[10px] uppercase tracking-wider text-zinc-500 font-mono">
                                    Вебхук (Webhook URL)
                                  </label>
                                  <input 
                                    type="text"
                                    defaultValue={integration.webhookUrl}
                                    className="w-full bg-transparent border-b border-zinc-300 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 transition-colors font-mono"
                                  />
                                </div>
                              )}

                              <div className="flex gap-4 mt-2">
                                <button className="bg-zinc-900 text-white text-[10px] font-mono uppercase tracking-widest px-6 py-3 hover:bg-zinc-800 transition-colors">
                                  СОХРАНИТЬ ШЛЮЗ
                                </button>
                                <button className="border border-zinc-200 text-zinc-900 text-[10px] font-mono uppercase tracking-widest px-6 py-3 hover:bg-zinc-50 transition-colors">
                                  ПРОВЕРИТЬ СОЕДИНЕНИЕ
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {activeTab === 'protocols' && (
            <motion.div
              key="protocols"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              <AutomationEngine />
            </motion.div>
          )}

          {activeTab === 'company' && (
            <motion.div
              key="company"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="p-8 lg:p-12 max-w-3xl flex flex-col gap-8"
            >
              <div className="flex flex-col gap-2 border-b border-zinc-200 pb-4">
                <h2 className="text-lg font-medium text-zinc-900">Реквизиты компании</h2>
                <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                  Официальные данные для генерации документов
                </span>
              </div>

              <form className="flex flex-col gap-6" onSubmit={(e) => e.preventDefault()}>
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] uppercase tracking-wider text-zinc-500 font-mono">
                    Полное наименование
                  </label>
                  <input
                    type="text"
                    defaultValue="Общество с ограниченной ответственностью «Вектор Право»"
                    className="w-full bg-transparent border-b border-zinc-300 py-2 text-sm font-sans text-zinc-900 focus:outline-none focus:border-zinc-900 transition-colors"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] uppercase tracking-wider text-zinc-500 font-mono">
                      ИНН
                    </label>
                    <input
                      type="text"
                      defaultValue="8602123456"
                      className="w-full bg-transparent border-b border-zinc-300 py-2 text-sm font-sans text-zinc-900 focus:outline-none focus:border-zinc-900 transition-colors font-mono"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] uppercase tracking-wider text-zinc-500 font-mono">
                      КПП
                    </label>
                    <input
                      type="text"
                      defaultValue="860201001"
                      className="w-full bg-transparent border-b border-zinc-300 py-2 text-sm font-sans text-zinc-900 focus:outline-none focus:border-zinc-900 transition-colors font-mono"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[10px] uppercase tracking-wider text-zinc-500 font-mono">
                    ОГРН
                  </label>
                  <input
                    type="text"
                    defaultValue="1158602000123"
                    className="w-full bg-transparent border-b border-zinc-300 py-2 text-sm font-sans text-zinc-900 focus:outline-none focus:border-zinc-900 transition-colors font-mono"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[10px] uppercase tracking-wider text-zinc-500 font-mono">
                    Юридический адрес
                  </label>
                  <input
                    type="text"
                    defaultValue="628400, ХМАО-Югра, г. Сургут, ул. Ленина, д. 1, офис 404"
                    className="w-full bg-transparent border-b border-zinc-300 py-2 text-sm font-sans text-zinc-900 focus:outline-none focus:border-zinc-900 transition-colors"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[10px] uppercase tracking-wider text-zinc-500 font-mono">
                    Расчетный счет
                  </label>
                  <input
                    type="text"
                    defaultValue="40702810123450000001"
                    className="w-full bg-transparent border-b border-zinc-300 py-2 text-sm font-sans text-zinc-900 focus:outline-none focus:border-zinc-900 transition-colors font-mono"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[10px] uppercase tracking-wider text-zinc-500 font-mono">
                    БИК Банка
                  </label>
                  <input
                    type="text"
                    defaultValue="044525225"
                    className="w-full bg-transparent border-b border-zinc-300 py-2 text-sm font-sans text-zinc-900 focus:outline-none focus:border-zinc-900 transition-colors font-mono"
                  />
                </div>

                <div className="pt-6">
                  <button
                    type="button"
                    className="px-6 py-2.5 bg-zinc-900 text-white text-[10px] font-mono uppercase tracking-widest hover:bg-zinc-800 transition-colors rounded-none"
                  >
                    Сохранить реквизиты
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          {activeTab === 'migration' && (
            <motion.div
              key="migration"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              <MigrationGateway />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
