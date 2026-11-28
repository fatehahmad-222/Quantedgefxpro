export const market = {
  symbol: "OANDA:XAUUSD",
  source: "TradingView",
  sourceUrl: "https://www.tradingview.com/",
  liveLabel: "Live",
  unavailableLabel: "Unavailable",
  updatedLabel: "Updated",
  timezone: "UTC",
  chartAlt: "Live XAUUSD candlestick chart powered by TradingView",
  loadingLabel: "Loading live XAUUSD chart…",
} as const;

export const singleQuoteConfig = {
  symbol: market.symbol,
  width: 350,
  locale: "en",
  colorTheme: "dark",
  isTransparent: false,
} as const;

export const advancedChartConfig = {
  autosize: true,
  symbol: market.symbol,
  interval: "15",
  timezone: "Etc/UTC",
  theme: "dark",
  style: "1",
  locale: "en",
  allow_symbol_change: false,
  calendar: false,
  hide_side_toolbar: true,
  details: false,
  hotlist: false,
  news: [],
  support_host: "https://www.tradingview.com",
} as const;
