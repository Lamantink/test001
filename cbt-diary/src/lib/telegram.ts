import { createHmac } from 'crypto';

/**
 * Проверяет валидность Telegram initData
 * @param initData - строка initData от Telegram WebApp
 * @param botToken - токен бота из Telegram Bot API
 * @returns true если данные валидны, false иначе
 */
export function validateTelegramInitData(initData: string, botToken: string): boolean {
  try {
    const urlParams = new URLSearchParams(initData);
    const hash = urlParams.get('hash');
    
    if (!hash) {
      return false;
    }

    // Удаляем hash из параметров для вычисления data_check_string
    urlParams.delete('hash');
    
    // Сортируем параметры по алфавиту
    const sortedParams = Array.from(urlParams.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}=${value}`)
      .join('\n');

    // Вычисляем ключ подписи
    const secretKey = createHmac('sha256', 'WebAppData')
      .update(botToken)
      .digest();

    // Вычисляем хэш данных
    const computedHash = createHmac('sha256', secretKey)
      .update(sortedParams)
      .digest('hex');

    // Сравниваем хэши
    return computedHash === hash;
  } catch (error) {
    console.error('Error validating Telegram initData:', error);
    return false;
  }
}

/**
 * Извлекает user_id из initData
 * @param initData - строка initData от Telegram WebApp
 * @returns user_id или null если не удалось извлечь
 */
export function getUserIdFromInitData(initData: string): number | null {
  try {
    const urlParams = new URLSearchParams(initData);
    const user = urlParams.get('user');
    
    if (!user) {
      return null;
    }

    const userData = JSON.parse(decodeURIComponent(user));
    return userData.id || null;
  } catch (error) {
    console.error('Error extracting user_id from initData:', error);
    return null;
  }
}

/**
 * Проверяет что initData не просрочена (по умолчанию 24 часа)
 * @param initData - строка initData от Telegram WebApp
 * @param maxAgeSeconds - максимальный возраст в секундах
 * @returns true если данные актуальны, false иначе
 */
export function isInitDataFresh(initData: string, maxAgeSeconds: number = 86400): boolean {
  try {
    const urlParams = new URLSearchParams(initData);
    const authDate = parseInt(urlParams.get('auth_date') || '0', 10);
    const now = Math.floor(Date.now() / 1000);
    
    return (now - authDate) <= maxAgeSeconds;
  } catch (error) {
    console.error('Error checking initData freshness:', error);
    return false;
  }
}
