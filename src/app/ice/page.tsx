import type { Metadata } from "next";
import Script from "next/script";
import { Wordmark } from "@/components/SiteHeader";
import { IceBreaker } from "@/components/advent/IceBreaker";
import { TELEGRAM_SCRIPT } from "@/components/advent/telegram";
import { ICE_BREAKER_CONTENT } from "@/lib/advent";

export const metadata: Metadata = {
  title: "Break the Ice · UnifyHub",
  description: "Tap the ice until it breaks. Inside is an end-of-year question for your team meeting.",
};

/**
 * Игра «Break the Ice» отдельной страницей: так ее можно открыть мини-приложением в Telegram.
 * Скрипт Telegram подключен только здесь (CSP разрешает его только для этого адреса); в обычном браузере игра та же, что в окошке 9.
 */
export default function IcePage() {
  return (
    <main className="adv-ice-page">
      <Script src={TELEGRAM_SCRIPT} strategy="afterInteractive" />
      <div className="adv-ice-page-inner">
        {/* Знак без ссылки: внутри Telegram переход на календарь в той же рамке не откроется, для этого ссылка внизу. */}
        <div className="adv-ice-page-logo">
          <Wordmark />
        </div>
        <h1 className="adv-ice-page-title">Break the Ice</h1>
        <IceBreaker content={ICE_BREAKER_CONTENT} standalone />
      </div>
    </main>
  );
}
