import { NextResponse } from 'next/server';
import { z } from 'zod';

// Строгая валидация входящего запроса
const MigrationPayloadSchema = z.object({
  fileName: z.string().min(1, "Имя файла обязательно"),
  mapping: z.record(z.string(), z.string()),
  rowCount: z.number().int().positive("Количество строк должно быть положительным"),
});

export async function POST(request: Request) {
  try {
    // 1. Симуляция проверки сессии ADMIN
    const isAdmin = true; // В реальной системе здесь будет проверка токена/сессии
    if (!isAdmin) {
      return NextResponse.json(
        { success: false, error: "Доступ запрещен. Требуются права ADMIN." },
        { status: 403 }
      );
    }

    const body = await request.json();

    // 2. Валидация входящих данных
    const validationResult = MigrationPayloadSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        { 
          success: false, 
          error: "Ошибка валидации: " + validationResult.error.issues[0].message 
        },
        { status: 400 }
      );
    }

    const { fileName, mapping, rowCount } = validationResult.data;

    // 3. Симуляция пакетной вставки (batch insert) с использованием Prisma
    // Имитация задержки обработки большого массива данных
    await new Promise(resolve => setTimeout(resolve, 3000));

    // Имитация успешной вставки
    const rowsInserted = rowCount;

    // 4. Возврат строго отформатированного успешного ответа
    return NextResponse.json({
      success: true,
      rowsInserted,
      message: `Пакетная вставка завершена. Файл: ${fileName}`
    });

  } catch (error) {
    console.error("Критическая ошибка шлюза миграции:", error);
    
    // Возврат безопасного JSON для предотвращения падения фронтенда
    return NextResponse.json(
      { 
        success: false, 
        error: "Внутренняя ошибка сервера при парсинге CSV и пакетной вставке" 
      },
      { status: 500 }
    );
  }
}
