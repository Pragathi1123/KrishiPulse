import React, { useEffect, useMemo, useState } from "react";
import { Bookmark, Compass, Info, Scale, Search, Store } from "lucide-react";
import { PriceTrendChart } from "../components/Charts";
import { useApp } from "../context/AppContext";

export const ExploreMandisPage: React.FC = () => {
  const {
    mandiDirectory,
    currentPrices,
    marketDatasets,
    favouriteMandiIds,
    toggleFavouriteMandi,
    selectedMandiIdForExplore,
    getCropLabel,
    t,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedState, setSelectedState] = useState("All");
  const [selectedMandiId, setSelectedMandiId] = useState(
    selectedMandiIdForExplore || mandiDirectory[0]?.id || "mandi-kolar"
  );

  // Market comparison crop selector
  const comparableCrops = useMemo(() => {
    const counts = new Map<string, { cropId: string; cropName: string; count: number }>();
    currentPrices.forEach((p) => {
      const existing = counts.get(p.cropId);
      counts.set(p.cropId, {
        cropId: p.cropId,
        cropName: p.cropName,
        count: (existing?.count || 0) + 1,
      });
    });
    return Array.from(counts.values());
  }, [currentPrices]);

  const [compareCropId, setCompareCropId] = useState("tomato");
  // Farmer-editable net selling cost assumptions (estimates only)
  const [freightPerQtl, setFreightPerQtl] = useState("120");
  const [loadingPerQtl, setLoadingPerQtl] = useState("45");
  const [commissionPct, setCommissionPct] = useState("2");
  const [quantityQtl, setQuantityQtl] = useState("20");

  useEffect(() => {
    if (selectedMandiIdForExplore) {
      setSelectedMandiId(selectedMandiIdForExplore);
    }
  }, [selectedMandiIdForExplore]);

  const states = useMemo(
    () => ["All", ...Array.from(new Set(mandiDirectory.map((m) => m.state)))],
    [mandiDirectory]
  );

  const filteredMandis = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return mandiDirectory.filter((m) => {
      if (selectedState !== "All" && m.state !== selectedState) return false;
      if (
        q &&
        !m.name.toLowerCase().includes(q) &&
        !m.district.toLowerCase().includes(q) &&
        !m.state.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [mandiDirectory, selectedState, searchQuery]);

  const selectedMandi =
    mandiDirectory.find((m) => m.id === selectedMandiId) ||
    filteredMandis[0] ||
    mandiDirectory[0];

  const mandiCommodities = useMemo(
    () => currentPrices.filter((p) => p.mandiId === selectedMandi?.id),
    [currentPrices, selectedMandi]
  );

  const matchedDataset = useMemo(() => {
    const firstCropId = mandiCommodities[0]?.cropId;
    return (
      marketDatasets.find((d) => d.cropId === firstCropId) ||
      marketDatasets.find((d) => d.state === selectedMandi?.state) ||
      marketDatasets[0]
    );
  }, [marketDatasets, mandiCommodities, selectedMandi]);

  const comparisonRows = useMemo(() => {
    const rows = currentPrices
      .filter((p) => p.cropId === compareCropId)
      .sort((a, b) => b.modalPrice - a.modalPrice);
    return rows.slice(0, 3);
  }, [currentPrices, compareCropId]);

  const highestModal = comparisonRows[0]?.modalPrice || 0;
  const isFav = selectedMandi ? favouriteMandiIds.includes(selectedMandi.id) : false;

  return (
    <div className="space-y-6">
      {/* Header & Mandi Search */}
      <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#2D7A4D] dark:text-[#86EFAC]">
              {t("demoDataBanner")}
            </p>
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[#142018] dark:text-[#ECF2ED] mt-0.5 flex items-center gap-2">
              <Compass className="w-5 h-5 text-[#2D7A4D] dark:text-[#86EFAC]" />
              <span>{t("navExploreMandis")}</span>
            </h2>
            <p className="text-sm text-[#4A5D50] dark:text-[#9CB0A3] mt-1">
              Inspect commodity prices in any regional mandi across India and compare markets side
              by side.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#5E7064] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search mandi or district..."
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
            />
          </div>

          <select
            value={selectedState}
            onChange={(e) => setSelectedState(e.target.value)}
            aria-label="Filter by state"
            className="px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
          >
            {states.map((s) => (
              <option key={s} value={s}>
                {s === "All" ? "All States" : s}
              </option>
            ))}
          </select>

          <select
            value={selectedMandi?.id || ""}
            onChange={(e) => setSelectedMandiId(e.target.value)}
            aria-label="Select mandi"
            className="px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
          >
            {filteredMandis.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.district})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Selected Mandi Details + Historical Trend */}
      {selectedMandi && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3] flex items-center gap-1.5">
                  <Store className="w-3.5 h-3.5 text-[#2D7A4D]" />
                  <span>
                    {selectedMandi.district}, {selectedMandi.state}
                  </span>
                </p>
                <h3 className="text-lg font-display font-bold text-[#142018] dark:text-[#ECF2ED] mt-1">
                  {selectedMandi.name}
                </h3>
                <p className="text-xs text-[#4A5D50] dark:text-[#9CB0A3] mt-1">
                  {selectedMandi.address}
                </p>
              </div>
              <button
                onClick={() => toggleFavouriteMandi(selectedMandi.id)}
                className={`px-3 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0 ${
                  isFav
                    ? "bg-[#EDF1E7] dark:bg-[#243B2E] border-[#2D7A4D] text-[#1B4D35] dark:text-[#86EFAC]"
                    : "border-[#D4DBD0] dark:border-[#2C4235] text-[#4A5D50] dark:text-[#9CB0A3]"
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>{isFav ? "Saved" : "Save"}</span>
              </button>
            </div>

            <div className="pt-3 border-t border-[#EDF1E7] dark:border-[#24382C] space-y-2">
              <p className="text-xs font-semibold text-[#142018] dark:text-[#ECF2ED]">
                Major Commodities Traded
              </p>
              <p className="text-xs text-[#4A5D50] dark:text-[#9CB0A3]">
                {selectedMandi.supportedCommodities.join(" · ")}
              </p>
            </div>

            <div className="pt-3 border-t border-[#EDF1E7] dark:border-[#24382C] space-y-2.5">
              <p className="text-xs font-semibold text-[#142018] dark:text-[#ECF2ED]">
                Current Snapshot Rates at {selectedMandi.district}
              </p>
              {mandiCommodities.length === 0 ? (
                <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3]">
                  No snapshot rows recorded today for this sub-yard; see regional trend chart.
                </p>
              ) : (
                <div className="space-y-2">
                  {mandiCommodities.map((row) => (
                    <div
                      key={row.id}
                      className="p-3 rounded-xl bg-[#F8F9F5] dark:bg-[#0D1611] border border-[#E2E6DC] dark:border-[#24382C] flex items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#142018] dark:text-[#ECF2ED]">
                          {getCropLabel(row.cropId)} ({row.cropName})
                        </p>
                        <p className="text-[#5E7064] dark:text-[#9CB0A3] tabular-nums">
                          Min ₹{row.minPrice.toLocaleString("en-IN")} · Max ₹
                          {row.maxPrice.toLocaleString("en-IN")} · Arrivals {row.arrivalsTonnes} t
                        </p>
                      </div>
                      <p className="font-mono font-bold text-sm tabular-nums text-[#1B4D35] dark:text-[#86EFAC] shrink-0">
                        ₹{row.modalPrice.toLocaleString("en-IN")}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-4">
            <div>
              <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3]">
                {matchedDataset.source} · Updated {matchedDataset.lastUpdated}
              </p>
              <h3 className="text-lg font-display font-bold text-[#142018] dark:text-[#ECF2ED] mt-0.5">
                Historical & Near-Term Price Pattern — {getCropLabel(matchedDataset.cropId)} (
                {matchedDataset.mandiName})
              </h3>
            </div>
            <PriceTrendChart series={matchedDataset.series} unit={matchedDataset.unit} />
          </div>
        </div>
      )}

      {/* Compare Markets Side-by-Side Section */}
      <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-display font-bold text-[#142018] dark:text-[#ECF2ED] flex items-center gap-2">
              <Scale className="w-5 h-5 text-[#D99B26]" />
              <span>{t("compareMarkets")} Across Mandis</span>
            </h3>
            <p className="text-xs text-[#4A5D50] dark:text-[#9CB0A3] mt-0.5">
              Compare the same commodity side-by-side across up to 3 mandis to weigh gross modal
              rates against transport distance.
            </p>
          </div>

          <select
            value={compareCropId}
            onChange={(e) => setCompareCropId(e.target.value)}
            aria-label="Select commodity to compare across mandis"
            className="px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
          >
            {comparableCrops.map((c) => (
              <option key={c.cropId} value={c.cropId}>
                {getCropLabel(c.cropId)} ({c.cropName})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {comparisonRows.map((row) => {
            const isTop = row.modalPrice === highestModal && comparisonRows.length > 1;
            return (
              <div
                key={row.id}
                className={`p-5 rounded-2xl border space-y-3 ${
                  isTop
                    ? "bg-[#F0FDF4] dark:bg-[#163322] border-[#2D7A4D]"
                    : "bg-[#F8F9F5] dark:bg-[#0D1611] border-[#E2E6DC] dark:border-[#24382C]"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3]">
                      {row.district}, {row.state}
                    </p>
                    <h4 className="font-display font-bold text-sm text-[#142018] dark:text-[#ECF2ED] mt-0.5">
                      {row.mandiName}
                    </h4>
                  </div>
                  {isTop && (
                    <span className="text-[11px] font-semibold text-[#15803D] dark:text-[#86EFAC] shrink-0">
                      Highest Modal
                    </span>
                  )}
                </div>

                <div>
                  <p className="text-2xl font-mono font-bold tabular-nums text-[#142018] dark:text-[#ECF2ED]">
                    ₹{row.modalPrice.toLocaleString("en-IN")}
                  </p>
                  <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3] tabular-nums">
                    Min ₹{row.minPrice.toLocaleString("en-IN")} – Max ₹
                    {row.maxPrice.toLocaleString("en-IN")} {row.unit}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#E2E6DC] dark:border-[#24382C] text-xs text-[#4A5D50] dark:text-[#9CB0A3] flex items-center justify-between tabular-nums">
                  <span>Arrivals: {row.arrivalsTonnes} t</span>
                  <span>{row.marketDate}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Farmer-Editable Net Selling Cost Estimator */}
        <div className="p-5 rounded-2xl bg-[#F8F9F5] dark:bg-[#0D1611] border border-[#E2E6DC] dark:border-[#24382C] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-display font-bold text-sm">{t("netSellingEstimator")}</h4>
              <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3]">
                Adjust your own transport, loading, and commission estimates to see approximate net
                realization. Highest modal rate does not always mean highest net earnings.
              </p>
            </div>
            <span className="text-[11px] font-medium text-[#713F12] dark:text-[#FDE68A]">
              Farmer-editable estimate
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <label className="space-y-1">
              <span className="text-[#4A5D50] dark:text-[#9CB0A3]">Quantity (Quintals)</span>
              <input
                type="number"
                min="1"
                value={quantityQtl}
                onChange={(e) => setQuantityQtl(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#142019] font-mono"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[#4A5D50] dark:text-[#9CB0A3]">Freight (₹ / qtl)</span>
              <input
                type="number"
                min="0"
                value={freightPerQtl}
                onChange={(e) => setFreightPerQtl(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#142019] font-mono"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[#4A5D50] dark:text-[#9CB0A3]">Loading / Handling (₹ / qtl)</span>
              <input
                type="number"
                min="0"
                value={loadingPerQtl}
                onChange={(e) => setLoadingPerQtl(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#142019] font-mono"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[#4A5D50] dark:text-[#9CB0A3]">Commission / Fee (%)</span>
              <input
                type="number"
                step="0.5"
                min="0"
                value={commissionPct}
                onChange={(e) => setCommissionPct(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#142019] font-mono"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            {comparisonRows.map((row) => {
              const freight = Math.max(0, Number(freightPerQtl) || 0);
              const loading = Math.max(0, Number(loadingPerQtl) || 0);
              const comm = Math.max(0, Math.min(25, Number(commissionPct) || 0));
              const qty = Math.max(1, Number(quantityQtl) || 1);
              const netPerQtl = Math.round(row.modalPrice * (1 - comm / 100) - freight - loading);
              const totalNet = netPerQtl * qty;
              return (
                <div
                  key={`net-${row.id}`}
                  className="p-3.5 rounded-xl bg-white dark:bg-[#142019] border border-[#E2E6DC] dark:border-[#24382C] space-y-1"
                >
                  <p className="font-semibold truncate">{row.mandiName}</p>
                  <p className="font-mono font-bold text-sm text-[#1B4D35] dark:text-[#86EFAC] tabular-nums">
                    Est. Net: ₹{netPerQtl.toLocaleString("en-IN")} / qtl
                  </p>
                  <p className="text-[#5E7064] dark:text-[#9CB0A3] tabular-nums">
                    For {qty} qtl: ₹{totalNet.toLocaleString("en-IN")}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#FEF9E7] dark:bg-[#2F240A] border border-[#F3D999] dark:border-[#6B4E12] text-xs text-[#713F12] dark:text-[#FDE68A] flex items-start gap-2.5">
          <Info className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            <strong>Before choosing a distant mandi:</strong> Factor in vehicle freight per quintal,
            crate loading/unloading charges, APMC commission fees, and quality grading differences
            between yards.
          </span>
        </div>
      </div>
    </div>
  );
};
