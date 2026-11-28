type Candle = {
  open: number;
  close: number;
  high: number;
  low: number;
};

const candles: Candle[] = (() => {
  const values: Candle[] = [];
  let previous = 4388.6;

  for (let index = 0; index < 34; index += 1) {
    const wave =
      Math.sin(index * 0.7) * 3.4 +
      Math.cos(index * 0.29) * 1.7 +
      Math.sin(index * 1.9) * 0.7;
    const close = 4388.6 + index * 0.42 + wave;
    const open = previous;
    values.push({
      open,
      close,
      high: Math.max(open, close) + 1.1 + Math.abs(Math.sin(index * 1.3)) * 1.25,
      low: Math.min(open, close) - 1.0 - Math.abs(Math.cos(index * 0.8)) * 1.2,
    });
    previous = close;
  }

  values[values.length - 1].close = 4400;
  return values;
})();

const allValues = candles.flatMap((candle) => [candle.high, candle.low]);
const minPrice = Math.min(...allValues) - 0.8;
const maxPrice = Math.max(...allValues) + 0.8;
const chartLeft = 28;
const chartRight = 618;
const chartTop = 18;
const chartBottom = 286;
const step = (chartRight - chartLeft) / candles.length;
const candleWidth = Math.min(8, step * 0.54);

function priceToY(price: number): number {
  return chartBottom - ((price - minPrice) / (maxPrice - minPrice)) * (chartBottom - chartTop);
}

function xFor(index: number): number {
  return chartLeft + index * step + step / 2;
}

const movingAverage = candles.map((_, index) => {
  const window = candles.slice(Math.max(0, index - 4), index + 1);
  return window.reduce((sum, candle) => sum + candle.close, 0) / window.length;
});

const averagePoints = movingAverage
  .map((value, index) => `${xFor(index)},${priceToY(value)}`)
  .join(" ");

const areaPath = `M ${xFor(0)} ${chartBottom} L ${movingAverage
  .map((value, index) => `${xFor(index)} ${priceToY(value)}`)
  .join(" L ")} L ${xFor(movingAverage.length - 1)} ${chartBottom} Z`;

export function SampleGoldChart() {
  return (
    <svg
      viewBox="0 0 640 320"
      className="relative h-full w-full"
      aria-hidden="true"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="sample-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#00e5ff" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#00e5ff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="sample-line" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#00e5ff" stopOpacity="0.25" />
          <stop offset="70%" stopColor="#00e5ff" />
          <stop offset="100%" stopColor="#ffd84d" />
        </linearGradient>
      </defs>

      {[0.2, 0.4, 0.6, 0.8].map((ratio) => {
        const y = chartTop + (chartBottom - chartTop) * ratio;
        return (
          <line
            key={ratio}
            x1={chartLeft}
            x2={chartRight}
            y1={y}
            y2={y}
            stroke="#00e5ff"
            strokeOpacity="0.08"
            strokeDasharray="3 7"
          />
        );
      })}

      <path d={areaPath} fill="url(#sample-area)" />

      {candles.map((candle, index) => {
        const x = xFor(index);
        const up = candle.close >= candle.open;
        const color = up ? "#3dffa2" : "#ff3d7f";
        return (
          <g key={index} opacity={index === candles.length - 1 ? 1 : 0.82}>
            <line
              x1={x}
              x2={x}
              y1={priceToY(candle.high)}
              y2={priceToY(candle.low)}
              stroke={color}
              strokeWidth="1"
              strokeOpacity="0.8"
            />
            <rect
              x={x - candleWidth / 2}
              y={Math.min(priceToY(candle.open), priceToY(candle.close))}
              width={candleWidth}
              height={Math.max(1.5, Math.abs(priceToY(candle.close) - priceToY(candle.open)))}
              rx="1"
              fill={up ? "#0b2b24" : "#301020"}
              stroke={color}
              strokeWidth="1.1"
            />
          </g>
        );
      })}

      <polyline
        points={averagePoints}
        fill="none"
        stroke="url(#sample-line)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <text
        x={chartLeft + 4}
        y={310}
        fill="#93a8b8"
        fillOpacity="0.55"
        fontFamily="monospace"
        fontSize="9"
        letterSpacing="2"
      >
        SAMPLE SERIES
      </text>
      <text
        x={chartRight}
        y={310}
        fill="#ffd84d"
        fillOpacity="0.55"
        fontFamily="monospace"
        fontSize="9"
        letterSpacing="2"
        textAnchor="end"
      >
        ILLUSTRATIVE
      </text>
    </svg>
  );
}
