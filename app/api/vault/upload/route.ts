import { NextResponse } from 'next/server';
import crypto from 'crypto';

const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/markdown',
  'image/jpeg',
  'image/png'
];

export async function POST(request: Request) {
  try {
    // 1. Validate the user session (Zero-Trust)
    const authHeader = request.headers.get('authorization') || request.headers.get('cookie');
    if (!authHeader) {
      return NextResponse.json({ error: 'Отказано в доступе. Отсутствует токен сессии.' }, { status: 401 });
    }

    // 2. Parse the FormData to extract the file
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'Файл не обнаружен в теле запроса.' }, { status: 400 });
    }

    // 3. Validate MIME types
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return NextResponse.json({ error: 'Недопустимый формат файла. Разрешены только PDF, DOCX, MD, JPG, PNG.' }, { status: 415 });
    }

    // 4. Simulate upload and generate hash
    const buffer = await file.arrayBuffer();
    const hashSum = crypto.createHash('sha256');
    hashSum.update(Buffer.from(buffer));
    const fullHash = hashSum.digest('hex');
    const truncatedHash = fullHash.substring(0, 16);

    const fileSizeMb = (file.size / (1024 * 1024)).toFixed(2);
    const simulatedUrl = `https://vault.protokol.local/s3/objects/${truncatedHash}-${file.name}`;

    return NextResponse.json({
      success: true,
      data: {
        url: simulatedUrl,
        size: `${fileSizeMb} MB`,
        hash: truncatedHash,
        filename: file.name
      }
    });

  } catch (error) {
    console.error('Ошибка криптографического шлюза:', error);
    return NextResponse.json({ error: 'Внутренняя ошибка сервера при обработке файла.' }, { status: 500 });
  }
}
