// Telegram Mini App для страницы /advent/ice: тонкая типизированная обертка над window.Telegram.WebApp.
// Скрипт Telegram может прийти позже React, поэтому объект читаем только в момент использования, не при загрузке модуля.
// initData мы не разбираем, не храним и никуда не отправляем: проверяем только, что строка не пустая.

/** Адрес скрипта из документации (core.telegram.org/bots/webapps). */
export const TELEGRAM_SCRIPT = "https://telegram.org/js/telegram-web-app.js?65";

type ImpactStyle = "light" | "medium" | "heavy" | "rigid" | "soft";
type NotificationType = "error" | "success" | "warning";

type HapticFeedback = {
  impactOccurred(style: ImpactStyle): unknown;
  notificationOccurred(type: NotificationType): unknown;
};

/** Только то, чем пользуется игра. */
export type TelegramWebApp = {
  initData: string;
  platform: string;
  version: string;
  isVersionAtLeast(version: string): boolean;
  ready(): void;
  expand(): void;
  setHeaderColor(color: string): void;
  setBackgroundColor(color: string): void;
  disableVerticalSwipes?: () => void;
  HapticFeedback?: HapticFeedback;
  openTelegramLink(url: string): void;
  openLink(url: string, options?: { try_instant_view?: boolean }): void;
};

type TelegramWindow = { Telegram?: { WebApp?: TelegramWebApp } };

/**
 * Настоящая сессия Telegram или нет. Скрипт создает объект и в обычном браузере,
 * но там initData пустая, а platform равна "unknown".
 */
export function telegramApp(): TelegramWebApp | null {
  if (typeof window === "undefined") return null;
  const app = (window as unknown as TelegramWindow).Telegram?.WebApp;
  if (!app) return null;
  const hasInit = typeof app.initData === "string" && app.initData.length > 0;
  const knownPlatform = typeof app.platform === "string" && app.platform !== "" && app.platform !== "unknown";
  return hasInit || knownPlatform ? app : null;
}

const atLeast = (app: TelegramWebApp, version: string) => {
  try {
    return app.isVersionAtLeast(version);
  } catch {
    return false;
  }
};

/** Запуск внутри Telegram: показать, развернуть, наши цвета вместо темы Telegram, без закрытия свайпом. */
export function startTelegram(color: string): boolean {
  const app = telegramApp();
  if (!app) return false;
  try {
    app.ready();
    app.expand();
    // Любой цвет шапки в формате #RRGGBB — с Bot API 6.9; раньше только ключевые слова темы, их не используем.
    if (atLeast(app, "6.9")) app.setHeaderColor(color);
    if (atLeast(app, "6.1")) app.setBackgroundColor(color);
    // Удары по льду не должны сворачивать приложение: с Bot API 7.7.
    if (atLeast(app, "7.7")) app.disableVerticalSwipes?.();
  } catch {
    /* старый клиент: работаем без этих настроек */
  }
  return true;
}

/** Тактильный отклик Telegram. Возвращает false, если его нет: тогда пробуем navigator.vibrate. */
export function telegramImpact(style: ImpactStyle): boolean {
  const app = telegramApp();
  if (!app?.HapticFeedback || !atLeast(app, "6.1")) return false;
  try {
    app.HapticFeedback.impactOccurred(style);
    return true;
  } catch {
    return false;
  }
}

export function telegramNotify(type: NotificationType): boolean {
  const app = telegramApp();
  if (!app?.HapticFeedback || !atLeast(app, "6.1")) return false;
  try {
    app.HapticFeedback.notificationOccurred(type);
    return true;
  } catch {
    return false;
  }
}

/** Ссылка на выбор чата Telegram с готовым текстом (формат из core.telegram.org/widgets/share). */
export function telegramShareLink(url: string, text: string): string {
  return `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
}

export function openTelegramLink(url: string): boolean {
  const app = telegramApp();
  if (!app) return false;
  try {
    app.openTelegramLink(url);
    return true;
  } catch {
    return false;
  }
}

/** Внешняя ссылка во внешнем браузере: страницу календаря нельзя показать внутри рамки Telegram. */
export function openExternal(url: string): boolean {
  const app = telegramApp();
  if (!app) return false;
  try {
    app.openLink(url);
    return true;
  } catch {
    return false;
  }
}
