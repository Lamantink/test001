'use client';

import { useTelegramAuth } from '@/lib/hooks';

export default function ConsentScreen({ onConsentGiven }: { onConsentGiven: () => void }) {
  const { giveConsent } = useTelegramAuth();

  const handleConsent = async () => {
    try {
      await giveConsent();
      onConsentGiven();
    } catch (error) {
      console.error('Failed to give consent:', error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-800">
      <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-8 h-8 text-blue-600 dark:text-blue-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Добро пожаловать в CBT-дневник
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Приложение для ведения дневника когнитивно-поведенческой терапии
          </p>
        </div>

        <div className="bg-blue-50 dark:bg-blue-900/30 rounded-xl p-4 mb-6">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-3">
            Согласие на обработку данных
          </h2>
          <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
            <li className="flex items-start">
              <span className="text-blue-500 mr-2">•</span>
              <span>Ваши данные хранятся защищенно и используются только для работы приложения</span>
            </li>
            <li className="flex items-start">
              <span className="text-blue-500 mr-2">•</span>
              <span>Мы не передаем ваши данные третьим лицам</span>
            </li>
            <li className="flex items-start">
              <span className="text-blue-500 mr-2">•</span>
              <span>Вы можете удалить свои данные в любой момент</span>
            </li>
            <li className="flex items-start">
              <span className="text-blue-500 mr-2">•</span>
              <span>Записи дневника конфиденциальны и видны только вам</span>
            </li>
          </ul>
        </div>

        <button
          onClick={handleConsent}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-xl transition-colors duration-200 flex items-center justify-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
          Принять и продолжить
        </button>

        <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-4">
          Нажимая кнопку, вы соглашаетесь с условиями обработки персональных данных
        </p>
      </div>
    </div>
  );
}
