import React, { useState } from "react";
import { Plus, ShieldAlert, ShieldCheck } from "lucide-react";
import { useApp } from "../context/AppContext";
import { CommodityCategory, KnowledgeArticle } from "../types/krishi";

type AdminTab = "farmers" | "crops" | "market" | "knowledge" | "quality";

export const AdminPage: React.FC = () => {
  const {
    user,
    navigate,
    registeredFarmers,
    cropCatalog,
    addCropToCatalog,
    marketDatasets,
    updateMarketPricePoint,
    regionalStats,
    knowledgeBase,
    addKnowledgeArticle,
    diseaseAnalyses,
    updateDiseaseFeedback,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>("farmers");

  // New crop form
  const [newCropName, setNewCropName] = useState("");
  const [newCropCategory, setNewCropCategory] = useState<CommodityCategory>("Grain & Pulse");
  const [newCropVariety, setNewCropVariety] = useState("");
  const [newCropDays, setNewCropDays] = useState("110");

  // New KB article form
  const [kbTitle, setKbTitle] = useState("");
  const [kbCrop, setKbCrop] = useState("Tomato");
  const [kbCategory, setKbCategory] = useState<KnowledgeArticle["category"]>("Pest IPM");
  const [kbSummary, setKbSummary] = useState("");
  const [kbSource, setKbSource] = useState("ICAR / KVK Extension");

  // Market edit state
  const [editCropId, setEditCropId] = useState(marketDatasets[0]?.cropId || "tomato");
  const [editMonth, setEditMonth] = useState("Dec");
  const [editModalPrice, setEditModalPrice] = useState("2100");
  const [marketSavedMsg, setMarketSavedMsg] = useState(false);

  if (user?.role !== "admin") {
    return (
      <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-8 max-w-lg mx-auto text-center space-y-4">
        <ShieldAlert className="w-10 h-10 text-[#B91C1C] mx-auto" />
        <h2 className="text-xl font-display font-bold text-[#142018] dark:text-[#ECF2ED]">
          Administrator Access Required
        </h2>
        <p className="text-sm text-[#4A5D50] dark:text-[#9CB0A3]">
          Farmer accounts cannot access administrative dataset management or system moderation
          controls.
        </p>
        <button
          onClick={() => navigate("dashboard")}
          className="px-5 py-2.5 rounded-xl bg-[#1B4D35] text-white text-sm font-semibold cursor-pointer"
        >
          Return to Farmer Dashboard
        </button>
      </div>
    );
  }

  const handleAddCrop = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCropName.trim()) return;
    addCropToCatalog({
      id: newCropName.toLowerCase().replace(/\s+/g, "-"),
      name: {
        en: newCropName.trim(),
        kn: newCropName.trim(),
        te: newCropName.trim(),
        hi: newCropName.trim(),
      },
      category: newCropCategory,
      varieties: newCropVariety.trim() ? [newCropVariety.trim()] : ["Local Improved"],
      defaultDurationDays: Number(newCropDays) || 110,
      waterNeed: "Moderate",
      idealSoils: ["Red Loamy", "Black Cotton"],
      seasons: ["Kharif", "Rabi"],
      fertilizerGuide: "Follow state agricultural university soil-test NPK recommendation.",
      pestPreventionTip: "Scout fields weekly and follow IPM spacing guidelines.",
    });
    setNewCropName("");
    setNewCropVariety("");
  };

  const handleAddKb = (e: React.FormEvent) => {
    e.preventDefault();
    if (!kbTitle.trim() || !kbSummary.trim()) return;
    addKnowledgeArticle({
      id: `kb-${Date.now()}`,
      title: kbTitle.trim(),
      crop: kbCrop.trim(),
      category: kbCategory,
      summary: kbSummary.trim(),
      verifiedSource: kbSource.trim(),
      updatedAt: new Date().toISOString().slice(0, 10),
    });
    setKbTitle("");
    setKbSummary("");
  };

  const handleMarketUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(editModalPrice);
    if (!Number.isFinite(num) || num <= 0) return;
    updateMarketPricePoint(editCropId, editMonth, num);
    setMarketSavedMsg(true);
    setTimeout(() => setMarketSavedMsg(false), 2500);
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#143D29] dark:bg-[#0A1F15] text-white rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#1F5339]">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-6 h-6 text-[#86EFAC] shrink-0 mt-1" />
          <div>
            <p className="text-xs text-white/75">Role-Protected Administrator Console</p>
            <h2 className="text-xl font-display font-bold">
              KrishiPulse Data & Knowledge Governance
            </h2>
          </div>
        </div>
        <div className="flex flex-wrap gap-4 text-xs tabular-nums">
          <div>
            <p className="text-white/70">Registered Farmers</p>
            <p className="text-lg font-bold font-mono">{registeredFarmers.length}</p>
          </div>
          <div>
            <p className="text-white/70">Master Crops</p>
            <p className="text-lg font-bold font-mono">{cropCatalog.length}</p>
          </div>
          <div>
            <p className="text-white/70">Disease Reviews</p>
            <p className="text-lg font-bold font-mono">{diseaseAnalyses.length}</p>
          </div>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white dark:bg-[#142019] border border-[#E2E6DC] dark:border-[#24382C] rounded-xl w-fit">
        {(
          [
            { id: "farmers", label: "Farmers" },
            { id: "crops", label: "Crop Catalog" },
            { id: "market", label: "Mandi Datasets" },
            { id: "knowledge", label: "Verified Knowledge" },
            { id: "quality", label: "Disease Feedback & Data Quality" },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              tab === item.id
                ? "bg-[#1B4D35] text-white"
                : "text-[#4A5D50] dark:text-[#9CB0A3] hover:text-[#142018] dark:hover:text-[#ECF2ED]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "farmers" && (
        <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-4">
          <h3 className="text-base font-display font-bold text-[#142018] dark:text-[#ECF2ED]">
            Registered Farmer Directory
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E2E6DC] dark:border-[#24382C] text-left text-xs text-[#5E7064] dark:text-[#9CB0A3]">
                  <th className="py-2 pr-3 font-medium">Farmer</th>
                  <th className="py-2 px-3 font-medium">Location</th>
                  <th className="py-2 px-3 font-medium">Land & Soil</th>
                  <th className="py-2 pl-3 font-medium">Type</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF1E7] dark:divide-[#24382C]">
                {registeredFarmers.map((f) => (
                  <tr key={f.id}>
                    <td className="py-2.5 pr-3">
                      <p className="font-semibold text-[#142018] dark:text-[#ECF2ED]">{f.name}</p>
                      <p className="text-xs font-mono text-[#5E7064] dark:text-[#9CB0A3]">
                        {f.mobile}
                      </p>
                    </td>
                    <td className="py-2.5 px-3 text-xs text-[#4A5D50] dark:text-[#9CB0A3]">
                      {f.village}, {f.taluk}, {f.district}, {f.state}
                    </td>
                    <td className="py-2.5 px-3 text-xs tabular-nums">
                      {f.landArea} {f.landUnit} · {f.soilType}
                    </td>
                    <td className="py-2.5 pl-3 text-xs text-[#5E7064] dark:text-[#9CB0A3]">
                      {f.isDemoAccount ? "Sample Profile" : "Registered"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "crops" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleAddCrop}
            className="lg:col-span-4 bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-4"
          >
            <h3 className="text-base font-display font-bold text-[#142018] dark:text-[#ECF2ED]">
              Add Crop to Catalog
            </h3>
            <div>
              <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                Crop Name
              </label>
              <input
                type="text"
                required
                value={newCropName}
                onChange={(e) => setNewCropName(e.target.value)}
                placeholder="e.g. Sunflower"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                Category
              </label>
              <select
                value={newCropCategory}
                onChange={(e) => setNewCropCategory(e.target.value as CommodityCategory)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
              >
                <option value="Vegetable">Vegetable</option>
                <option value="Fruit">Fruit</option>
                <option value="Spice">Spice</option>
                <option value="Grain & Pulse">Grain & Pulse</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                Primary Variety
              </label>
              <input
                type="text"
                value={newCropVariety}
                onChange={(e) => setNewCropVariety(e.target.value)}
                placeholder="e.g. KBSH-44"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                Default Duration (Days)
              </label>
              <input
                type="number"
                value={newCropDays}
                onChange={(e) => setNewCropDays(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-[#1B4D35] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer min-h-[44px]"
            >
              <Plus className="w-4 h-4" />
              <span>Add Crop</span>
            </button>
          </form>

          <div className="lg:col-span-8 bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-3">
            <h3 className="text-base font-display font-bold text-[#142018] dark:text-[#ECF2ED]">
              Active Crop Master ({cropCatalog.length})
            </h3>
            <div className="divide-y divide-[#EDF1E7] dark:divide-[#24382C]">
              {cropCatalog.map((c) => (
                <div key={c.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-[#142018] dark:text-[#ECF2ED]">
                      {c.name.en} ({c.name.kn} · {c.name.te} · {c.name.hi})
                    </p>
                    <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3]">
                      {c.category} · Varieties: {c.varieties.join(", ")} · {c.defaultDurationDays}{" "}
                      days · {c.waterNeed} water
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "market" && (
        <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-5">
          <h3 className="text-base font-display font-bold text-[#142018] dark:text-[#ECF2ED]">
            Update Mandi Dataset Price Point
          </h3>
          <form onSubmit={handleMarketUpdate} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
            <div>
              <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                Crop Dataset
              </label>
              <select
                value={editCropId}
                onChange={(e) => setEditCropId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
              >
                {marketDatasets.map((ds) => (
                  <option key={ds.cropId} value={ds.cropId}>
                    {ds.cropName} ({ds.mandiName})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                Month
              </label>
              <select
                value={editMonth}
                onChange={(e) => setEditMonth(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
              >
                {(marketDatasets.find((d) => d.cropId === editCropId)?.series || []).map((pt) => (
                  <option key={pt.month} value={pt.month}>
                    {pt.month}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                Modal Price (₹/Qtl)
              </label>
              <input
                type="number"
                value={editModalPrice}
                onChange={(e) => setEditModalPrice(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
              />
            </div>
            <button
              type="submit"
              className="py-2.5 px-4 rounded-xl bg-[#1B4D35] text-white text-sm font-semibold cursor-pointer min-h-[44px]"
            >
              Update Dataset
            </button>
          </form>
          {marketSavedMsg && (
            <p className="text-xs font-semibold text-[#15803D] dark:text-[#86EFAC]">
              Mandi price entry updated across Explore Mandis.
            </p>
          )}

          <div className="pt-4 border-t border-[#E2E6DC] dark:border-[#24382C]">
            <h4 className="text-sm font-semibold text-[#142018] dark:text-[#ECF2ED] mb-2">
              Regional Dataset Coverage ({regionalStats.length} regions)
            </h4>
            <div className="text-xs text-[#4A5D50] dark:text-[#9CB0A3] grid grid-cols-1 sm:grid-cols-2 gap-2">
              {regionalStats.map((r) => (
                <div
                  key={r.id}
                  className="p-3 rounded-xl bg-[#F8F9F5] dark:bg-[#0D1611] border border-[#E2E6DC] dark:border-[#24382C]"
                >
                  <p className="font-semibold text-[#142018] dark:text-[#ECF2ED]">
                    {r.cropName} — {r.taluk}, {r.district}
                  </p>
                  <p className="text-[#5E7064] dark:text-[#9CB0A3]">
                    Source: {r.dataSource} · Updated {r.lastUpdated}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "knowledge" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleAddKb}
            className="lg:col-span-5 bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-4"
          >
            <h3 className="text-base font-display font-bold text-[#142018] dark:text-[#ECF2ED]">
              Publish Verified Advisory
            </h3>
            <div>
              <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                Title
              </label>
              <input
                type="text"
                required
                value={kbTitle}
                onChange={(e) => setKbTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                  Crop
                </label>
                <input
                  type="text"
                  value={kbCrop}
                  onChange={(e) => setKbCrop(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                  Category
                </label>
                <select
                  value={kbCategory}
                  onChange={(e) => setKbCategory(e.target.value as KnowledgeArticle["category"])}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
                >
                  <option value="Pest IPM">Pest IPM</option>
                  <option value="Irrigation">Irrigation</option>
                  <option value="Soil Health">Soil Health</option>
                  <option value="Fertilizer">Fertilizer</option>
                  <option value="Post-Harvest">Post-Harvest</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                Verified Source (KVK / ICAR)
              </label>
              <input
                type="text"
                value={kbSource}
                onChange={(e) => setKbSource(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                Advisory Summary
              </label>
              <textarea
                rows={3}
                required
                value={kbSummary}
                onChange={(e) => setKbSummary(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-[#1B4D35] text-white text-sm font-semibold cursor-pointer min-h-[44px]"
            >
              Add Knowledge Article
            </button>
          </form>

          <div className="lg:col-span-7 bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-3">
            <h3 className="text-base font-display font-bold text-[#142018] dark:text-[#ECF2ED]">
              Verified Agricultural Knowledge ({knowledgeBase.length})
            </h3>
            <div className="space-y-3">
              {knowledgeBase.map((kb) => (
                <div
                  key={kb.id}
                  className="p-4 rounded-xl bg-[#F8F9F5] dark:bg-[#0D1611] border border-[#E2E6DC] dark:border-[#24382C]"
                >
                  <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3]">
                    {kb.category} · {kb.crop} · {kb.verifiedSource} · {kb.updatedAt}
                  </p>
                  <p className="font-semibold text-sm text-[#142018] dark:text-[#ECF2ED] mt-1">
                    {kb.title}
                  </p>
                  <p className="text-xs text-[#4A5D50] dark:text-[#9CB0A3] mt-1 leading-relaxed">
                    {kb.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "quality" && (
        <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-4">
          <h3 className="text-base font-display font-bold text-[#142018] dark:text-[#ECF2ED]">
            Disease Analysis Feedback & Data Quality Monitoring
          </h3>
          <div className="divide-y divide-[#EDF1E7] dark:divide-[#24382C]">
            {diseaseAnalyses.map((d) => (
              <div
                key={d.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-semibold text-[#142018] dark:text-[#ECF2ED]">
                    {d.possibleCondition} ({d.cropName})
                  </p>
                  <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3]">
                    Confidence: {d.confidenceLevel} ({d.confidenceScore}%) · Feedback:{" "}
                    <strong>{d.feedbackStatus || "Pending"}</strong>
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <button
                    onClick={() => updateDiseaseFeedback(d.id, "Helpful")}
                    className="px-3 py-1.5 rounded-lg border border-[#D4DBD0] dark:border-[#2C4235] hover:bg-[#F8F9F5] dark:hover:bg-[#1B2B22] cursor-pointer"
                  >
                    Mark Verified
                  </button>
                  <button
                    onClick={() => updateDiseaseFeedback(d.id, "Flagged")}
                    className="px-3 py-1.5 rounded-lg border border-[#FECACA] dark:border-[#7F1D1D] text-[#B91C1C] dark:text-[#FCA5A5] hover:bg-[#FEF2F2] dark:hover:bg-[#3A1616] cursor-pointer"
                  >
                    Flag for KVK
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
