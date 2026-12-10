import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  let interval: NodeJS.Timeout;

  const stream = new ReadableStream({
    start(controller) {
      const encoder = new TextEncoder();
      
      const sendEvent = (data: any) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
      };

      // 1. Initial CONNECTED ping
      sendEvent({ 
        id: `evt-${Date.now()}`,
        type: 'SYSTEM', 
        message: 'Синхронный транспорт установлен', 
        source: 'Телеметрия',
        timestamp: new Date().toISOString() 
      });

      // 2. Simulate incoming payloads every 15 seconds
      const mockEvents = [
        { type: 'MESSAGE', message: 'В.В. Устюжин: Проверь правки по договору', source: 'Внутренний коммуникатор' },
        { type: 'SCOUT_ALERT', message: 'Скаут: Новое определение по делу А75-88/2026', source: 'Судебный радар' },
        { type: 'SYSTEM', message: 'Буферизация резервной копии завершена', source: 'Телеметрия' },
        { type: 'TASK', message: 'И.П. Пирожков назначил новую задачу: Подготовка отзыва', source: 'Операционный центр' }
      ];

      let eventIndex = 0;

      interval = setInterval(() => {
        if (eventIndex >= mockEvents.length) {
          eventIndex = 0;
        }

        sendEvent({
          ...mockEvents[eventIndex],
          timestamp: new Date().toISOString(),
          id: `evt-${Date.now()}`
        });
        
        eventIndex++;
      }, 15000);
    },
    cancel() {
      clearInterval(interval);
    }
  });

  return new NextResponse(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
    },
  });
}
