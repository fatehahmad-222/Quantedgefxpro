"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { hero } from "@/content/content";
import {
  advancedChartConfig,
  market,
  singleQuoteConfig,
} from "@/config/market";
import { SampleGoldChart } from "./SampleGoldChart";

type Status = "fallback" | "live" | "unavailable";

const QUOTE_SCRIPT =
  "https://s3.tradingview.com/external-embedding/embed-widget-single-quote.js";
const CHART_SCRIPT =
  "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
const UPDATE_INTERVAL_MS = 60_000;

function formatUtcTime(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  }).format(date);
}

function mountWidget(
  container: HTMLDivElement,
  src: string,
  config: Record<string, unknown>,
  onError: () => void,
) {
  if (container.childElementCount > 0) return;

  const widget = document.createElement("div");
  widget.className = "tradingview-widget-container";

  const inner = document.createElement("div");
  inner.className = "tradingview-widget-container__widget";
  widget.appendChild(inner);

  const script = document.createElement("script");
  script.type = "text/javascript";
  script.src = src;
  script.async = true;
  script.textContent = JSON.stringify(config);
  script.addEventListener("error", onError);
  widget.appendChild(script);

  container.appendChild(widget);
}

export function HeroChart() {
  const quoteMountRef = useRef<HTMLDivElement>(null);
  const chartMountRef = useRef<HTMLDivElement>(null);
  const failed = useRef(false);
  const [status, setStatus] = useState<Status>("fallback");
  const [updatedAt, setUpdatedAt] = useState("");

  const handleWidgetError = useCallback(() => {
    failed.current = true;
    setStatus("unavailable");
  }, []);

  useEffect(() => {
    const quoteMount = quoteMountRef.current;
    const chartMount = chartMountRef.current;
    if (!quoteMount || !chartMount) return undefined;

    mountWidget(quoteMount, QUOTE_SCRIPT, singleQuoteConfig, handleWidgetError);
    mountWidget(chartMount, CHART_SCRIPT, advancedChartConfig, handleWidgetError);

    let ready = false;
    function goLive() {
      if (ready || failed.current) return;
      ready = true;
      setUpdatedAt(formatUtcTime(new Date()));
      setStatus("live");
    }

    if (chartMount.querySelector("iframe")) goLive();

    const observer = new MutationObserver(() => {
      if (chartMount.querySelector("iframe")) {
        goLive();
        observer.disconnect();
      }
    });
    observer.observe(chartMount, { childList: true, subtree: true });

    const timeout = window.setTimeout(() => {
      if (!ready) setStatus("unavailable");
    }, 12_000);

    const interval = window.setInterval(() => {
      if (ready) setUpdatedAt(formatUtcTime(new Date()));
    }, UPDATE_INTERVAL_MS);

    return () => {
      observer.disconnect();
      window.clearTimeout(timeout);
      window.clearInterval(interval);
    };
  }, [handleWidgetError]);

  const live = status === "live";
  const chipLabel = live
    ? market.liveLabel
    : status === "unavailable"
      ? market.unavailableLabel
      : hero.illustrative;

  return (
    <>
      <div className="flex items-start justify-between gap-5 border-b border-cyan/10 px-1.5 pb-4 pt-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="mono text-[0.74rem] font-medium tracking-[0.16em] text-frost">
            {hero.ticker.pair}
          </span>
          <span
            className={`chip ${
              live
                ? "border-up/30 text-up"
                : "border-gold/20 text-gold/90"
            } text-[0.5rem]`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                live
                  ? "live-dot bg-up shadow-[0_0_10px_rgba(61,255,162,0.8)]"
                  : "bg-gold shadow-[0_0_10px_rgba(255,216,77,0.8)]"
              }`}
            />
            {chipLabel}
          </span>
        </div>

        <div className="hero-live-quote min-w-0 text-right">
          {live ? null : (
            <>
              <p className="font-display text-[1.75rem] font-semibold leading-none tracking-[-0.04em] text-frost tabular-nums sm:text-[2.1rem]">
                {hero.ticker.price}
              </p>
              <p className="mono mt-2 text-[0.56rem] tracking-[0.08em] text-dim uppercase">
                {hero.ticker.status}
              </p>
            </>
          )}
          <div
            ref={quoteMountRef}
            className={`hero-live-quote__mount ${
              live ? "" : "pointer-events-none absolute inset-0 opacity-0"
            }`}
          />
        </div>
      </div>

      <figure
        className="chart-shell hero-live-chart relative mt-4 overflow-hidden rounded-lg border border-cyan/10 bg-base/55"
        aria-label={live ? market.chartAlt : hero.chartAlt}
      >
        <div className="chart-grid absolute inset-0 opacity-80" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan/30 to-transparent" />

        {live ? null : (
          <div className="absolute inset-x-0 top-0 h-[250px] sm:h-[290px] lg:h-[300px]">
            <SampleGoldChart />
            <div className="hero-live-chart__placeholder mono absolute inset-x-0 bottom-2 text-center text-[0.6rem] tracking-[0.12em] text-dim uppercase">
              {status === "unavailable"
                ? "Live chart unavailable · sample shown"
                : market.loadingLabel}
            </div>
          </div>
        )}

        <div ref={chartMountRef} className="hero-live-chart__widget relative" />

        <figcaption className="relative flex flex-wrap items-center justify-between gap-2 border-t border-cyan/10 px-4 py-3 text-[0.64rem] text-dim sm:px-5">
          <span>
            {live
              ? `${hero.ticker.pair} spot · ${market.updatedLabel} ${updatedAt} ${market.timezone}`
              : hero.captionLeft}
          </span>
          <span className="mono text-[0.58rem] tracking-[0.08em] uppercase">
            {live ? (
              <>
                Data by{" "}
                <a
                  href={market.sourceUrl}
                  className="text-gold/80 underline underline-offset-2 hover:text-gold"
                  target="_blank"
                  rel="noopener nofollow"
                >
                  {market.source}
                </a>
              </>
            ) : (
              hero.captionRight
            )}
          </span>
        </figcaption>
      </figure>
    </>
  );
}
