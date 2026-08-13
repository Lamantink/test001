import { NextRequest, NextResponse } from 'next/server';
import { validateTelegramInitData, isInitDataFresh, getUserIdFromInitData } from '@/lib/telegram';
import { createServerClient } from '@/lib/supabase';

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;

if (!BOT_TOKEN) {
  console.warn('TELEGRAM_BOT_TOKEN is not configured');
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { initData } = body;

    if (!initData) {
      return NextResponse.json(
        { error: 'Init data is required' },
        { status: 400 }
      );
    }

    // Проверяем валидность initData
    if (BOT_TOKEN && !validateTelegramInitData(initData, BOT_TOKEN)) {
      return NextResponse.json(
        { error: 'Invalid Telegram init data' },
        { status: 401 }
      );
    }

    // Проверяем свежесть данных (24 часа)
    if (!isInitDataFresh(initData, 86400)) {
      return NextResponse.json(
        { error: 'Init data has expired' },
        { status: 401 }
      );
    }

    // Извлекаем user_id
    const userId = getUserIdFromInitData(initData);
    if (!userId) {
      return NextResponse.json(
        { error: 'Could not extract user ID' },
        { status: 400 }
      );
    }

    // Получаем данные пользователя из initData
    const urlParams = new URLSearchParams(initData);
    const userParam = urlParams.get('user');
    const userData = userParam ? JSON.parse(decodeURIComponent(userParam)) : null;

    // Создаем или обновляем пользователя в базе
    const supabase = createServerClient();

    const { data: existingUser } = await supabase
      .from('users')
      .select('id, telegram_id, first_name, last_name, username, consent_given_at')
      .eq('telegram_id', userId)
      .single();

    if (existingUser) {
      // Обновляем информацию о пользователе
      await supabase
        .from('users')
        .update({
          first_name: userData?.first_name || existingUser.first_name,
          last_name: userData?.last_name || existingUser.last_name,
          username: userData?.username || existingUser.username,
        })
        .eq('telegram_id', userId);

      return NextResponse.json({
        success: true,
        user: {
          id: existingUser.id,
          telegram_id: userId,
          first_name: userData?.first_name || existingUser.first_name,
          last_name: userData?.last_name || existingUser.last_name,
          username: userData?.username || existingUser.username,
          consent_given_at: existingUser.consent_given_at,
        },
      });
    } else {
      // Создаем нового пользователя
      const { data: newUser, error } = await supabase
        .from('users')
        .insert({
          telegram_id: userId,
          first_name: userData?.first_name,
          last_name: userData?.last_name,
          username: userData?.username,
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating user:', error);
        return NextResponse.json(
          { error: 'Failed to create user' },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        user: {
          id: newUser.id,
          telegram_id: userId,
          first_name: userData?.first_name,
          last_name: userData?.last_name,
          username: userData?.username,
          consent_given_at: null,
        },
        requiresConsent: true,
      });
    }
  } catch (error) {
    console.error('Auth error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
