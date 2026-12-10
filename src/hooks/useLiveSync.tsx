"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Server, MessageSquare, AlertTriangle, Info } from 'lucide-react';

interface SyncEvent {
  id: string;
  type: 'SYSTEM' | 'MESSAGE' | 'SCOUT_ALERT' | 'TASK';
  message: string;
  source?: string;
  timestamp: string;
}

export function useLiveSync() {
  const [events, setEvents] = useState<SyncEvent[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    let eventSource: EventSource;

    const connect = () => {
      eventSource = new EventSource('/api/live');

      eventSource.onopen = () => {
        setIsConnected(true);
      };

      eventSource.onmessage = (event) => {
        try {
          const parsedData = JSON.parse(event.data) as SyncEvent;
          
          // Add to events list
          setEvents((prev) => {
            // Keep only the last 3 events to avoid clutter
            const updated = [parsedData, ...prev].slice(0, 3);
            return updated;
          });

          // Auto-remove after 6 seconds
          setTimeout(() => {
            setEvents((prev) => prev.filter(e => e.id !== parsedData.id));
          }, 6000);

        } catch (error) {
          console.error('Ошибка парсинга серверного события:', error);
        }
      };

      eventSource.onerror = (error) => {
        console.error('Ошибка синхронного транспорта:', error);
        setIsConnected(false);
        eventSource.close();
        // Attempt to reconnect after 5 seconds
        setTimeout(connect, 5000);
      };
    };

    connect();

    // Proper cleanup to prevent memory leaks
    return () => {
      if (eventSource) {
        eventSource.close();
      }
    };
  }, []);

  const removeEvent = useCallback((id: string) => {
    setEvents((prev) => prev.filter(e => e.id !== id));
  }, []);

  const LiveToastContainer = () => (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 pointer-events-none">
      <AnimatePresence>
        {events.map((evt) => (
          <motion.div
            key={evt.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
            className="pointer-events-auto w-80 bg-zinc-900 text-white p-4 shadow-2xl border border-zinc-800 flex flex-col gap-2 cursor-pointer"
            onClick={() => removeEvent(evt.id)}
          >
            <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
              <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-zinc-400">
                {evt.type === 'SCOUT_ALERT' && <AlertTriangle className="w-3 h-3 text-rose-500" />}
                {evt.type === 'MESSAGE' && <MessageSquare className="w-3 h-3 text-emerald-500" />}
                {evt.type === 'SYSTEM' && <Server className="w-3 h-3 text-blue-500" />}
                {evt.type === 'TASK' && <Info className="w-3 h-3 text-amber-500" />}
                {evt.source || 'СИСТЕМА'}
              </div>
              <span className="text-[9px] font-mono text-zinc-500">
                {new Date(evt.timestamp).toLocaleTimeString('ru-RU')}
              </span>
            </div>
            <p className="text-xs font-medium leading-relaxed">
              {evt.message}
            </p>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );

  return {
    isConnected,
    LiveToastContainer
  };
}
