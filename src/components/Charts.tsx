import React, { useState } from "react";
import { MandiPricePoint, RegionalCropStat, TenMonthForecastMonth } from "../types/krishi";

interface PriceTrendChartProps {
  series: MandiPricePoint[];
  unit?: string;
}

export const PriceTrendChart: React.FC<PriceTrendChartProps> = ({
  series,
  unit = "₹/Qtl",
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  if (!series.length) return null;

  const width = 680;
  const height = 250;
  const padL = 56;
  const padR = 20;
  const padT = 20;
  const padB = 34;

  const allVals = series.flatMap((d) => [d.minPrice, d.maxPrice, d.modalPrice]);
  const rawMin = Math.min(...allVals);
  const rawMax = Math.max(...allVals);
  const yMin = Math.max(0, Math.floor((rawMin * 0.88) / 100) * 100);
  const yMax = Math.ceil((rawMax * 1.08) / 100) * 100;
  const ySpan = Math.max(1, yMax - yMin);

  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const xPos = (i: number) =>
    padL + (series.length === 1 ? plotW / 2 : (i / (series.length - 1)) * plotW);
  const yPos = (val: number) => padT + plotH - ((val - yMin) / ySpan) * plotH;

  const upperPoints = series.map((d, i) => `${xPos(i)},${yPos(d.maxPrice)}`).join(" ");
  const lowerPoints = [...series]
    .reverse()
    .map((d, idx) => {
      const i = series.length - 1 - idx;
      return `${xPos(i)},${yPos(d.minPrice)}`;
    })
    .join(" ");

  const firstEstimatedIdx = series.findIndex((d) => d.isEstimated);
  const historicalPoints = series
    .filter((_, i) => firstEstimatedIdx === -1 || i <= firstEstimatedIdx)
    .map((d, i) => `${xPos(i)},${yPos(d.modalPrice)}`)
    .join(" ");

  const estimatedPoints =
    firstEstimatedIdx > 0
      ? series
          .slice(firstEstimatedIdx - 1)
          .map((d, idx) => `${xPos(firstEstimatedIdx - 1 + idx)},${yPos(d.modalPrice)}`)
          .join(" ")
      : "";

  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(yMin + ySpan * t));
  const active = hoveredIdx !== null ? series[hoveredIdx] : null;

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3 text-xs text-[#4A5D50] dark:text-[#9CB0A3]">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 h-0.5 bg-[#1B4D35] dark:bg-[#4ADE80] inline-block" />
            Historical Modal Price
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 h-0.5 border-t-2 border-dashed border-[#D99B26] inline-block" />
            Estimated Range (*)
          </span>
        </div>
        {active && (
          <div className="font-mono text-xs text-[#142018] dark:text-[#ECF2ED] tabular-nums">
            {active.month}: Modal ₹{active.modalPrice.toLocaleString("en-IN")} · Range ₹
            {active.minPrice.toLocaleString("en-IN")}–₹{active.maxPrice.toLocaleString("en-IN")}
          </div>
        )}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Mandi price trend chart"
      >
        {ticks.map((val) => {
          const y = yPos(val);
          return (
            <g key={val}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                stroke="currentColor"
                className="text-[#E2E6DC] dark:text-[#24382C]"
                strokeWidth="1"
              />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-[#5E7064] dark:fill-[#9CB0A3] text-[10px] font-mono tabular-nums"
              >
                ₹{val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val}
              </text>
            </g>
          );
        })}

        <polygon points={`${upperPoints} ${lowerPoints}`} fill="#2D7A4D" fillOpacity="0.14" />

        {firstEstimatedIdx > 0 && (
          <line
            x1={xPos(firstEstimatedIdx - 0.5)}
            y1={padT}
            x2={xPos(firstEstimatedIdx - 0.5)}
            y2={height - padB}
            stroke="#D99B26"
            strokeDasharray="3 3"
            strokeOpacity="0.6"
          />
        )}

        {historicalPoints && (
          <polyline
            fill="none"
            stroke="#2D7A4D"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={historicalPoints}
          />
        )}

        {estimatedPoints && (
          <polyline
            fill="none"
            stroke="#D99B26"
            strokeWidth="2.5"
            strokeDasharray="6 4"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={estimatedPoints}
          />
        )}

        {series.map((d, i) => {
          const cx = xPos(i);
          const cy = yPos(d.modalPrice);
          const isActive = hoveredIdx === i;
          return (
            <g
              key={d.month}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              <rect x={cx - 22} y={padT} width={44} height={plotH} fill="transparent" />
              <circle
                cx={cx}
                cy={cy}
                r={isActive ? 5.5 : 3.5}
                fill={d.isEstimated ? "#D99B26" : "#2D7A4D"}
                stroke="#FFFFFF"
                strokeWidth="2"
              />
              <text
                x={cx}
                y={height - 10}
                textAnchor="middle"
                className={`text-[11px] font-mono ${
                  d.isEstimated
                    ? "fill-[#D99B26] font-semibold"
                    : "fill-[#4A5D50] dark:fill-[#9CB0A3]"
                }`}
              >
                {d.month}
              </text>
            </g>
          );
        })}

        <text x={padL} y={12} className="fill-[#5E7064] dark:fill-[#9CB0A3] text-[10px] font-mono">
          {unit}
        </text>
      </svg>
    </div>
  );
};

interface TenMonthChartProps {
  months: TenMonthForecastMonth[];
  compareMonths?: TenMonthForecastMonth[];
  primaryLabel: string;
  compareLabel?: string;
  highlightHarvestIdx?: number;
  onSelectMonth?: (idx: number) => void;
  selectedIdx?: number;
}

export const TenMonthForecastChart: React.FC<TenMonthChartProps> = ({
  months,
  compareMonths,
  primaryLabel,
  compareLabel,
  highlightHarvestIdx,
  onSelectMonth,
  selectedIdx = 0,
}) => {
  if (!months.length) return null;

  const width = 720;
  const height = 270;
  const padL = 60;
  const padR = 24;
  const padT = 24;
  const padB = 36;

  const allVals = [
    ...months.flatMap((m) => [m.minPrice, m.maxPrice, m.modalPrice, m.historicalAvg]),
    ...(compareMonths ? compareMonths.map((m) => m.modalPrice) : []),
  ];
  const rawMin = Math.min(...allVals);
  const rawMax = Math.max(...allVals);
  const yMin = Math.max(0, Math.floor((rawMin * 0.88) / 100) * 100);
  const yMax = Math.ceil((rawMax * 1.08) / 100) * 100;
  const ySpan = Math.max(1, yMax - yMin);

  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const xPos = (i: number) => padL + (i / (months.length - 1)) * plotW;
  const yPos = (val: number) => padT + plotH - ((val - yMin) / ySpan) * plotH;

  const upper = months.map((m, i) => `${xPos(i)},${yPos(m.maxPrice)}`).join(" ");
  const lower = [...months]
    .reverse()
    .map((m, idx) => `${xPos(months.length - 1 - idx)},${yPos(m.minPrice)}`)
    .join(" ");
  const modalLine = months.map((m, i) => `${xPos(i)},${yPos(m.modalPrice)}`).join(" ");
  const histLine = months.map((m, i) => `${xPos(i)},${yPos(m.historicalAvg)}`).join(" ");
  const compLine = compareMonths
    ? compareMonths.map((m, i) => `${xPos(i)},${yPos(m.modalPrice)}`).join(" ")
    : "";

  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(yMin + ySpan * t));

  return (
    <div className="w-full space-y-3">
      <div className="flex flex-wrap items-center gap-4 text-xs text-[#4A5D50] dark:text-[#9CB0A3]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 h-0.5 bg-[#2D7A4D] inline-block" />
          {primaryLabel} (Est. Modal)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 bg-[#2D7A4D]/15 border border-[#2D7A4D]/40 inline-block rounded-xs" />
          Min–Max Uncertainty Band
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 h-0.5 border-t-2 border-dashed border-[#6B7280] inline-block" />
          5-Yr Historical Avg
        </span>
        {compareLabel && compLine && (
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 h-0.5 bg-[#D99B26] inline-block" />
            {compareLabel} (Compare Modal)
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="10-month crop price estimation chart"
      >
        {ticks.map((val) => {
          const y = yPos(val);
          return (
            <g key={val}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                stroke="currentColor"
                className="text-[#E2E6DC] dark:text-[#24382C]"
                strokeWidth="1"
              />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-[#5E7064] dark:fill-[#9CB0A3] text-[10px] font-mono tabular-nums"
              >
                ₹{val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val}
              </text>
            </g>
          );
        })}

        {highlightHarvestIdx !== undefined && highlightHarvestIdx >= 0 && (
          <rect
            x={xPos(highlightHarvestIdx) - 18}
            y={padT}
            width={36}
            height={plotH}
            fill="#D99B26"
            fillOpacity="0.12"
            rx="6"
          />
        )}

        <polygon points={`${upper} ${lower}`} fill="#2D7A4D" fillOpacity="0.14" />

        <polyline
          fill="none"
          stroke="#6B7280"
          strokeWidth="1.75"
          strokeDasharray="4 4"
          points={histLine}
        />

        {compLine && (
          <polyline
            fill="none"
            stroke="#D99B26"
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={compLine}
          />
        )}

        <polyline
          fill="none"
          stroke="#2D7A4D"
          strokeWidth="2.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={modalLine}
        />

        {months.map((m, i) => {
          const cx = xPos(i);
          const cy = yPos(m.modalPrice);
          const active = i === selectedIdx;
          return (
            <g
              key={m.monthLabel}
              onClick={() => onSelectMonth?.(i)}
              className="cursor-pointer"
            >
              <rect x={cx - 24} y={padT} width={48} height={plotH} fill="transparent" />
              <circle
                cx={cx}
                cy={cy}
                r={active ? 6 : 3.75}
                fill={active ? "#D99B26" : "#2D7A4D"}
                stroke="#FFFFFF"
                strokeWidth="2"
              />
              <text
                x={cx}
                y={height - 10}
                textAnchor="middle"
                className={`text-[10.5px] font-mono ${
                  active
                    ? "fill-[#D99B26] font-bold"
                    : "fill-[#4A5D50] dark:fill-[#9CB0A3]"
                }`}
              >
                {m.monthLabel}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

interface ArrivalsBarChartProps {
  series: MandiPricePoint[];
}

export const ArrivalsBarChart: React.FC<ArrivalsBarChartProps> = ({ series }) => {
  const maxArr = Math.max(...series.map((s) => s.arrivalsTonnes), 1);

  return (
    <div className="space-y-2.5">
      {series.map((pt) => {
        const pct = Math.round((pt.arrivalsTonnes / maxArr) * 100);
        return (
          <div key={pt.month} className="grid grid-cols-[44px_1fr_76px] items-center gap-3 text-xs">
            <span className="font-mono text-[#4A5D50] dark:text-[#9CB0A3] tabular-nums">
              {pt.month}
            </span>
            <div className="h-2.5 bg-[#EDF1E7] dark:bg-[#1B2B22] rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  pt.isEstimated ? "bg-[#D99B26]" : "bg-[#2D7A4D]"
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="font-mono text-right text-[#142018] dark:text-[#ECF2ED] tabular-nums">
              {pt.arrivalsTonnes.toLocaleString("en-IN")} t
            </span>
          </div>
        );
      })}
    </div>
  );
};

interface RegionalAcreageChartProps {
  stats: RegionalCropStat[];
}

export const RegionalAcreageChart: React.FC<RegionalAcreageChartProps> = ({ stats }) => {
  if (!stats.length) return null;
  const maxVal = Math.max(
    ...stats.map((s) => s.reportedPlantedAcres + s.reportedPlannedAcres),
    1
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4 text-xs text-[#4A5D50] dark:text-[#9CB0A3]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-[#1B4D35] dark:bg-[#3A965E] inline-block" />
          Already Planted (Reported Acres)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-[#D99B26] inline-block" />
          Planned to Plant (Reported Acres)
        </span>
      </div>

      <div className="space-y-3">
        {stats.map((row) => {
          const plantedPct = Math.round((row.reportedPlantedAcres / maxVal) * 100);
          const plannedPct = Math.round((row.reportedPlannedAcres / maxVal) * 100);
          return (
            <div key={row.id} className="space-y-1">
              <div className="flex items-center justify-between text-xs gap-2">
                <span className="font-medium text-[#142018] dark:text-[#ECF2ED] truncate">
                  {row.cropName} ·{" "}
                  <span className="text-[#5E7064] dark:text-[#9CB0A3]">
                    {row.taluk}, {row.district}
                  </span>
                </span>
                <span className="font-mono text-[#142018] dark:text-[#ECF2ED] tabular-nums shrink-0">
                  {row.reportedPlantedAcres} + {row.reportedPlannedAcres} ac
                </span>
              </div>
              <div className="h-3 bg-[#EDF1E7] dark:bg-[#1B2B22] rounded-md overflow-hidden flex">
                <div
                  className="bg-[#1B4D35] dark:bg-[#3A965E] h-full"
                  style={{ width: `${plantedPct}%` }}
                />
                <div
                  className="bg-[#D99B26] h-full"
                  style={{ width: `${plannedPct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
