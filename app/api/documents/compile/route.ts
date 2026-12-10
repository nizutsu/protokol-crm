import { NextResponse } from 'next/server';
import { z } from 'zod';

// Строгая валидация входящего запроса
const CompileSchema = z.object({
  clientId: z.string().min(1, "Идентификатор клиента обязателен"),
  templateMarkdown: z.string().min(1, "Шаблон документа не может быть пустым"),
  documentType: z.string().min(1, "Тип документа обязателен"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Валидация входящих данных
    const validationResult = CompileSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        { 
          error: "Ошибка валидации: " + validationResult.error.issues[0].message, 
          status: 400 
        },
        { status: 400 }
      );
    }

    const { clientId, templateMarkdown, documentType } = validationResult.data;

    // Симуляция обращения к базе данных (Prisma) для получения реквизитов клиента
    await new Promise(resolve => setTimeout(resolve, 500));

    // Реалистичные мок-данные клиента (г. Сургут, ИП Пирожков)
    const mockClientData: Record<string, string> = {
      CLIENT_NAME: "ИП Пирожков Артур Вениаминович",
      INN: "860212345678",
      OGRNIP: "315860200012345",
      ADDRESS: "628400, ХМАО-Югра, г. Сургут, ул. Ленина, д. 15, кв. 42",
      DATE: new Date().toLocaleDateString('ru-RU'),
      AMOUNT: "150 000,00 ₽",
      CASE_NUMBER: "А75-12345/2026",
      CONTRACT_NUMBER: "ЮУ-2026/04-15"
    };

    // Компилятор шаблонов: детерминированная замена переменных
    let compiledMarkdown = templateMarkdown;
    for (const [key, value] of Object.entries(mockClientData)) {
      // Замена всех вхождений переменной вида {{VARIABLE_NAME}}
      const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
      compiledMarkdown = compiledMarkdown.replace(regex, value);
    }

    // Успешный ответ со скомпилированным документом
    return NextResponse.json({
      success: true,
      documentType,
      compiledContent: compiledMarkdown,
      compiledAt: new Date().toISOString()
    });

  } catch (error) {
    console.error("Критическая ошибка компилятора шаблонов:", error);
    
    // Возврат стандартизированного объекта ошибки для предотвращения падения фронтенда
    return NextResponse.json(
      { 
        error: "Внутренняя ошибка сервера при компиляции документа", 
        status: 500 
      },
      { status: 500 }
    );
  }
}