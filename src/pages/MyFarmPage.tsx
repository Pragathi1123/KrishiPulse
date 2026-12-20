import React, { useMemo, useState } from "react";
import {
  Bell,
  Bookmark,
  Calendar,
  CheckCircle2,
  History,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  Sprout,
  Trash2,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { INDIA_LOCATIONS } from "../data/demoData";
import { IrrigationSource, LandUnit, SoilType } from "../types/krishi";

type FarmTab = "calendar" | "savedAlerts" | "profilePlots" | "history";

export const MyFarmPage: React.FC = () => {
  const {
    user,
    updateProfile,
    plots,
    addPlot,
    deletePlot,
    plantedCrops,
    deletePlantedCrop,
    plannedReports,
    deleteCropPlan,
    diseaseAnalyses,
    deleteDiseaseAnalysis,
    chatSessions,
    deleteChatSession,
    cropCatalog,
    savedCropIds,
    toggleSavedCrop,
    mandiDirectory,
    favouriteMandiIds,
    toggleFavouriteMandi,
    priceAlerts,
    addPriceAlert,
    deletePriceAlert,
    syncQueue,
    lastSyncedAt,
    isOnline,
    syncNow,
    navigate,
    openExploreMandi,
    getCropLabel,
    t,
  } = useApp();

  const [activeTab, setActiveTab] = useState<FarmTab>("calendar");
  const [historyQuery, setHistoryQuery] = useState("");

  // Profile Editor State
  const [profileSaved, setProfileSaved] = useState(false);
  const [name, setName] = useState(user?.name || "");
  const [stateName, setStateName] = useState(user?.state || "Karnataka");
  const [district, setDistrict] = useState(user?.district || "Kolar");
  const [taluk, setTaluk] = useState(user?.taluk || "Malur");
  const [hobli, setHobli] = useState(user?.hobli || "");
  const [village, setVillage] = useState(user?.village || "");
  const [landArea, setLandArea] = useState(String(user?.landArea || 2));
  const [landUnit, setLandUnit] = useState<LandUnit>(user?.landUnit || "Acres");
  const [soilType, setSoilType] = useState<SoilType>(user?.soilType || "Red Loamy");
  const [irrigation, setIrrigation] = useState<IrrigationSource>(
    user?.irrigation || "Drip Irrigation"
  );
  const [waterAvailability, setWaterAvailability] = useState<"Abundant" | "Moderate" | "Scarce">(
    user?.waterAvailability || "Moderate"
  );

  // New Plot Form
  const [showAddPlot, setShowAddPlot] = useState(false);
  const [plotName, setPlotName] = useState("");
  const [plotArea, setPlotArea] = useState("1.5");
  const [plotUnit, setPlotUnit] = useState<LandUnit>("Acres");
  const [plotSoil, setPlotSoil] = useState<SoilType>("Red Loamy");
  const [plotIrrigation, setPlotIrrigation] = useState<IrrigationSource>("Borewell");
  const [plotWater, setPlotWater] = useState<"Abundant" | "Moderate" | "Scarce">("Moderate");
  const [plotLastCrop, setPlotLastCrop] = useState("");
  const [plotNotes, setPlotNotes] = useState("");

  // New Price Alert Form
  const [alertCropId, setAlertCropId] = useState(cropCatalog[0]?.id || "tomato");
  const [alertMandiName, setAlertMandiName] = useState(
    mandiDirectory[0]?.name || "Kolar APMC Market Yard"
  );
  const [alertTargetPrice, setAlertTargetPrice] = useState("2400");

  const states = Array.from(new Set(INDIA_LOCATIONS.map((l) => l.state)));
  const districts = INDIA_LOCATIONS.filter((l) => l.state === stateName);

  // Auto-generate Crop Activity Calendar from plantedCrops
  const calendarTasks = useMemo(() => {
    const tasks: Array<{
      id: string;
      cropName: string;
      stage: string;
      dueDate: string;
      instruction: string;
      status: string;
    }> = [];

    plantedCrops
      .filter((c) => c.status !== "Sold")
      .forEach((crop) => {
        const plantTime = new Date(crop.plantingDate).getTime();
        const catalogMatch = cropCatalog.find((item) => item.id === crop.cropId);
        const fmt = (daysAfter: number) =>
          new Date(plantTime + daysAfter * 86400000).toISOString().slice(0, 10);

        tasks.push({
          id: `${crop.id}-irr`,
          cropName: getCropLabel(crop.cropId),
          stage: "Irrigation & Moisture Check",
          dueDate: fmt(21),
          instruction:
            "Inspect root-zone moisture early morning; adjust drip cycle based on recent rain.",
          status: crop.status,
        });
        tasks.push({
          id: `${crop.id}-fert`,
          cropName: getCropLabel(crop.cropId),
          stage: "Fertilizer Split Schedule",
          dueDate: fmt(35),
          instruction:
            catalogMatch?.fertilizerGuide ||
            "Apply recommended split NPK dose after light weeding.",
          status: crop.status,
        });
        tasks.push({
          id: `${crop.id}-ipm`,
          cropName: getCropLabel(crop.cropId),
          stage: "Pest & Leaf Scouting",
          dueDate: fmt(48),
          instruction:
            catalogMatch?.pestPreventionTip ||
            "Check underside of lower leaves for early spots or sucking pests.",
          status: crop.status,
        });
        tasks.push({
          id: `${crop.id}-harv`,
          cropName: getCropLabel(crop.cropId),
          stage: "Expected Harvest Readiness",
          dueDate: crop.expectedHarvestDate,
          instruction:
            "Compare nearby mandi rates 7 days prior and log harvest quantity & selling price.",
          status: crop.status,
        });
      });

    return tasks.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  }, [plantedCrops, cropCatalog, getCropLabel]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: name.trim() || user?.name,
      state: stateName,
      district,
      taluk,
      hobli: hobli.trim(),
      village: village.trim(),
      landArea: Number(landArea) || 1,
      landUnit,
      soilType,
      irrigation,
      waterAvailability,
    });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 3000);
  };

  const handleAddPlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!plotName.trim()) return;
    addPlot({
      name: plotName.trim(),
      area: Number(plotArea) || 1,
      unit: plotUnit,
      soilType: plotSoil,
      irrigation: plotIrrigation,
      waterAvailability: plotWater,
      lastCrop: plotLastCrop.trim() || "None recorded",
      notes: plotNotes.trim(),
    });
    setPlotName("");
    setPlotNotes("");
    setPlotLastCrop("");
    setShowAddPlot(false);
  };

  const handleAddAlert = (e: React.FormEvent) => {
    e.preventDefault();
    const crop = cropCatalog.find((c) => c.id === alertCropId);
    const num = Number(alertTargetPrice);
    if (!crop || !Number.isFinite(num) || num <= 0) return;
    addPriceAlert({
      cropId: crop.id,
      cropName: crop.name.en,
      mandiName: alertMandiName,
      targetPrice: num,
      unit: "₹/Quintal",
    });
  };

  const q = historyQuery.trim().toLowerCase();

  return (
    <div className="space-y-6">
      {/* Header Banner + Sync Status */}
      <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#2D7A4D] dark:text-[#86EFAC]">
            Farm Records, Crop Calendar & Alerts
          </p>
          <h2 className="text-xl sm:text-2xl font-display font-bold text-[#142018] dark:text-[#ECF2ED] mt-0.5">
            {t("navFarmHistory")}
          </h2>
          <p className="text-sm text-[#4A5D50] dark:text-[#9CB0A3] mt-1">
            Manage your crop activity schedule, price alerts, saved mandis, land plots, and full
            farming history.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <div className="px-3.5 py-2 rounded-xl bg-[#F8F9F5] dark:bg-[#0D1611] border border-[#E2E6DC] dark:border-[#24382C] text-[#4A5D50] dark:text-[#9CB0A3] tabular-nums">
            {t("lastSynced")}: {new Date(lastSyncedAt).toLocaleTimeString()} · {syncQueue.length}{" "}
            {t("pendingSync")}
          </div>
          {syncQueue.length > 0 && isOnline && (
            <button
              onClick={syncNow}
              className="px-3.5 py-2 rounded-xl bg-[#1B4D35] text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{t("syncNow")}</span>
            </button>
          )}
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-1.5 p-1.5 bg-white dark:bg-[#142019] border border-[#E2E6DC] dark:border-[#24382C] rounded-2xl w-fit">
        {(
          [
            { id: "calendar", label: t("cropCalendar"), icon: Calendar },
            { id: "savedAlerts", label: "Saved Crops, Mandis & Alerts", icon: Bell },
            { id: "profilePlots", label: "Profile & Farm Plots", icon: Sprout },
            { id: "history", label: "Plans, Crops & AI History", icon: History },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer min-h-[40px] ${
                active
                  ? "bg-[#1B4D35] text-white"
                  : "text-[#4A5D50] dark:text-[#9CB0A3] hover:text-[#142018] dark:hover:text-[#ECF2ED]"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: Crop Activity Calendar */}
      {activeTab === "calendar" && (
        <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-display font-bold text-[#142018] dark:text-[#ECF2ED]">
                {t("cropCalendar")}
              </h3>
              <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3]">
                Scheduled irrigation, fertilizer, pest scouting, and harvest windows based on your
                active planted crops.
              </p>
            </div>
            <button
              onClick={() => navigate("planted")}
              className="px-4 py-2 rounded-xl bg-[#1B4D35] text-white text-xs font-semibold cursor-pointer min-h-[40px]"
            >
              Update Planted Crops
            </button>
          </div>

          {calendarTasks.length === 0 ? (
            <div className="p-8 rounded-xl bg-[#F8F9F5] dark:bg-[#0D1611] text-center text-sm text-[#5E7064] dark:text-[#9CB0A3]">
              No active growing crops found. Add a crop in “Already Planted” to populate your
              seasonal calendar.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {calendarTasks.map((task) => (
                <div
                  key={task.id}
                  className="p-4 rounded-xl bg-[#F8F9F5] dark:bg-[#0D1611] border border-[#E2E6DC] dark:border-[#24382C] space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#1B4D35] dark:text-[#86EFAC]">
                      {task.cropName} · {task.stage}
                    </span>
                    <span className="font-mono text-[#5E7064] dark:text-[#9CB0A3] tabular-nums">
                      {task.dueDate}
                    </span>
                  </div>
                  <p className="text-xs text-[#4A5D50] dark:text-[#9CB0A3] leading-relaxed">
                    {task.instruction}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Saved Crops, Favourite Mandis & Price Alerts */}
      {activeTab === "savedAlerts" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Saved Crops */}
            <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-display font-bold text-[#142018] dark:text-[#ECF2ED] flex items-center gap-2">
                  <Bookmark className="w-4 h-4 text-[#2D7A4D]" />
                  <span>Saved Crops ({savedCropIds.length})</span>
                </h3>
                <button
                  onClick={() => navigate("currentPrices")}
                  className="text-xs font-semibold text-[#1B4D35] dark:text-[#86EFAC] hover:underline cursor-pointer"
                >
                  Browse Prices
                </button>
              </div>
              {savedCropIds.length === 0 ? (
                <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3]">
                  Bookmark crops in Current Market Prices to track them here.
                </p>
              ) : (
                <div className="space-y-2">
                  {savedCropIds.map((cid) => {
                    const crop = cropCatalog.find((c) => c.id === cid);
                    return (
                      <div
                        key={cid}
                        className="p-3 rounded-xl bg-[#F8F9F5] dark:bg-[#0D1611] border border-[#E2E6DC] dark:border-[#24382C] flex items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[#142018] dark:text-[#ECF2ED]">
                            {getCropLabel(cid)}
                          </p>
                          <p className="text-[#5E7064] dark:text-[#9CB0A3]">
                            {crop?.category || "Crop"} · {crop?.defaultDurationDays || 100} days
                          </p>
                        </div>
                        <button
                          onClick={() => toggleSavedCrop(cid)}
                          className="text-[#B91C1C] dark:text-[#FCA5A5] font-medium hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Favourite Mandis */}
            <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-display font-bold text-[#142018] dark:text-[#ECF2ED] flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#2D7A4D]" />
                  <span>Favourite Mandis ({favouriteMandiIds.length})</span>
                </h3>
                <button
                  onClick={() => navigate("nearbyMandis")}
                  className="text-xs font-semibold text-[#1B4D35] dark:text-[#86EFAC] hover:underline cursor-pointer"
                >
                  Find Nearby
                </button>
              </div>
              {favouriteMandiIds.length === 0 ? (
                <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3]">
                  Save your regular APMC yards from Nearby Mandis or Explore Mandis.
                </p>
              ) : (
                <div className="space-y-2">
                  {favouriteMandiIds.map((mid) => {
                    const mandi = mandiDirectory.find((m) => m.id === mid);
                    if (!mandi) return null;
                    return (
                      <div
                        key={mid}
                        className="p-3 rounded-xl bg-[#F8F9F5] dark:bg-[#0D1611] border border-[#E2E6DC] dark:border-[#24382C] flex items-center justify-between gap-3 text-xs"
                      >
                        <button
                          onClick={() => openExploreMandi(mandi.id)}
                          className="text-left cursor-pointer hover:underline"
                        >
                          <p className="font-semibold text-[#1B4D35] dark:text-[#86EFAC]">
                            {mandi.name}
                          </p>
                          <p className="text-[#5E7064] dark:text-[#9CB0A3]">
                            {mandi.district}, {mandi.state}
                          </p>
                        </button>
                        <button
                          onClick={() => toggleFavouriteMandi(mid)}
                          className="text-[#B91C1C] dark:text-[#FCA5A5] font-medium hover:underline cursor-pointer shrink-0"
                        >
                          Remove
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Price Alert Subscriptions */}
          <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-5">
            <h3 className="text-base font-display font-bold text-[#142018] dark:text-[#ECF2ED] flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#D99B26]" />
              <span>{t("priceAlerts")}</span>
            </h3>

            <form
              onSubmit={handleAddAlert}
              className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end p-4 rounded-xl bg-[#F8F9F5] dark:bg-[#0D1611] border border-[#E2E6DC] dark:border-[#24382C]"
            >
              <div>
                <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                  Crop
                </label>
                <select
                  value={alertCropId}
                  onChange={(e) => setAlertCropId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#142019] text-sm min-h-[44px]"
                >
                  {cropCatalog.map((c) => (
                    <option key={c.id} value={c.id}>
                      {getCropLabel(c.id)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                  Mandi Yard
                </label>
                <select
                  value={alertMandiName}
                  onChange={(e) => setAlertMandiName(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#142019] text-sm min-h-[44px]"
                >
                  {mandiDirectory.map((m) => (
                    <option key={m.id} value={m.name}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                  Target Price (₹/Qtl)
                </label>
                <input
                  type="number"
                  min="100"
                  value={alertTargetPrice}
                  onChange={(e) => setAlertTargetPrice(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#142019] text-sm min-h-[44px]"
                />
              </div>
              <button
                type="submit"
                className="py-2.5 px-4 rounded-xl bg-[#1B4D35] text-white text-sm font-semibold cursor-pointer min-h-[44px]"
              >
                Add Alert
              </button>
            </form>

            <div className="divide-y divide-[#EDF1E7] dark:divide-[#24382C]">
              {priceAlerts.map((a) => (
                <div key={a.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                  <div>
                    <p className="font-semibold text-sm text-[#142018] dark:text-[#ECF2ED]">
                      {getCropLabel(a.cropId)} · Target ₹{a.targetPrice.toLocaleString("en-IN")}{" "}
                      {a.unit}
                    </p>
                    <p className="text-[#5E7064] dark:text-[#9CB0A3]">
                      {a.mandiName} ·{" "}
                      {a.isTriggered ? "Target reached in demo feed" : "Monitoring active"}
                    </p>
                  </div>
                  <button
                    onClick={() => deletePriceAlert(a.id)}
                    aria-label="Delete alert"
                    className="p-2 text-[#5E7064] hover:text-[#B91C1C] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Profile & Multiple Farm Plots */}
      {activeTab === "profilePlots" && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveProfile}
            className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-display font-bold text-[#142018] dark:text-[#ECF2ED]">
                  Farmer & Location Profile
                </h3>
                <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3]">
                  Update your village, district, soil, or irrigation setup anytime.
                </p>
              </div>
              {profileSaved && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] dark:text-[#86EFAC]">
                  <CheckCircle2 className="w-4 h-4" />
                  Profile saved
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                  Farmer Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                  State
                </label>
                <select
                  value={stateName}
                  onChange={(e) => {
                    setStateName(e.target.value);
                    const first = INDIA_LOCATIONS.find((l) => l.state === e.target.value);
                    if (first) {
                      setDistrict(first.district);
                      setTaluk(first.taluks[0] || "");
                    }
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
                >
                  {states.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                  District
                </label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
                >
                  {districts.map((d) => (
                    <option key={d.district} value={d.district}>
                      {d.district}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                  Taluk
                </label>
                <input
                  type="text"
                  value={taluk}
                  onChange={(e) => setTaluk(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                  Hobli
                </label>
                <input
                  type="text"
                  value={hobli}
                  onChange={(e) => setHobli(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                  Village
                </label>
                <input
                  type="text"
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                    Total Area
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={landArea}
                    onChange={(e) => setLandArea(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                    Unit
                  </label>
                  <select
                    value={landUnit}
                    onChange={(e) => setLandUnit(e.target.value as LandUnit)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
                  >
                    <option value="Acres">Acres</option>
                    <option value="Hectares">Hectares</option>
                    <option value="Gunta">Gunta</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                  Primary Soil
                </label>
                <select
                  value={soilType}
                  onChange={(e) => setSoilType(e.target.value as SoilType)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
                >
                  <option value="Red Loamy">Red Loamy</option>
                  <option value="Black Cotton">Black Cotton</option>
                  <option value="Alluvial">Alluvial</option>
                  <option value="Sandy Loam">Sandy Loam</option>
                  <option value="Clay Loam">Clay Loam</option>
                  <option value="Laterite">Laterite</option>
                  <option value="Unknown">Unknown</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                  Irrigation & Water
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={irrigation}
                    onChange={(e) => setIrrigation(e.target.value as IrrigationSource)}
                    className="w-full px-2.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-xs min-h-[44px]"
                  >
                    <option value="Drip Irrigation">Drip Irrigation</option>
                    <option value="Borewell">Borewell</option>
                    <option value="Canal">Canal</option>
                    <option value="Open Well">Open Well</option>
                    <option value="Tank / Pond">Tank / Pond</option>
                    <option value="Rainfed Only">Rainfed Only</option>
                  </select>
                  <select
                    value={waterAvailability}
                    onChange={(e) =>
                      setWaterAvailability(e.target.value as "Abundant" | "Moderate" | "Scarce")
                    }
                    className="w-full px-2.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-xs min-h-[44px]"
                  >
                    <option value="Abundant">Abundant</option>
                    <option value="Moderate">Moderate</option>
                    <option value="Scarce">Scarce</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#1B4D35] text-white text-sm font-semibold hover:bg-[#143D29] cursor-pointer min-h-[44px]"
              >
                {t("save")}
              </button>
            </div>
          </form>

          {/* Farm Plots */}
          <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-display font-bold text-[#142018] dark:text-[#ECF2ED]">
                  Farm Plots ({plots.length})
                </h3>
                <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3]">
                  Track separate land parcels with different soils or water sources.
                </p>
              </div>
              <button
                onClick={() => setShowAddPlot(!showAddPlot)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B4D35] text-white text-sm font-semibold hover:bg-[#143D29] cursor-pointer min-h-[44px]"
              >
                <Plus className="w-4 h-4" />
                <span>Add Farm Plot</span>
              </button>
            </div>

            {showAddPlot && (
              <form
                onSubmit={handleAddPlot}
                className="p-5 rounded-xl bg-[#F8F9F5] dark:bg-[#0D1611] border border-[#E2E6DC] dark:border-[#24382C] space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                      Plot Name *
                    </label>
                    <input
                      type="text"
                      value={plotName}
                      onChange={(e) => setPlotName(e.target.value)}
                      placeholder="e.g. Canal Side Plot"
                      required
                      className="w-full px-3 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#142019] text-sm min-h-[44px]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                        Area
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={plotArea}
                        onChange={(e) => setPlotArea(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#142019] text-sm min-h-[44px]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                        Unit
                      </label>
                      <select
                        value={plotUnit}
                        onChange={(e) => setPlotUnit(e.target.value as LandUnit)}
                        className="w-full px-3 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#142019] text-sm min-h-[44px]"
                      >
                        <option value="Acres">Acres</option>
                        <option value="Hectares">Hectares</option>
                        <option value="Gunta">Gunta</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                      Soil Type
                    </label>
                    <select
                      value={plotSoil}
                      onChange={(e) => setPlotSoil(e.target.value as SoilType)}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#142019] text-sm min-h-[44px]"
                    >
                      <option value="Red Loamy">Red Loamy</option>
                      <option value="Black Cotton">Black Cotton</option>
                      <option value="Alluvial">Alluvial</option>
                      <option value="Sandy Loam">Sandy Loam</option>
                      <option value="Clay Loam">Clay Loam</option>
                      <option value="Laterite">Laterite</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                      Irrigation
                    </label>
                    <select
                      value={plotIrrigation}
                      onChange={(e) => setPlotIrrigation(e.target.value as IrrigationSource)}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#142019] text-sm min-h-[44px]"
                    >
                      <option value="Drip Irrigation">Drip Irrigation</option>
                      <option value="Borewell">Borewell</option>
                      <option value="Canal">Canal</option>
                      <option value="Open Well">Open Well</option>
                      <option value="Rainfed Only">Rainfed Only</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                      Water Reliability
                    </label>
                    <select
                      value={plotWater}
                      onChange={(e) =>
                        setPlotWater(e.target.value as "Abundant" | "Moderate" | "Scarce")
                      }
                      className="w-full px-3 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#142019] text-sm min-h-[44px]"
                    >
                      <option value="Abundant">Abundant</option>
                      <option value="Moderate">Moderate</option>
                      <option value="Scarce">Scarce</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                      Previous Crop
                    </label>
                    <input
                      type="text"
                      value={plotLastCrop}
                      onChange={(e) => setPlotLastCrop(e.target.value)}
                      placeholder="e.g. Groundnut"
                      className="w-full px-3 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#142019] text-sm min-h-[44px]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                    Notes
                  </label>
                  <input
                    type="text"
                    value={plotNotes}
                    onChange={(e) => setPlotNotes(e.target.value)}
                    placeholder="Slope, drainage, or soil test remarks"
                    className="w-full px-3 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#142019] text-sm min-h-[44px]"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddPlot(false)}
                    className="px-4 py-2 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] text-sm font-medium cursor-pointer"
                  >
                    {t("cancel")}
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#1B4D35] text-white text-sm font-semibold cursor-pointer"
                  >
                    Save Plot
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {plots.map((plot) => (
                <div
                  key={plot.id}
                  className="p-5 rounded-xl border border-[#E2E6DC] dark:border-[#24382C] bg-[#F8F9F5] dark:bg-[#0D1611] flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-display font-bold text-[#142018] dark:text-[#ECF2ED]">
                        {plot.name}
                      </h4>
                      <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3] mt-0.5 tabular-nums">
                        {plot.area} {plot.unit} · {plot.soilType} · {plot.irrigation}
                      </p>
                    </div>
                    <button
                      onClick={() => deletePlot(plot.id)}
                      aria-label={`Delete ${plot.name}`}
                      className="p-1.5 text-[#5E7064] hover:text-[#B91C1C] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="text-xs text-[#4A5D50] dark:text-[#9CB0A3] space-y-1">
                    <p>
                      Water:{" "}
                      <span className="font-medium text-[#142018] dark:text-[#ECF2ED]">
                        {plot.waterAvailability}
                      </span>{" "}
                      · Last crop:{" "}
                      <span className="font-medium text-[#142018] dark:text-[#ECF2ED]">
                        {plot.lastCrop}
                      </span>
                    </p>
                    {plot.notes && <p>{plot.notes}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Searchable History (Crop Plans, Harvests, Leaf Checks, AI Chats) */}
      {activeTab === "history" && (
        <div className="space-y-5">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-[#5E7064] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={historyQuery}
              onChange={(e) => setHistoryQuery(e.target.value)}
              placeholder="Search plans, crops, diseases, or AI chats..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#142019] text-sm min-h-[44px]"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Crop Plans */}
            <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-display font-bold text-[#142018] dark:text-[#ECF2ED]">
                  Crop Planning Reports
                </h3>
                <button
                  onClick={() => navigate("plan")}
                  className="text-xs font-semibold text-[#1B4D35] dark:text-[#86EFAC] hover:underline cursor-pointer"
                >
                  New Plan
                </button>
              </div>
              <div className="divide-y divide-[#EDF1E7] dark:divide-[#24382C]">
                {plannedReports
                  .filter(
                    (p) =>
                      !q ||
                      p.input.cropName.toLowerCase().includes(q) ||
                      p.input.locationLabel.toLowerCase().includes(q)
                  )
                  .map((p) => (
                    <div key={p.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                      <div>
                        <p className="font-semibold text-sm text-[#142018] dark:text-[#ECF2ED]">
                          {p.input.cropName} ({p.input.variety}) — {p.input.allocatedArea}{" "}
                          {p.input.unit}
                        </p>
                        <p className="text-[#5E7064] dark:text-[#9CB0A3]">
                          {p.input.locationLabel} · Risk: {p.riskAnalysis.overallRisk}
                        </p>
                      </div>
                      <button
                        onClick={() => deleteCropPlan(p.id)}
                        className="p-2 text-[#5E7064] hover:text-[#B91C1C] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
              </div>
            </div>

            {/* Planted & Harvest Records */}
            <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-display font-bold text-[#142018] dark:text-[#ECF2ED]">
                  Planted & Harvest History
                </h3>
                <button
                  onClick={() => navigate("planted")}
                  className="text-xs font-semibold text-[#1B4D35] dark:text-[#86EFAC] hover:underline cursor-pointer"
                >
                  Manage
                </button>
              </div>
              <div className="divide-y divide-[#EDF1E7] dark:divide-[#24382C]">
                {plantedCrops
                  .filter(
                    (c) =>
                      !q ||
                      c.cropName.toLowerCase().includes(q) ||
                      c.variety.toLowerCase().includes(q)
                  )
                  .map((c) => (
                    <div key={c.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                      <div>
                        <p className="font-semibold text-sm text-[#142018] dark:text-[#ECF2ED]">
                          {c.cropName} ({c.variety}) · {c.status}
                        </p>
                        <p className="text-[#5E7064] dark:text-[#9CB0A3] tabular-nums">
                          Planted {c.plantingDate} · {c.area} {c.unit}
                          {c.actualSellingPricePerQuintal
                            ? ` · Sold ₹${c.actualSellingPricePerQuintal.toLocaleString("en-IN")}/qtl`
                            : ""}
                        </p>
                      </div>
                      <button
                        onClick={() => deletePlantedCrop(c.id)}
                        className="p-2 text-[#5E7064] hover:text-[#B91C1C] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
              </div>
            </div>

            {/* Leaf Disease Checks */}
            <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-display font-bold text-[#142018] dark:text-[#ECF2ED]">
                  Leaf Disease Inspections
                </h3>
                <button
                  onClick={() => navigate("disease")}
                  className="text-xs font-semibold text-[#1B4D35] dark:text-[#86EFAC] hover:underline cursor-pointer"
                >
                  New Check
                </button>
              </div>
              <div className="divide-y divide-[#EDF1E7] dark:divide-[#24382C]">
                {diseaseAnalyses
                  .filter(
                    (d) =>
                      !q ||
                      d.cropName.toLowerCase().includes(q) ||
                      d.possibleCondition.toLowerCase().includes(q)
                  )
                  .map((d) => (
                    <div key={d.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-3">
                        <img
                          src={d.imagePreviewUrl}
                          alt={d.cropName}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-lg object-cover border border-[#E2E6DC] dark:border-[#24382C] shrink-0"
                        />
                        <div>
                          <p className="font-semibold text-sm text-[#142018] dark:text-[#ECF2ED]">
                            {d.possibleCondition}
                          </p>
                          <p className="text-[#5E7064] dark:text-[#9CB0A3]">
                            {d.cropName} · {d.confidenceLevel} ({d.confidenceScore}%)
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => deleteDiseaseAnalysis(d.id)}
                        className="p-2 text-[#5E7064] hover:text-[#B91C1C] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
              </div>
            </div>

            {/* AI Chats */}
            <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-display font-bold text-[#142018] dark:text-[#ECF2ED]">
                  AI Assistant Conversations
                </h3>
                <button
                  onClick={() => navigate("dashboard")}
                  className="text-xs font-semibold text-[#1B4D35] dark:text-[#86EFAC] hover:underline cursor-pointer"
                >
                  Open Assistant
                </button>
              </div>
              <div className="divide-y divide-[#EDF1E7] dark:divide-[#24382C]">
                {chatSessions
                  .filter((s) => !q || s.title.toLowerCase().includes(q))
                  .map((s) => (
                    <div key={s.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                      <div>
                        <p className="font-semibold text-sm text-[#142018] dark:text-[#ECF2ED]">
                          {s.title}
                        </p>
                        <p className="text-[#5E7064] dark:text-[#9CB0A3]">
                          {s.messages.length} messages · {new Date(s.updatedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <button
                        onClick={() => deleteChatSession(s.id)}
                        className="p-2 text-[#5E7064] hover:text-[#B91C1C] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
