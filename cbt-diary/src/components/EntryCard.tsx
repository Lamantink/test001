'use client';

import { CBTEntry } from '@/types';

interface EntryCardProps {
  entry: CBTEntry;
}

export default function EntryCard({ entry }: EntryCardProps) {
  const moodColor = (mood: number) => {
    if (mood <= 3) return 'text-red-500 bg-red-100 dark:bg-red-900/30';
    if (mood <= 6) return 'text-yellow-500 bg-yellow-100 dark:bg-yellow-900/30';
    return 'text-green-500 bg-green-100 dark:bg-green-900/30';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const moodImprovement = entry.mood_after - entry.mood_before;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-4 mb-4">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {formatDate(entry.created_at)}
        </span>
        <div className="flex items-center gap-2">
          <div className={`px-2 py-1 rounded-full text-xs font-medium ${moodColor(entry.mood_before)}`}>
            До: {entry.mood_before}/10
          </div>
          <div className={`px-2 py-1 rounded-full text-xs font-medium ${moodColor(entry.mood_after)}`}>
            После: {entry.mood_after}/10
          </div>
          {moodImprovement > 0 && (
            <span className="text-green-500 text-sm">+{moodImprovement}</span>
          )}
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Ситуация</h3>
          <p className="text-gray-900 dark:text-white">{entry.situation}</p>
        </div>

        <div>
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Автоматические мысли</h3>
          <p className="text-gray-900 dark:text-white">{entry.thoughts}</p>
        </div>

        <div>
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Эмоции</h3>
          <p className="text-gray-900 dark:text-white">{entry.emotions}</p>
        </div>

        {entry.alternative_thoughts && (
          <div>
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Альтернативные мысли</h3>
            <p className="text-gray-900 dark:text-white">{entry.alternative_thoughts}</p>
          </div>
        )}

        {entry.conclusion && (
          <div>
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Вывод</h3>
            <p className="text-gray-900 dark:text-white">{entry.conclusion}</p>
          </div>
        )}
      </div>
    </div>
  );
}
