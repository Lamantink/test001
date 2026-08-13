import { NextRequest, NextResponse } from 'next/server';
import { validateTelegramInitData, getUserIdFromInitData } from '@/lib/telegram';
import { createServerClient } from '@/lib/supabase';

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;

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

    // Даем согласие на обработку данных
    const { data: updatedUser, error } = await supabase
      .from('users')
      .update({ consent_given_at: new Date().toISOString() })
      .eq('id', user.id)
      .select()
      .single();

    if (error) {
      console.error('Error updating consent:', error);
      return NextResponse.json(
        { error: 'Failed to update consent' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      user: updatedUser,
    });
  } catch (error) {
    console.error('Consent POST error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
