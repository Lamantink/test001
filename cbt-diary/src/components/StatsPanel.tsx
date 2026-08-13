'use client';

import { useStats } from '@/lib/hooks';
import { useEffect } from 'react';

export default function StatsPanel() {
  const { stats, isLoading, error, fetchStats } = useStats();

  useEffect(() => {
    fetchStats();
  }, []);

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/30 rounded-xl p-4 text-red-600 dark:text-red-400">
        Ошибка загрузки статистики: {error}
      </div>
    );
  }

  if (!stats || stats.totalEntries === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 text-center">
        <p className="text-gray-500 dark:text-gray-400">
          Пока нет записей. Создайте первую запись CBT!
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 mb-6">
      <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Статистика</h2>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/30 rounded-xl">
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {stats.totalEntries}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Записей</div>
        </div>

        <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-900/30 rounded-xl">
          <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
            {stats.averageMoodBefore.toFixed(1)}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Ср. до</div>
        </div>

        <div className="text-center p-4 bg-green-50 dark:bg-green-900/30 rounded-xl">
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">
            {stats.averageMoodAfter.toFixed(1)}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Ср. после</div>
        </div>
      </div>

      {stats.entriesByDate.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-3">
            Активность за последние 7 дней
          </h3>
          <div className="flex items-end gap-2 h-24">
            {stats.entriesByDate.map((day) => {
              const maxHeight = Math.max(...stats.entriesByDate.map((d) => d.count));
              const height = (day.count / maxHeight) * 100;
              return (
                <div key={day.date} className="flex-1 flex flex-col items-center gap-1">
                  <div
                    className="w-full bg-blue-500 dark:bg-blue-400 rounded-t transition-all"
                    style={{ height: `${Math.max(height, 10)}%` }}
                  />
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {new Date(day.date).toLocaleDateString('ru-RU', { weekday: 'short' })}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
