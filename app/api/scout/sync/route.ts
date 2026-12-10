import { NextResponse } from 'next/server';
import { z } from 'zod';

// Строгая валидация входящего запроса
const ScoutSyncSchema = z.object({
  caseId: z.string().min(1, "Идентификатор дела обязателен"),
  courtUrl: z.string().url("Неверный формат URL судебного портала"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Валидация входящих данных
    const validationResult = ScoutSyncSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        { 
          error: "Ошибка валидации: " + validationResult.error.issues[0].message, 
          status: 400 
        },
        { status: 400 }
      );
    }

    const { caseId, courtUrl } = validationResult.data;

    // Симуляция работы парсинг-движка (асинхронная задержка 1.5 сек)
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Генерация реалистичных мок-данных судебных событий
    const simulatedEvents = [
      {
        id: "evt_901",
        date: new Date().toISOString(),
        title: "Определение о принятии искового заявления к производству",
        court: "Арбитражный суд Ханты-Мансийского автономного округа - Югры",
        judge: "Иванов А.А.",
        documentUrl: courtUrl + "/doc/123456789"
      },
      {
        id: "evt_902",
        date: new Date(Date.now() - 86400000).toISOString(), // Вчера
        title: "Регистрация входящего документа (Исковое заявление)",
        court: "Арбитражный суд Ханты-Мансийского автономного округа - Югры",
        judge: null,
        documentUrl: null
      }
    ];

    // Успешный ответ с новыми событиями
    return NextResponse.json({
      success: true,
      caseId,
      syncedAt: new Date().toISOString(),
      events: simulatedEvents
    });

  } catch (error) {
    console.error("Критическая ошибка парсинг-движка:", error);
    
    // Возврат стандартизированного объекта ошибки для предотвращения падения фронтенда
    return NextResponse.json(
      { 
        error: "Внутренняя ошибка сервера при синхронизации с судебным порталом", 
        status: 500 
      },
      { status: 500 }
    );
  }
}