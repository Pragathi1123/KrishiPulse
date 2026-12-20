import React, { useMemo, useState } from "react";
import {
  CloudRain,
  ExternalLink,
  Newspaper,
  ShieldCheck,
  Sprout,
  Tag,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { DAILY_FARMING_UPDATES } from "../data/dailyUpdates";
import { DailyAdvisoryItem } from "../types/krishi";

export const DailyUpdatesPage: React.FC = () => {
  const { user, currentPrices, navigate, t } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | DailyAdvisoryItem["category"]
  >("All");

  const todayFormatted = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const filtered = useMemo(() => {
    if (selectedCategory === "All") return DAILY_FARMING_UPDATES;
    return DAILY_FARMING_UPDATES.filter((u) => u.category === selectedCategory);
  }, [selectedCategory]);

  const districtPrices = useMemo(() => {
    const matches = currentPrices.filter(
      (p) => !user?.district || p.district.toLowerCase() === user.district.toLowerCase()
    );
    return (matches.length ? matches : currentPrices).slice(0, 3);
  }, [currentPrices, user?.district]);

  const iconFor = (cat: DailyAdvisoryItem["category"]) => {
    switch (cat) {
      case "Weather":
        return <CloudRain className="w-4 h-4 text-[#0284C7]" />;
      case "Market":
        return <Tag className="w-4 h-4 text-[#D99B26]" />;
      case "Scheme Pointer":
        return <ShieldCheck className="w-4 h-4 text-[#16A34A]" />;
      default:
        return <Sprout className="w-4 h-4 text-[#1B4D35] dark:text-[#86EFAC]" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-2">
        <p className="text-xs font-medium text-[#2D7A4D] dark:text-[#86EFAC]">{todayFormatted}</p>
        <h2 className="text-xl sm:text-2xl font-display font-bold flex items-center gap-2">
          <Newspaper className="w-5 h-5 text-[#2D7A4D] dark:text-[#86EFAC]" />
          <span>{t("navUpdates")}</span>
        </h2>
        <p className="text-sm text-[#4A5D50] dark:text-[#9CB0A3]">
          Verified Karnataka portal links, field-care advisories, and sample market snapshots for{" "}
          <strong>{user?.district || "Karnataka"}</strong>. No fabricated news or unverified scheme
          promises.
        </p>
      </div>

      {/* Quick Market Snapshot Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {districtPrices.map((row) => (
          <button
            key={row.id}
            onClick={() => navigate("currentPrices")}
            className="text-left bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-4 hover:border-[#2D7A4D] transition-colors cursor-pointer space-y-1"
          >
            <p className="text-[11px] text-[#5E7064] dark:text-[#9CB0A3]">
              Sample Snapshot · {row.mandiName}
            </p>
            <p className="font-display font-bold text-sm">
              {row.cropName} —{" "}
              <span className="font-mono tabular-nums text-[#1B4D35] dark:text-[#86EFAC]">
                ₹{row.modalPrice.toLocaleString("en-IN")}/qtl
              </span>
            </p>
            <p className="text-[11px] text-[#5E7064] dark:text-[#9CB0A3] tabular-nums">
              Range: ₹{row.minPrice.toLocaleString("en-IN")}–₹
              {row.maxPrice.toLocaleString("en-IN")} · {row.marketDate}
            </p>
          </button>
        ))}
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 text-xs font-semibold">
        {(["All", "Scheme Pointer", "Market", "Agronomy", "Weather"] as const).map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-2 rounded-xl border cursor-pointer transition-colors ${
              selectedCategory === cat
                ? "border-[#1B4D35] bg-[#1B4D35] text-white"
                : "border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#142019] text-[#4A5D50] dark:text-[#9CB0A3] hover:border-[#2D7A4D]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Advisories & Official Links */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((item) => (
          <article
            key={item.id}
            className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5E7064] dark:text-[#9CB0A3]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#142018] dark:text-[#ECF2ED]">
                  {iconFor(item.category)}
                  {item.category}
                </span>
                <span>{item.publishedDate}</span>
              </div>
              <h3 className="font-display font-bold text-base leading-snug">{item.title}</h3>
              <p className="text-xs text-[#4A5D50] dark:text-[#9CB0A3] leading-relaxed">
                {item.summary}
              </p>
            </div>

            <div className="pt-3 border-t border-[#EDF1E7] dark:border-[#24382C] flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[#5E7064] dark:text-[#9CB0A3] truncate">
                Source: <strong>{item.sourceName}</strong>
              </span>
              {item.sourceUrl ? (
                <a
                  href={item.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#1B4D35] dark:text-[#86EFAC] hover:underline shrink-0"
                >
                  <span>Official Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ) : item.category === "Weather" ? (
                <button
                  onClick={() => navigate("weather")}
                  className="font-semibold text-[#1B4D35] dark:text-[#86EFAC] hover:underline cursor-pointer"
                >
                  Open Live Weather
                </button>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
