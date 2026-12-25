import { useEffect, useRef } from 'react';
import type { TgUser } from '../types';

type BackButtonApi = {
  show(): void;
  hide(): void;
  onClick(callback: () => void): void;
  offClick(callback: () => void): void;
};

type MainButtonApi = {
  text: string;
  isVisible: boolean;
  isActive: boolean;
  onClick(callback: () => void): void;
  offClick(callback: () => void): void;
  show(): void;
  hide(): void;
  setText(text: string): void;
  showProgress(leaveActive?: boolean): void;
  hideProgress(): void;
  enable(): void;
  disable(): void;
  setParams(params: { text?: string; is_active?: boolean; is_visible?: boolean }): void;
};

type HapticFeedbackApi = {
  impactOccurred(style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft'): void;
  notificationOccurred(type: 'error' | 'success' | 'warning'): void;
  selectionChanged(): void;
};

export type TelegramWebApp = {
  initData: string;
  initDataUnsafe?: { user?: TgUser; start_param?: string };
  colorScheme?: 'light' | 'dark';
  themeParams?: Record<string, string>;
  version?: string;
  platform?: string;
  ready(): void;
  expand(): void;
  close(): void;
  openTelegramLink(url: string): void;
  openLink(url: string): void;
  setHeaderColor(color: string): void;
  setBackgroundColor(color: string): void;
  setBottomBarColor?(color: string): void;
  disableVerticalSwipes?(): void;
  BackButton: BackButtonApi;
  MainButton: MainButtonApi;
  HapticFeedback?: HapticFeedbackApi;
};

declare global {
  interface Window {
    Telegram?: { WebApp?: TelegramWebApp };
  }
}

export function getTg(): TelegramWebApp | null {
  if (typeof window === 'undefined') return null;
  return window.Telegram?.WebApp ?? null;
}

const SDK_URL = 'https://telegram.org/js/telegram-web-app.js';

/** True only when the page is actually opened as a Telegram Mini App (initData is present). */
export function isTelegramLaunch(): boolean {
  const tg = getTg();
  return Boolean(tg && tg.initData);
}

/** Telegram opens Mini Apps with launch data in the URL hash (#tgWebAppData=...). */
function hasTelegramLaunchHash(): boolean {
  return typeof window !== 'undefined' && /(?:^|[#&])tgWebAppData=/.test(window.location.hash);
}

/**
 * Loads the official Telegram WebApp SDK only when the page is launched inside Telegram.
 * In a regular browser the demo renders immediately and makes no external requests.
 */
export function loadTelegramSdk(): Promise<void> {
  if (typeof window === 'undefined' || window.Telegram?.WebApp || !hasTelegramLaunchHash()) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    let settled = false;
    const script = document.createElement('script');
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve();
    };
    const timer = window.setTimeout(finish, 2500);
    script.src = SDK_URL;
    script.async = true;
    script.onload = finish;
    script.onerror = finish;
    document.head.appendChild(script);
  });
}

export function setupTelegram(): void {
  const tg = getTg();
  if (!tg) return;
  try {
    tg.ready();
    tg.expand();
    tg.setHeaderColor('#0A0A0A');
    tg.setBackgroundColor('#F4F4F4');
    tg.setBottomBarColor?.('#FFFFFF');
    tg.disableVerticalSwipes?.();
  } catch {
    /* Older Telegram clients may not support every method — safe to ignore. */
  }
}

export type HapticKind = 'light' | 'medium' | 'heavy' | 'select' | 'success' | 'error' | 'warning';

export function haptic(kind: HapticKind = 'light'): void {
  const h = getTg()?.HapticFeedback;
  if (!h) return;
  try {
    if (kind === 'select') h.selectionChanged();
    else if (kind === 'success' || kind === 'error' || kind === 'warning') h.notificationOccurred(kind);
    else h.impactOccurred(kind);
  } catch {
    /* noop */
  }
}

export function initDataRaw(): string {
  return getTg()?.initData || '';
}

export function tgUnsafeUser(): TgUser | null {
  return getTg()?.initDataUnsafe?.user ?? null;
}

export function openTelegramLinkSafe(url: string): void {
  const tg = getTg();
  if (tg?.openTelegramLink) tg.openTelegramLink(url);
  else window.open(url, '_blank', 'noopener,noreferrer');
}

type MainButtonOptions = {
  text: string;
  onClick: () => void | Promise<void>;
  visible?: boolean;
  disabled?: boolean;
  loading?: boolean;
};

/**
 * Syncs page CTA with Telegram's native MainButton.
 * Returns true when the native button is used (inside Telegram),
 * false in a regular browser preview (page renders its own sticky CTA).
 */
export function useMainButton({
  text,
  onClick,
  visible = true,
  disabled = false,
  loading = false,
}: MainButtonOptions): boolean {
  const tg = getTg();
  const native = Boolean(tg && tg.initData);

  const clickRef = useRef(onClick);
  const visibleRef = useRef(visible);
  const disabledRef = useRef(disabled);
  const loadingRef = useRef(loading);
  clickRef.current = onClick;
  visibleRef.current = visible;
  disabledRef.current = disabled;
  loadingRef.current = loading;

  useEffect(() => {
    if (!native || !tg) return;
    const mb = tg.MainButton;
    const handler = () => {
      if (!visibleRef.current || disabledRef.current || loadingRef.current) return;
      void clickRef.current();
    };
    mb.onClick(handler);
    return () => {
      mb.offClick(handler);
      try {
        mb.hide();
        mb.hideProgress();
      } catch {
        /* noop */
      }
    };
  }, [native, tg]);

  useEffect(() => {
    if (!native || !tg) return;
    const mb = tg.MainButton;
    try {
      if (!visible) {
        mb.hide();
        return;
      }
      mb.setText(text);
      mb.show();
      if (loading) {
        mb.showProgress(true);
        mb.disable();
      } else {
        mb.hideProgress();
        if (disabled) mb.disable();
        else mb.enable();
      }
    } catch {
      /* noop */
    }
  }, [native, tg, text, visible, disabled, loading]);

  return native;
}

export function useBackButton(visible: boolean, onBack: () => void): void {
  const tg = getTg();
  const native = Boolean(tg && tg.initData);
  const cbRef = useRef(onBack);
  cbRef.current = onBack;

  useEffect(() => {
    if (!native || !tg) return;
    const bb = tg.BackButton;
    const handler = () => cbRef.current();
    try {
      bb.onClick(handler);
      if (visible) bb.show();
      else bb.hide();
    } catch {
      /* noop */
    }
    return () => {
      try {
        bb.offClick(handler);
        bb.hide();
      } catch {
        /* noop */
      }
    };
  }, [native, tg, visible]);
}
