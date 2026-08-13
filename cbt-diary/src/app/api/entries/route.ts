import { NextRequest, NextResponse } from 'next/server';
import { validateTelegramInitData, isInitDataFresh, getUserIdFromInitData } from '@/lib/telegram';
import { createServerClient } from '@/lib/supabase';

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;

// GET - получить все записи пользователя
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

    // Получаем записи
    const { data: entries, error } = await supabase
      .from('cbt_entries')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching entries:', error);
      return NextResponse.json(
        { error: 'Failed to fetch entries' },
        { status: 500 }
      );
    }

    return NextResponse.json({ entries });
  } catch (error) {
    console.error('Entries GET error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST - создать новую запись
export async function POST(request: NextRequest) {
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

    const body = await request.json();
    const { situation, thoughts, emotions, mood_before, mood_after, alternative_thoughts, conclusion } = body;

    // Валидация обязательных полей
    if (!situation || !thoughts || !emotions || !mood_before || !mood_after) {
      return NextResponse.json(
        { error: 'Missing required fields' },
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

    // Создаем запись
    const { data: entry, error } = await supabase
      .from('cbt_entries')
      .insert({
        user_id: user.id,
        situation,
        thoughts,
        emotions,
        mood_before: parseInt(mood_before, 10),
        mood_after: parseInt(mood_after, 10),
        alternative_thoughts: alternative_thoughts || null,
        conclusion: conclusion || null,
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating entry:', error);
      return NextResponse.json(
        { error: 'Failed to create entry' },
        { status: 500 }
      );
    }

    return NextResponse.json({ entry });
  } catch (error) {
    console.error('Entries POST error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
