"use client";

import { useEffect, useState } from "react";
import { todaysPick, windowCredit, windowHash } from "@/lib/advent";
import { IconArrow } from "./bits";

/**
 * Карточка «окно дня» на первом экране (ТЗ, раздел 2.3): отрывной листок с двумя пружинками и красной шапкой.
 * Окно выбирается по локальной дате посетителя, поэтому сервер рисует вариант «до 14 декабря», а браузер сразу подставляет нужный.
 * Вся карточка одна ссылка на #window-N: календарь откроет это окно.
 */
export function TodayPick() {
  const [pick, setPick] = useState(() => todaysPick(new Date(2026, 11, 1)));
  useEffect(() => setPick(todaysPick(new Date())), []);
  const w = pick.window;
  return (
    <a className="adv-pick" href={windowHash(w.number)} aria-label={`${pick.label === "START HERE" ? "Start here" : "Today's pick"}: window ${w.number}, ${w.title}`}>
      <span className="adv-pick-rings" aria-hidden="true"><i /><i /></span>
      <span className="adv-pick-bar">
        <span>{pick.label}</span>
        <span>{pick.date}</span>
      </span>
      <span className="adv-pick-body">
        <span className="adv-pick-no">
          <b>{w.number}</b>
          <span>Window</span>
        </span>
        <span className="adv-pick-title">{w.title}</span>
        <span className="adv-pick-credit">{windowCredit(w)}</span>
        {w.pitch && <span className="adv-pick-line">{w.pitch}</span>}
        <span className="adv-pick-cta">{w.action} <IconArrow /></span>
      </span>
    </a>
  );
}
