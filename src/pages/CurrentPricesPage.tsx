import React, { useMemo, useState } from "react";
import { ArrowUpDown, Bell, BellRing, Bookmark, Compass, Search, Tag } from "lucide-react";
import { useApp } from "../context/AppContext";
import { CommodityCategory, CurrentPriceRow } from "../types/krishi";

const CATEGORIES: Array<"All" | CommodityCategory> = [
  "All",
  "Vegetable",
  "Fruit",
  "Spice",
  "Grain & Pulse",
];

export const CurrentPricesPage: React.FC = () => {
  const {
    currentPrices,
    savedCropIds,
    toggleSavedCrop,
    priceAlerts,
    addPriceAlert,
    openExploreMandi,
    navigate,
    getCropLabel,
    t,
  } = useApp();

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"All" | CommodityCategory>("All");
  const [districtFilter, setDistrictFilter] = useState("All");
  const [mandiFilter, setMandiFilter] = useState("All");
  const [sortBy, setSortBy] = useState<"modal_desc" | "modal_asc" | "arrivals_desc" | "crop_asc">(
    "modal_desc"
  );
  const [alertTargetRow, setAlertTargetRow] = useState<CurrentPriceRow | null>(null);
  const [targetPriceInput, setTargetPriceInput] = useState("");
  const [alertSavedToast, setAlertSavedToast] = useState<string | null>(null);

  const districts = useMemo(
    () => ["All", ...Array.from(new Set(currentPrices.map((p) => p.district)))],
    [currentPrices]
  );

  const mandis = useMemo(
    () => [
      "All",
      ...Array.from(
        new Set(
          currentPrices
            .filter((p) => districtFilter === "All" || p.district === districtFilter)
            .map((p) => p.mandiName)
        )
      ),
    ],
    [currentPrices, districtFilter]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = currentPrices.filter((row) => {
      if (category !== "All" && row.category !== category) return false;
      if (districtFilter !== "All" && row.district !== districtFilter) return false;
      if (mandiFilter !== "All" && row.mandiName !== mandiFilter) return false;
      if (q) {
        const localName = getCropLabel(row.cropId).toLowerCase();
        const matches =
          row.cropName.toLowerCase().includes(q) ||
          localName.includes(q) ||
          row.mandiName.toLowerCase().includes(q) ||
          row.district.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "modal_desc") return b.modalPrice - a.modalPrice;
      if (sortBy === "modal_asc") return a.modalPrice - b.modalPrice;
      if (sortBy === "arrivals_desc") return b.arrivalsTonnes - a.arrivalsTonnes;
      return a.cropName.localeCompare(b.cropName);
    });
  }, [currentPrices, category, districtFilter, mandiFilter, query, sortBy, getCropLabel]);

  const handleCreateAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertTargetRow) return;
    const priceNum = Number(targetPriceInput);
    if (!Number.isFinite(priceNum) || priceNum <= 0) return;

    addPriceAlert({
      cropId: alertTargetRow.cropId,
      cropName: alertTargetRow.cropName,
      mandiName: alertTargetRow.mandiName,
      targetPrice: priceNum,
      unit: alertTargetRow.unit,
    });
    setAlertSavedToast(
      `Alert saved for ${alertTargetRow.cropName} at ${alertTargetRow.mandiName} (₹${priceNum.toLocaleString(
        "en-IN"
      )}/qtl)`
    );
    setAlertTargetRow(null);
    setTargetPriceInput("");
    setTimeout(() => setAlertSavedToast(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#2D7A4D] dark:text-[#86EFAC]">
            {t("demoDataBanner")}
          </p>
          <h2 className="text-xl sm:text-2xl font-display font-bold text-[#142018] dark:text-[#ECF2ED] mt-0.5 flex items-center gap-2">
            <Tag className="w-5 h-5 text-[#2D7A4D] dark:text-[#86EFAC]" />
            <span>{t("navCurrentPrices")}</span>
          </h2>
          <p className="text-sm text-[#4A5D50] dark:text-[#9CB0A3] mt-1">
            Daily minimum, maximum, and modal mandi prices across vegetables, fruits, spices, and
            grains.
          </p>
        </div>

        <button
          onClick={() => navigate("exploreMandis")}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B4D35] hover:bg-[#143D29] text-white text-xs font-semibold cursor-pointer min-h-[44px] shrink-0"
        >
          <Compass className="w-4 h-4" />
          <span>{t("compareMarkets")}</span>
        </button>
      </div>

      {alertSavedToast && (
        <div className="p-3.5 rounded-xl bg-[#F0FDF4] dark:bg-[#163322] border border-[#BBF7D0] dark:border-[#245C3A] text-xs font-medium text-[#166534] dark:text-[#86EFAC] flex items-center justify-between gap-2">
          <span>{alertSavedToast}</span>
          <button
            onClick={() => navigate("farm")}
            className="underline font-semibold cursor-pointer"
          >
            Manage Alerts
          </button>
        </div>
      )}

      {/* Search & Filters */}
      <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-5 space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer min-h-[38px] ${
                category === cat
                  ? "bg-[#1B4D35] text-white"
                  : "bg-[#F8F9F5] dark:bg-[#0D1611] text-[#4A5D50] dark:text-[#9CB0A3] border border-[#E2E6DC] dark:border-[#24382C]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#5E7064] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search crop, vegetable, fruit, mandi..."
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
            />
          </div>

          <select
            value={districtFilter}
            onChange={(e) => {
              setDistrictFilter(e.target.value);
              setMandiFilter("All");
            }}
            aria-label="Filter by district"
            className="px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
          >
            {districts.map((d) => (
              <option key={d} value={d}>
                {d === "All" ? "All Districts" : d}
              </option>
            ))}
          </select>

          <select
            value={mandiFilter}
            onChange={(e) => setMandiFilter(e.target.value)}
            aria-label="Filter by mandi"
            className="px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
          >
            {mandis.map((m) => (
              <option key={m} value={m}>
                {m === "All" ? "All Mandis" : m}
              </option>
            ))}
          </select>

          <div className="relative flex items-center">
            <ArrowUpDown className="w-4 h-4 text-[#5E7064] absolute left-3.5 pointer-events-none" />
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as "modal_desc" | "modal_asc" | "arrivals_desc" | "crop_asc"
                )
              }
              aria-label="Sort prices"
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
            >
              <option value="modal_desc">Highest Modal Price</option>
              <option value="modal_asc">Lowest Modal Price</option>
              <option value="arrivals_desc">Highest Arrivals</option>
              <option value="crop_asc">Crop Name (A–Z)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#E2E6DC] dark:border-[#24382C] bg-[#F8F9F5] dark:bg-[#0D1611] text-left text-xs text-[#5E7064] dark:text-[#9CB0A3]">
                <th className="py-3 pl-5 pr-3 font-semibold">Crop / Commodity</th>
                <th className="py-3 px-3 font-semibold">Mandi & District</th>
                <th className="py-3 px-3 font-semibold text-right">Min–Max Range</th>
                <th className="py-3 px-3 font-semibold text-right">Modal Price</th>
                <th className="py-3 px-3 font-semibold text-right">Arrivals</th>
                <th className="py-3 px-3 font-semibold">Updated</th>
                <th className="py-3 pl-3 pr-5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF1E7] dark:divide-[#24382C]">
              {filtered.map((row) => {
                const isSaved = savedCropIds.includes(row.cropId);
                const hasAlert = priceAlerts.some(
                  (a) => a.cropId === row.cropId && a.mandiName === row.mandiName
                );
                return (
                  <tr
                    key={row.id}
                    className="hover:bg-[#F8F9F5]/70 dark:hover:bg-[#1B2B22]/60 transition-colors"
                  >
                    <td className="py-3.5 pl-5 pr-3">
                      <p className="font-semibold text-[#142018] dark:text-[#ECF2ED]">
                        {getCropLabel(row.cropId)}
                      </p>
                      <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3]">
                        {row.cropName} · {row.category}
                      </p>
                    </td>
                    <td className="py-3.5 px-3">
                      <button
                        onClick={() => openExploreMandi(row.mandiId)}
                        className="text-left hover:underline cursor-pointer"
                      >
                        <p className="font-medium text-[#1B4D35] dark:text-[#86EFAC]">
                          {row.mandiName}
                        </p>
                        <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3]">
                          {row.district}, {row.state}
                        </p>
                      </button>
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-xs tabular-nums text-[#4A5D50] dark:text-[#9CB0A3]">
                      ₹{row.minPrice.toLocaleString("en-IN")} – ₹
                      {row.maxPrice.toLocaleString("en-IN")}
                    </td>
                    <td className="py-3.5 px-3 text-right">
                      <p className="font-mono font-bold text-base tabular-nums text-[#142018] dark:text-[#ECF2ED]">
                        ₹{row.modalPrice.toLocaleString("en-IN")}
                      </p>
                      <p className="text-[11px] text-[#5E7064] dark:text-[#9CB0A3]">{row.unit}</p>
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-xs tabular-nums">
                      {row.arrivalsTonnes.toLocaleString("en-IN")} t
                    </td>
                    <td className="py-3.5 px-3 text-xs tabular-nums text-[#5E7064] dark:text-[#9CB0A3]">
                      <p>{row.marketDate}</p>
                      <p className="text-[11px]">{row.lastUpdatedTime}</p>
                    </td>
                    <td className="py-3.5 pl-3 pr-5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => toggleSavedCrop(row.cropId)}
                          title={isSaved ? "Remove from saved crops" : "Save crop"}
                          className={`p-2 rounded-lg border cursor-pointer ${
                            isSaved
                              ? "bg-[#EDF1E7] dark:bg-[#243B2E] border-[#2D7A4D] text-[#1B4D35] dark:text-[#86EFAC]"
                              : "border-[#D4DBD0] dark:border-[#2C4235] text-[#5E7064] dark:text-[#9CB0A3]"
                          }`}
                        >
                          <Bookmark className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setAlertTargetRow(row);
                            setTargetPriceInput(String(Math.round(row.modalPrice * 1.1)));
                          }}
                          title="Set price alert"
                          className={`p-2 rounded-lg border cursor-pointer ${
                            hasAlert
                              ? "bg-[#FEF9E7] dark:bg-[#2F240A] border-[#D99B26] text-[#B45309] dark:text-[#FDE68A]"
                              : "border-[#D4DBD0] dark:border-[#2C4235] text-[#5E7064] dark:text-[#9CB0A3]"
                          }`}
                        >
                          {hasAlert ? (
                            <BellRing className="w-4 h-4" />
                          ) : (
                            <Bell className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <p className="p-8 text-center text-sm text-[#5E7064] dark:text-[#9CB0A3]">
            No mandi prices match the selected filters. Try clearing your search.
          </p>
        )}
      </div>

      {/* Mobile Card List */}
      <div className="grid grid-cols-1 gap-3 md:hidden">
        {filtered.map((row) => {
          const isSaved = savedCropIds.includes(row.cropId);
          return (
            <div
              key={row.id}
              className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3]">
                    {row.category} · {row.marketDate} ({row.lastUpdatedTime})
                  </p>
                  <h3 className="text-base font-display font-bold text-[#142018] dark:text-[#ECF2ED]">
                    {getCropLabel(row.cropId)} ({row.cropName})
                  </h3>
                  <button
                    onClick={() => openExploreMandi(row.mandiId)}
                    className="text-xs font-medium text-[#1B4D35] dark:text-[#86EFAC] underline mt-0.5 text-left cursor-pointer"
                  >
                    {row.mandiName} · {row.district}
                  </button>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-lg font-mono font-bold tabular-nums text-[#142018] dark:text-[#ECF2ED]">
                    ₹{row.modalPrice.toLocaleString("en-IN")}
                  </p>
                  <p className="text-[11px] text-[#5E7064] dark:text-[#9CB0A3]">{row.unit}</p>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-[#4A5D50] dark:text-[#9CB0A3] pt-2 border-t border-[#EDF1E7] dark:border-[#24382C] tabular-nums">
                <span>
                  Range ₹{row.minPrice.toLocaleString("en-IN")}–₹
                  {row.maxPrice.toLocaleString("en-IN")}
                </span>
                <span>Arrivals: {row.arrivalsTonnes} t</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleSavedCrop(row.cropId)}
                  className={`flex-1 py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer min-h-[40px] ${
                    isSaved
                      ? "bg-[#EDF1E7] dark:bg-[#243B2E] border-[#2D7A4D] text-[#1B4D35] dark:text-[#86EFAC]"
                      : "border-[#D4DBD0] dark:border-[#2C4235] text-[#4A5D50] dark:text-[#9CB0A3]"
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>{isSaved ? "Saved Crop" : "Save Crop"}</span>
                </button>
                <button
                  onClick={() => {
                    setAlertTargetRow(row);
                    setTargetPriceInput(String(Math.round(row.modalPrice * 1.1)));
                  }}
                  className="flex-1 py-2 px-3 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer min-h-[40px]"
                >
                  <Bell className="w-3.5 h-3.5 text-[#D99B26]" />
                  <span>Price Alert</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Price Alert Modal */}
      {alertTargetRow && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateAlert}
            className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <h3 className="text-lg font-display font-bold text-[#142018] dark:text-[#ECF2ED]">
              Set Price Alert Subscription
            </h3>
            <p className="text-xs text-[#4A5D50] dark:text-[#9CB0A3]">
              Notify me when <strong>{alertTargetRow.cropName}</strong> at{" "}
              <strong>{alertTargetRow.mandiName}</strong> reaches:
            </p>
            <div>
              <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                Target Modal Price ({alertTargetRow.unit})
              </label>
              <input
                type="number"
                required
                min="100"
                value={targetPriceInput}
                onChange={(e) => setTargetPriceInput(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
              />
              <p className="text-[11px] text-[#5E7064] dark:text-[#9CB0A3] mt-1 tabular-nums">
                Current modal price: ₹{alertTargetRow.modalPrice.toLocaleString("en-IN")} / qtl
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAlertTargetRow(null)}
                className="px-4 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] text-sm font-medium cursor-pointer"
              >
                {t("cancel")}
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#1B4D35] text-white text-sm font-semibold cursor-pointer"
              >
                Save Alert
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
