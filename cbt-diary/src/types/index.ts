// Telegram WebApp types
declare global {
  interface Window {
    Telegram?: {
      WebApp: {
        initData: string;
        initDataUnsafe: {
          user?: {
            id: number;
            first_name?: string;
            last_name?: string;
            username?: string;
            language_code?: string;
          };
          chat?: {
            id: number;
            type: string;
            title?: string;
            username?: string;
          };
          hash: string;
          auth_date: number;
        };
        ready: () => void;
        expand: () => void;
        close: () => void;
        themeParams: {
          bg_color?: string;
          text_color?: string;
          hint_color?: string;
          link_color?: string;
          button_color?: string;
          button_text_color?: string;
          secondary_bg_color?: string;
          header_bg_color?: string;
        };
        colorScheme: 'light' | 'dark';
        onEvent: (eventType: string, eventHandler: () => void) => void;
        offEvent: (eventType: string, eventHandler: () => void) => void;
      };
    };
  }
}

export interface TelegramUser {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
  language_code?: string;
}

export interface CBTEntry {
  id: string;
  user_id: number;
  situation: string;
  thoughts: string;
  emotions: string;
  mood_before: number;
  mood_after: number;
  alternative_thoughts?: string;
  conclusion?: string;
  created_at: string;
  updated_at: string;
}

export interface MoodRecord {
  id: string;
  user_id: number;
  mood: number;
  note?: string;
  created_at: string;
}

export interface Stats {
  totalEntries: number;
  averageMoodBefore: number;
  averageMoodAfter: number;
  entriesByDate: { date: string; count: number }[];
}
