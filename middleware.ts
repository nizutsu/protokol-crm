import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Извлечение токена сессии и роли пользователя из cookies
  const token = request.cookies.get('protokol_session')?.value;
  const role = request.cookies.get('protokol_role')?.value;
  const { pathname } = request.nextUrl;

  // Разрешенные публичные маршруты (Аутентификация и публичные API)
  if (pathname.startsWith('/auth') || pathname.startsWith('/api/auth')) {
    return NextResponse.next();
  }

  // 1. Проверка аутентификации (Zero-Trust)
  if (!token) {
    // Если токен отсутствует, немедленный редирект на экран авторизации
    return NextResponse.redirect(new URL('/auth', request.url));
  }

  // 2. Контроль доступа на основе ролей (RBAC Enforcement)
  // Защищенные внутренние маршруты административного ядра
  const internalRoutes = ['/dashboard', '/operations', '/finance', '/vault', '/settings', '/intake', '/clients', '/contracts', '/analytics'];
  const isInternalRoute = internalRoutes.some(route => pathname.startsWith(route));

  // Если клиент пытается получить доступ к внутренним модулям
  if (role === 'CLIENT' && isInternalRoute) {
    // Редирект в изолированный клиентский анклав
    return NextResponse.redirect(new URL('/portal', request.url));
  }

  // Проверка пройдена, доступ разрешен
  return NextResponse.next();
}

// Конфигурация путей, для которых применяется middleware
export const config = {
  matcher: [
    /*
     * Применять ко всем путям, кроме:
     * - _next/static (статические файлы)
     * - _next/image (оптимизация изображений)
     * - favicon.ico (иконка сайта)
     * - public (публичные ресурсы)
     */
    '/((?!_next/static|_next/image|favicon.ico|public/).*)',
  ],
};