'use client';

import { useEffect, useState } from 'react';
import { CBTEntry, Stats } from '@/types';

interface AuthUser {
  id: string;
  telegram_id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
  consent_given_at?: string | null;
}

export function useTelegramAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [requiresConsent, setRequiresConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function initAuth() {
      if (!window.Telegram?.WebApp) {
        setError('Telegram WebApp not available');
        setIsLoading(false);
        return;
      }

      const tg = window.Telegram.WebApp;
      tg.ready();
      tg.expand();

      const initData = tg.initData;
      if (!initData) {
        setError('No init data from Telegram');
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch('/api/auth/init', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ initData }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Authentication failed');
        }

        setUser(data.user);
        setIsAuthenticated(true);

        if (data.requiresConsent || !data.user.consent_given_at) {
          setRequiresConsent(true);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Authentication failed');
      } finally {
        setIsLoading(false);
      }
    }

    initAuth();
  }, []);

  const giveConsent = async () => {
    if (!window.Telegram?.WebApp?.initData) {
      throw new Error('No init data available');
    }

    const response = await fetch('/api/consent', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-telegram-init-data': window.Telegram.WebApp.initData,
      },
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || 'Failed to give consent');
    }

    const data = await response.json();
    setUser(data.user);
    setRequiresConsent(false);
    return data;
  };

  return {
    isAuthenticated,
    isLoading,
    user,
    requiresConsent,
    error,
    giveConsent,
  };
}

export function useCBTEntries() {
  const [entries, setEntries] = useState<CBTEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchEntries = async () => {
    if (!window.Telegram?.WebApp?.initData) {
      setError('No init data available');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/entries', {
        headers: {
          'x-telegram-init-data': window.Telegram.WebApp.initData,
        },
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to fetch entries');
      }

      const data = await response.json();
      setEntries(data.entries || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch entries');
    } finally {
      setIsLoading(false);
    }
  };

  const createEntry = async (entryData: {
    situation: string;
    thoughts: string;
    emotions: string;
    mood_before: number;
    mood_after: number;
    alternative_thoughts?: string;
    conclusion?: string;
  }) => {
    if (!window.Telegram?.WebApp?.initData) {
      throw new Error('No init data available');
    }

    const response = await fetch('/api/entries', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-telegram-init-data': window.Telegram.WebApp.initData,
      },
      body: JSON.stringify(entryData),
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || 'Failed to create entry');
    }

    const data = await response.json();
    setEntries((prev) => [data.entry, ...prev]);
    return data.entry;
  };

  return {
    entries,
    isLoading,
    error,
    fetchEntries,
    createEntry,
  };
}

export function useStats() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    if (!window.Telegram?.WebApp?.initData) {
      setError('No init data available');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/stats', {
        headers: {
          'x-telegram-init-data': window.Telegram.WebApp.initData,
        },
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to fetch stats');
      }

      const data = await response.json();
      setStats(data.stats);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch stats');
    } finally {
      setIsLoading(false);
    }
  };

  return {
    stats,
    isLoading,
    error,
    fetchStats,
  };
}
