import React, { useMemo, useState } from "react";
import { ArrowRight, Bookmark, MapPin, Navigation, Search, Store } from "lucide-react";
import { useApp } from "../context/AppContext";
import { haversineKm, INDIA_LOCATIONS } from "../data/demoData";

export const NearbyMandisPage: React.FC = () => {
  const {
    user,
    mandiDirectory,
    currentPrices,
    favouriteMandiIds,
    toggleFavouriteMandi,
    openExploreMandi,
    t,
  } = useApp();

  const [selectedDistrict, setSelectedDistrict] = useState(
    user?.district || INDIA_LOCATIONS[0].district
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [focusedMandiId, setFocusedMandiId] = useState<string | null>(null);

  const originGeo = useMemo(
    () => INDIA_LOCATIONS.find((l) => l.district === selectedDistrict) || INDIA_LOCATIONS[0],
    [selectedDistrict]
  );

  const sortedMandis = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return mandiDirectory
      .map((m) => ({
        ...m,
        distanceKm: haversineKm(originGeo.lat, originGeo.lon, m.lat, m.lon),
      }))
      .filter(
        (m) =>
          !q ||
          m.name.toLowerCase().includes(q) ||
          m.district.toLowerCase().includes(q) ||
          m.supportedCommodities.some((c) => c.toLowerCase().includes(q))
      )
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [mandiDirectory, originGeo, searchQuery]);

  const activeMandi =
    sortedMandis.find((m) => m.id === focusedMandiId) || sortedMandis[0] || null;

  // Map projection centered on originGeo (+/- ~3.5 degrees)
  const mapPoints = useMemo(() => {
    const maxRange = 220; // km radius visual scaling
    return sortedMandis.slice(0, 7).map((m) => {
      const dLat = m.lat - originGeo.lat;
      const dLon = m.lon - originGeo.lon;
      const angle = Math.atan2(-dLat, dLon);
      const normDist = Math.min(1, m.distanceKm / maxRange);
      const radius = 26 + normDist * 105;
      return {
        ...m,
        cx: 180 + Math.cos(angle) * radius,
        cy: 150 + Math.sin(angle) * radius,
      };
    });
  }, [sortedMandis, originGeo]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#2D7A4D] dark:text-[#86EFAC]">
            APMC & Market Yard Locator · {t("demoDataBanner")}
          </p>
          <h2 className="text-xl sm:text-2xl font-display font-bold text-[#142018] dark:text-[#ECF2ED] mt-0.5 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-[#2D7A4D] dark:text-[#86EFAC]" />
            <span>{t("navNearbyMandis")}</span>
          </h2>
          <p className="text-sm text-[#4A5D50] dark:text-[#9CB0A3] mt-1">
            Distances calculated from <strong>{selectedDistrict}</strong> ({originGeo.state}).
            Click any mandi to inspect prices or mark as a favourite.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <select
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            aria-label="Origin district"
            className="px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
          >
            {INDIA_LOCATIONS.map((l) => (
              <option key={l.district} value={l.district}>
                Near {l.district}, {l.state}
              </option>
            ))}
          </select>

          <div className="relative">
            <Search className="w-4 h-4 text-[#5E7064] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter mandi or crop..."
              className="pl-10 pr-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px] w-full sm:w-56"
            />
          </div>
        </div>
      </div>

      {/* Map + Selected Mandi Focus */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-display font-bold text-[#142018] dark:text-[#ECF2ED] flex items-center gap-1.5">
              <Navigation className="w-4 h-4 text-[#2D7A4D]" />
              <span>Proximity Radar Map</span>
            </h3>
            <span className="text-[11px] text-[#5E7064] dark:text-[#9CB0A3]">
              Tap pin to highlight
            </span>
          </div>

          <svg
            viewBox="0 0 360 300"
            className="w-full h-auto rounded-xl bg-[#F8F9F5] dark:bg-[#0D1611] border border-[#E2E6DC] dark:border-[#24382C]"
            role="img"
            aria-label="Proximity radar showing nearby mandis"
          >
            <circle
              cx="180"
              cy="150"
              r="50"
              fill="none"
              stroke="currentColor"
              className="text-[#D4DBD0] dark:text-[#24382C]"
              strokeDasharray="4 4"
            />
            <circle
              cx="180"
              cy="150"
              r="95"
              fill="none"
              stroke="currentColor"
              className="text-[#D4DBD0] dark:text-[#24382C]"
              strokeDasharray="4 4"
            />
            <circle
              cx="180"
              cy="150"
              r="135"
              fill="none"
              stroke="currentColor"
              className="text-[#E2E6DC] dark:text-[#1D3024]"
            />

            {/* Origin farmer village */}
            <circle cx="180" cy="150" r="8" fill="#D99B26" stroke="#FFFFFF" strokeWidth="2.5" />
            <text
              x="180"
              y="170"
              textAnchor="middle"
              className="fill-[#142018] dark:fill-[#ECF2ED] text-[10px] font-bold"
            >
              {selectedDistrict}
            </text>

            {/* Nearby Mandi Pins */}
            {mapPoints.map((pt) => {
              const isSelected = activeMandi?.id === pt.id;
              return (
                <g
                  key={pt.id}
                  onClick={() => setFocusedMandiId(pt.id)}
                  className="cursor-pointer"
                >
                  <line
                    x1="180"
                    y1="150"
                    x2={pt.cx}
                    y2={pt.cy}
                    stroke={isSelected ? "#2D7A4D" : "#9CA3AF"}
                    strokeWidth={isSelected ? "1.75" : "0.75"}
                    strokeOpacity="0.45"
                  />
                  <circle
                    cx={pt.cx}
                    cy={pt.cy}
                    r={isSelected ? 8.5 : 6}
                    fill={isSelected ? "#1B4D35" : "#2D7A4D"}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <text
                    x={pt.cx}
                    y={pt.cy - 10}
                    textAnchor="middle"
                    className={`text-[9.5px] ${
                      isSelected
                        ? "fill-[#142018] dark:fill-white font-bold"
                        : "fill-[#4A5D50] dark:fill-[#9CB0A3]"
                    }`}
                  >
                    {pt.district} ({pt.distanceKm} km)
                  </text>
                </g>
              );
            })}
          </svg>

          {activeMandi && (
            <div className="p-4 rounded-xl bg-[#F8F9F5] dark:bg-[#0D1611] border border-[#E2E6DC] dark:border-[#24382C] space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-mono text-[#2D7A4D] dark:text-[#86EFAC] tabular-nums">
                    ~{activeMandi.distanceKm} km from {selectedDistrict}
                  </p>
                  <h4 className="font-display font-bold text-sm text-[#142018] dark:text-[#ECF2ED]">
                    {activeMandi.name}
                  </h4>
                </div>
                <button
                  onClick={() => openExploreMandi(activeMandi.id)}
                  className="px-3 py-1.5 rounded-lg bg-[#1B4D35] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <span>{t("getDirections")}</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
              <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3]">{activeMandi.address}</p>
            </div>
          )}
        </div>

        {/* Mandi List Cards */}
        <div className="lg:col-span-7 space-y-4">
          {sortedMandis.map((mandi) => {
            const isFav = favouriteMandiIds.includes(mandi.id);
            const mandiPrices = currentPrices.filter((p) => p.mandiId === mandi.id);
            const isFocused = activeMandi?.id === mandi.id;

            return (
              <div
                key={mandi.id}
                onClick={() => setFocusedMandiId(mandi.id)}
                className={`bg-white dark:bg-[#142019] rounded-2xl border p-5 space-y-4 transition-colors cursor-pointer ${
                  isFocused
                    ? "border-[#2D7A4D] ring-1 ring-[#2D7A4D]/30"
                    : "border-[#E2E6DC] dark:border-[#24382C]"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-[#5E7064] dark:text-[#9CB0A3]">
                      <Store className="w-3.5 h-3.5 text-[#2D7A4D] dark:text-[#86EFAC]" />
                      <span className="font-mono font-semibold text-[#1B4D35] dark:text-[#86EFAC] tabular-nums">
                        {mandi.distanceKm} km away
                      </span>
                      <span>·</span>
                      <span>
                        {mandi.district}, {mandi.state}
                      </span>
                    </div>
                    <h3 className="text-lg font-display font-bold text-[#142018] dark:text-[#ECF2ED]">
                      {mandi.name}
                    </h3>
                    <p className="text-xs text-[#4A5D50] dark:text-[#9CB0A3]">{mandi.address}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavouriteMandi(mandi.id);
                      }}
                      className={`px-3 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer min-h-[40px] ${
                        isFav
                          ? "bg-[#EDF1E7] dark:bg-[#243B2E] border-[#2D7A4D] text-[#1B4D35] dark:text-[#86EFAC]"
                          : "border-[#D4DBD0] dark:border-[#2C4235] text-[#4A5D50] dark:text-[#9CB0A3]"
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      <span>{isFav ? "Saved" : "Save"}</span>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openExploreMandi(mandi.id);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-[#1B4D35] hover:bg-[#143D29] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer min-h-[40px]"
                    >
                      <span>{t("getDirections")}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Supported Commodities */}
                <p className="text-xs text-[#4A5D50] dark:text-[#9CB0A3]">
                  <strong className="text-[#142018] dark:text-[#ECF2ED]">
                    Traded Commodities:
                  </strong>{" "}
                  {mandi.supportedCommodities.join(", ")}
                </p>

                {/* Latest Snapshot Prices at this Mandi */}
                {mandiPrices.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-[#EDF1E7] dark:border-[#24382C]">
                    {mandiPrices.slice(0, 4).map((p) => (
                      <div
                        key={p.id}
                        className="p-2.5 rounded-xl bg-[#F8F9F5] dark:bg-[#0D1611] flex items-center justify-between text-xs"
                      >
                        <span className="font-medium text-[#142018] dark:text-[#ECF2ED]">
                          {p.cropName}
                        </span>
                        <span className="font-mono font-bold tabular-nums text-[#1B4D35] dark:text-[#86EFAC]">
                          ₹{p.modalPrice.toLocaleString("en-IN")}/qtl
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
