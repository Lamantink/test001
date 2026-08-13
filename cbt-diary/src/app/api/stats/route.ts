import { NextRequest, NextResponse } from 'next/server';
import { validateTelegramInitData, getUserIdFromInitData } from '@/lib/telegram';
import { createServerClient } from '@/lib/supabase';

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;

export async function GET(request: NextRequest) {
  try {
    const initData = request.headers.get('x-telegram-init-data');

    if (!initData) {
      return NextResponse.json(
        { error: 'Init data is required' },
        { status: 401 }
      );
    }

    if (BOT_TOKEN && !validateTelegramInitData(initData, BOT_TOKEN)) {
      return NextResponse.json(
        { error: 'Invalid Telegram init data' },
        { status: 401 }
      );
    }

    const userId = getUserIdFromInitData(initData);
    if (!userId) {
      return NextResponse.json(
        { error: 'Could not extract user ID' },
        { status: 400 }
      );
    }

    const supabase = createServerClient();

    // Получаем внутренний ID пользователя
    const { data: user } = await supabase
      .from('users')
      .select('id')
      .eq('telegram_id', userId)
      .single();

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Общая статистика
    const { count: totalEntries } = await supabase
      .from('cbt_entries')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id);

    // Среднее настроение до и после
    const { data: moodData } = await supabase
      .from('cbt_entries')
      .select('mood_before, mood_after')
      .eq('user_id', user.id);

    let averageMoodBefore = 0;
    let averageMoodAfter = 0;

    if (moodData && moodData.length > 0) {
      const sumBefore = moodData.reduce((acc, row) => acc + (row.mood_before || 0), 0);
      const sumAfter = moodData.reduce((acc, row) => acc + (row.mood_after || 0), 0);
      averageMoodBefore = Math.round((sumBefore / moodData.length) * 10) / 10;
      averageMoodAfter = Math.round((sumAfter / moodData.length) * 10) / 10;
    }

    // Записи по датам (последние 7 дней)
    const { data: entriesByDate } = await supabase
      .from('cbt_entries')
      .select('created_at')
      .eq('user_id', user.id)
      .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());

    const dateCounts: Record<string, number> = {};
    if (entriesByDate) {
      entriesByDate.forEach((entry) => {
        const date = new Date(entry.created_at).toISOString().split('T')[0];
        dateCounts[date] = (dateCounts[date] || 0) + 1;
      });
    }

    const entriesByDateArray = Object.entries(dateCounts)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date));

    return NextResponse.json({
      stats: {
        totalEntries: totalEntries || 0,
        averageMoodBefore,
        averageMoodAfter,
        entriesByDate: entriesByDateArray,
      },
    });
  } catch (error) {
    console.error('Stats GET error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
