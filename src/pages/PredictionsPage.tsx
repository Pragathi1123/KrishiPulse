import React, { useState } from "react";
import { AlertTriangle, ArrowDownRight, ArrowUpRight, Info, Minus } from "lucide-react";
import { useApp } from "../context/AppContext";
import { TenMonthForecastChart } from "../components/Charts";

export const PredictionsPage: React.FC = () => {
  const { tenMonthForecasts, getCropLabel, isOnline, t } = useApp();

  const [selectedCropId, setSelectedCropId] = useState(tenMonthForecasts[0]?.cropId || "tomato");
  const [compareCropId, setCompareCropId] = useState<string>("none");
  const [harvestMonthIdx, setHarvestMonthIdx] = useState<number>(2);
  const [selectedState, setSelectedState] = useState("All");

  const primaryForecast =
    tenMonthForecasts.find((f) => f.cropId === selectedCropId) || tenMonthForecasts[0];
  const compareForecast =
    compareCropId !== "none"
      ? tenMonthForecasts.find((f) => f.cropId === compareCropId)
      : undefined;

  const selectedMonthDetail =
    primaryForecast.months[harvestMonthIdx] || primaryForecast.months[0];

  const states = ["All", ...Array.from(new Set(tenMonthForecasts.map((f) => f.state)))];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#2D7A4D] dark:text-[#86EFAC]">
              {primaryForecast.source} · Updated {primaryForecast.lastUpdated} · Confidence:{" "}
              {primaryForecast.confidence}
            </p>
            <h2 className="text-xl sm:text-2xl font-display font-bold mt-0.5">
              {t("navPredictions")}
            </h2>
            <p className="text-sm text-[#4A5D50] dark:text-[#9CB0A3] mt-1 max-w-2xl">
              Explore 10-month statistical and seasonal price estimates across vegetables, fruits,
              spices, and grains. Tap any month on the chart to inspect min/max ranges.
            </p>
          </div>
          <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3] max-w-xs">
            {t("noPriceGuarantee")}
          </p>
        </div>

        {/* Selectors */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2 border-t border-[#E2E6DC] dark:border-[#24382C]">
          <div>
            <label className="block text-[11px] font-medium text-[#5E7064] dark:text-[#9CB0A3] mb-1">
              Crop / Vegetable / Fruit
            </label>
            <select
              value={selectedCropId}
              onChange={(e) => setSelectedCropId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[42px]"
            >
              {tenMonthForecasts
                .filter((f) => selectedState === "All" || f.state === selectedState)
                .map((f) => (
                  <option key={f.cropId} value={f.cropId}>
                    {getCropLabel(f.cropId)} ({f.category})
                  </option>
                ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#5E7064] dark:text-[#9CB0A3] mb-1">
              State Filter
            </label>
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[42px]"
            >
              {states.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#5E7064] dark:text-[#9CB0A3] mb-1">
              District & Mandi
            </label>
            <div className="px-3 py-2.5 rounded-xl border border-[#E2E6DC] dark:border-[#24382C] bg-[#F8F9F5] dark:bg-[#0D1611] text-xs font-medium min-h-[42px] flex items-center truncate">
              {primaryForecast.district} · {primaryForecast.mandiName}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#5E7064] dark:text-[#9CB0A3] mb-1">
              Expected Harvest Month
            </label>
            <select
              value={harvestMonthIdx}
              onChange={(e) => setHarvestMonthIdx(Number(e.target.value))}
              className="w-full px-3 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[42px]"
            >
              {primaryForecast.months.map((m, idx) => (
                <option key={m.monthLabel} value={idx}>
                  {m.monthLabel}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#5E7064] dark:text-[#9CB0A3] mb-1">
              Compare With Crop
            </label>
            <select
              value={compareCropId}
              onChange={(e) => setCompareCropId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[42px]"
            >
              <option value="none">No Comparison</option>
              {tenMonthForecasts
                .filter((f) => f.cropId !== selectedCropId)
                .map((f) => (
                  <option key={f.cropId} value={f.cropId}>
                    {getCropLabel(f.cropId)}
                  </option>
                ))}
            </select>
          </div>
        </div>
      </div>

      {!isOnline && (
        <div className="p-3.5 rounded-xl bg-[#FEF9E7] dark:bg-[#2F240A] border border-[#F3D999] dark:border-[#6B4E12] text-xs text-[#713F12] dark:text-[#FDE68A]">
          Offline Cached View: Displaying last synchronized demonstration forecast ({primaryForecast.lastUpdated}).
        </div>
      )}

      {primaryForecast.oversupplyWarning && (
        <div className="p-4 rounded-xl bg-[#FEF2F2] dark:bg-[#3A1616] border border-[#FECACA] dark:border-[#7F1D1D] text-sm text-[#991B1B] dark:text-[#FCA5A5] flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Potential Oversupply Watch</p>
            <p className="text-xs mt-0.5">{primaryForecast.oversupplyWarning}</p>
          </div>
        </div>
      )}

      {/* Main 10-Month Graph + Selected Month Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-4">
          <div>
            <h3 className="text-base font-display font-bold">
              10-Month Indicative Price Curve — {getCropLabel(primaryForecast.cropId)} (₹/Quintal)
            </h3>
            <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3]">
              Highlighted column shows your selected harvest month ({selectedMonthDetail.monthLabel})
            </p>
          </div>

          <TenMonthForecastChart
            months={primaryForecast.months}
            compareMonths={compareForecast?.months}
            primaryLabel={getCropLabel(primaryForecast.cropId)}
            compareLabel={compareForecast ? getCropLabel(compareForecast.cropId) : undefined}
            highlightHarvestIdx={harvestMonthIdx}
            selectedIdx={harvestMonthIdx}
            onSelectMonth={setHarvestMonthIdx}
          />
        </div>

        {/* Selected Month Snapshot + Supply-Demand */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#5E7064] dark:text-[#9CB0A3]">
                Selected Harvest Month
              </p>
              <span className="font-mono text-sm font-bold text-[#D99B26]">
                {selectedMonthDetail.monthLabel}
              </span>
            </div>

            <div>
              <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3]">Estimated Modal Price</p>
              <p className="text-2xl font-display font-bold font-mono tabular-nums mt-0.5">
                ₹{selectedMonthDetail.modalPrice.toLocaleString("en-IN")} / qtl
              </p>
              <p className="text-xs text-[#4A5D50] dark:text-[#9CB0A3] font-mono tabular-nums mt-1">
                Est. Band: ₹{selectedMonthDetail.minPrice.toLocaleString("en-IN")} – ₹
                {selectedMonthDetail.maxPrice.toLocaleString("en-IN")}
              </p>
              <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3] font-mono tabular-nums mt-0.5">
                5-Yr Historical Avg: ₹{selectedMonthDetail.historicalAvg.toLocaleString("en-IN")}
              </p>
            </div>

            <div className="pt-2 border-t border-[#E2E6DC] dark:border-[#24382C] flex items-center gap-2 text-xs">
              {selectedMonthDetail.trend === "up" ? (
                <ArrowUpRight className="w-4 h-4 text-[#15803D] dark:text-[#86EFAC]" />
              ) : selectedMonthDetail.trend === "down" ? (
                <ArrowDownRight className="w-4 h-4 text-[#B91C1C] dark:text-[#FCA5A5]" />
              ) : (
                <Minus className="w-4 h-4 text-[#5E7064]" />
              )}
              <span>{selectedMonthDetail.seasonalNote}</span>
            </div>
          </div>

          <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-5 space-y-2 text-xs">
            <h4 className="font-display font-bold text-sm">Supply–Demand Analysis</h4>
            <p className="text-[#4A5D50] dark:text-[#9CB0A3] leading-relaxed">
              {primaryForecast.supplyDemandAnalysis}
            </p>
            <p className="text-[#5E7064] dark:text-[#9CB0A3] pt-1 flex items-start gap-1.5">
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{t("demoDataBanner")}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Month-by-Month Interactive Table */}
      <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-3">
        <h3 className="text-base font-display font-bold">
          10-Month Breakdown — {getCropLabel(primaryForecast.cropId)}
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#E2E6DC] dark:border-[#24382C] text-left text-xs text-[#5E7064] dark:text-[#9CB0A3]">
                <th className="py-2 pr-3 font-medium">Month</th>
                <th className="py-2 px-3 font-medium text-right">Est. Min</th>
                <th className="py-2 px-3 font-medium text-right">Est. Modal</th>
                <th className="py-2 px-3 font-medium text-right">Est. Max</th>
                <th className="py-2 px-3 font-medium text-right">Historical Avg</th>
                <th className="py-2 pl-3 font-medium">Seasonal Driver</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF1E7] dark:divide-[#1F3126]">
              {primaryForecast.months.map((m, idx) => (
                <tr
                  key={m.monthLabel}
                  onClick={() => setHarvestMonthIdx(idx)}
                  className={`cursor-pointer transition-colors ${
                    idx === harvestMonthIdx
                      ? "bg-[#F1F4EC] dark:bg-[#1B2B22]"
                      : "hover:bg-[#F8F9F5] dark:hover:bg-[#192820]"
                  }`}
                >
                  <td className="py-2.5 pr-3 font-mono text-xs font-semibold">{m.monthLabel}</td>
                  <td className="py-2.5 px-3 text-right font-mono text-xs tabular-nums">
                    ₹{m.minPrice.toLocaleString("en-IN")}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-xs font-bold tabular-nums text-[#1B4D35] dark:text-[#86EFAC]">
                    ₹{m.modalPrice.toLocaleString("en-IN")}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-xs tabular-nums">
                    ₹{m.maxPrice.toLocaleString("en-IN")}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-xs tabular-nums text-[#5E7064] dark:text-[#9CB0A3]">
                    ₹{m.historicalAvg.toLocaleString("en-IN")}
                  </td>
                  <td className="py-2.5 pl-3 text-xs text-[#4A5D50] dark:text-[#9CB0A3]">
                    {m.seasonalNote}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
