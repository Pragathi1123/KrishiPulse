import React, { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Edit3, ImagePlus, MessageSquarePlus, Plus, Trash2 } from "lucide-react";
import { RegionalAcreageChart } from "../components/Charts";
import { useApp } from "../context/AppContext";
import { CropLifecycleStatus, LandUnit, PlantedCropRecord } from "../types/krishi";

const DRAFT_KEY = "krishipulse_planted_draft_v1";
const STATUS_FLOW: CropLifecycleStatus[] = ["Planned", "Planted", "Growing", "Harvested", "Sold"];

export const PlantedCropsPage: React.FC = () => {
  const {
    user,
    cropCatalog,
    plantedCrops,
    regionalStats,
    addPlantedCrop,
    updatePlantedCrop,
    updateCropStatus,
    deletePlantedCrop,
    getCropLabel,
    t,
  } = useApp();

  const [showForm, setShowForm] = useState(false);
  const [cropId, setCropId] = useState(cropCatalog[0]?.id || "tomato");
  const selectedCrop = cropCatalog.find((c) => c.id === cropId) || cropCatalog[0];

  const [variety, setVariety] = useState(selectedCrop?.varieties[0] || "Arka Rakshak");
  const [area, setArea] = useState("1.5");
  const [unit, setUnit] = useState<LandUnit>(user?.landUnit || "Acres");
  const [plantingDate, setPlantingDate] = useState("2026-11-15");
  const [durationDays, setDurationDays] = useState(
    String(selectedCrop?.defaultDurationDays || 105)
  );
  const [location, setLocation] = useState(
    `${user?.taluk || "Malur"}, ${user?.district || "Kolar"}`
  );
  const [growthStageNote, setGrowthStageNote] = useState("Vegetative stage");
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);
  const [draftLoaded, setDraftLoaded] = useState(false);

  // Harvest Modal State
  const [harvestModalCrop, setHarvestModalCrop] = useState<PlantedCropRecord | null>(null);
  const [harvestQty, setHarvestQty] = useState("");
  const [harvestDate, setHarvestDate] = useState(new Date().toISOString().slice(0, 10));
  const [sellingPrice, setSellingPrice] = useState("");
  const [buyerMandi, setBuyerMandi] = useState(`${user?.district || "Kolar"} APMC`);

  // Edit Crop Modal & Observations
  const [editModalCrop, setEditModalCrop] = useState<PlantedCropRecord | null>(null);
  const [editVariety, setEditVariety] = useState("");
  const [editArea, setEditArea] = useState("");
  const [editStageNote, setEditStageNote] = useState("");
  const [editShareConsent, setEditShareConsent] = useState(true);
  const [obsCropId, setObsCropId] = useState<string | null>(null);
  const [obsText, setObsText] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const d = JSON.parse(raw);
        if (d.cropId) setCropId(d.cropId);
        if (d.variety) setVariety(d.variety);
        if (d.area) setArea(d.area);
        if (d.plantingDate) setPlantingDate(d.plantingDate);
        if (d.location) setLocation(d.location);
        if (d.growthStageNote) setGrowthStageNote(d.growthStageNote);
        setDraftLoaded(true);
      }
    } catch {
      // ignore
    }
  }, []);

  const totalCultivatedArea = useMemo(
    () =>
      plantedCrops
        .filter((c) => c.status !== "Sold")
        .reduce((acc, c) => acc + c.area, 0),
    [plantedCrops]
  );

  const cropBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    plantedCrops.forEach((c) => {
      map.set(c.cropName, (map.get(c.cropName) || 0) + c.area);
    });
    return Array.from(map.entries());
  }, [plantedCrops]);

  const localRegionalStats = useMemo(() => {
    const matches = regionalStats.filter(
      (r) => !user?.district || r.district.toLowerCase() === user.district.toLowerCase()
    );
    return matches.length ? matches : regionalStats.slice(0, 3);
  }, [regionalStats, user?.district]);

  const saveDraft = () => {
    localStorage.setItem(
      DRAFT_KEY,
      JSON.stringify({
        cropId,
        variety,
        area,
        unit,
        plantingDate,
        durationDays,
        location,
        growthStageNote,
      })
    );
    setDraftLoaded(true);
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhotoDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const start = new Date(plantingDate);
    const dur = Number(durationDays) || selectedCrop.defaultDurationDays;
    const expectedHarvest = new Date(start.getTime() + dur * 86400000).toISOString().slice(0, 10);

    addPlantedCrop({
      cropId: selectedCrop.id,
      cropName: selectedCrop.name.en,
      variety: variety.trim() || "Standard",
      area: Number(area) || 1,
      unit,
      plantingDate,
      expectedHarvestDate: expectedHarvest,
      durationDays: dur,
      location: location.trim() || "Registered Farm",
      status: "Planted",
      growthStageNote: growthStageNote.trim() || undefined,
      photoDataUrl,
    });
    localStorage.removeItem(DRAFT_KEY);
    setDraftLoaded(false);
    setPhotoDataUrl(undefined);
    setShowForm(false);
  };

  const handleSaveHarvest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!harvestModalCrop) return;
    updateCropStatus(harvestModalCrop.id, sellingPrice ? "Sold" : "Harvested", {
      harvestedQuantityQuintals: Number(harvestQty) || undefined,
      actualHarvestDate: harvestDate,
      actualSellingPricePerQuintal: Number(sellingPrice) || undefined,
      buyerOrMandi: buyerMandi.trim() || undefined,
    });
    setHarvestModalCrop(null);
    setHarvestQty("");
    setSellingPrice("");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#2D7A4D] dark:text-[#86EFAC]">
            Active Cultivation & Post-Harvest Ledger
          </p>
          <h2 className="text-xl sm:text-2xl font-display font-bold text-[#142018] dark:text-[#ECF2ED] mt-0.5">
            {t("navPlanted")}
          </h2>
          <p className="text-sm text-[#4A5D50] dark:text-[#9CB0A3] mt-1">
            Register crops already in your field, view regional cultivation density, and log actual
            harvest quantities and selling prices.
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#1B4D35] text-white font-semibold text-sm hover:bg-[#143D29] cursor-pointer whitespace-nowrap min-h-[44px]"
        >
          <Plus className="w-4 h-4" />
          <span>Register Planted Crop</span>
        </button>
      </div>

      {/* Cultivation Summary & Regional Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-display font-bold text-[#142018] dark:text-[#ECF2ED]">
              Your Cultivated Area Summary
            </h3>
            <span className="text-xs font-mono text-[#2D7A4D] dark:text-[#86EFAC] tabular-nums">
              {plantedCrops.length} records
            </span>
          </div>
          <div>
            <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3]">Active Standing Crop Area</p>
            <p className="text-2xl font-display font-bold font-mono tabular-nums text-[#142018] dark:text-[#ECF2ED]">
              {totalCultivatedArea.toFixed(1)} {user?.landUnit || "Acres"}
            </p>
          </div>
          <div className="space-y-2 pt-2 border-t border-[#EDF1E7] dark:border-[#24382C] text-xs">
            <p className="font-semibold text-[#142018] dark:text-[#ECF2ED]">
              Crop-Wise Breakdown
            </p>
            {cropBreakdown.map(([cropName, ac]) => (
              <div key={cropName} className="flex items-center justify-between tabular-nums">
                <span className="text-[#4A5D50] dark:text-[#9CB0A3]">{cropName}</span>
                <span className="font-mono font-semibold text-[#142018] dark:text-[#ECF2ED]">
                  {ac.toFixed(1)} {user?.landUnit || "Acres"}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-4">
          <div>
            <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3]">
              Regional Cultivation Comparison · {user?.district || "Kolar"} (Sample Baseline)
            </p>
            <h3 className="text-sm font-display font-bold text-[#142018] dark:text-[#ECF2ED] mt-0.5">
              Nearby Farmers Reported Acreage vs. Planned Area
            </h3>
          </div>
          <RegionalAcreageChart stats={localRegionalStats} />
        </div>
      </div>

      {/* Registration Form */}
      {showForm && (
        <form
          onSubmit={handleAddSubmit}
          className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-display font-bold text-[#142018] dark:text-[#ECF2ED]">
              New Cultivated Crop Entry
            </h3>
            {draftLoaded && (
              <span className="text-xs text-[#2D7A4D] dark:text-[#86EFAC] font-medium">
                Draft preserved locally (offline-safe)
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                Crop
              </label>
              <select
                value={cropId}
                onChange={(e) => {
                  const id = e.target.value;
                  setCropId(id);
                  const found = cropCatalog.find((c) => c.id === id);
                  if (found) {
                    setVariety(found.varieties[0] || "");
                    setDurationDays(String(found.defaultDurationDays));
                  }
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
              >
                {cropCatalog.map((c) => (
                  <option key={c.id} value={c.id}>
                    {getCropLabel(c.id)} ({c.name.en})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                Variety
              </label>
              <input
                type="text"
                value={variety}
                onChange={(e) => setVariety(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                  Cultivated Area
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                  Unit
                </label>
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value as LandUnit)}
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
                Actual Planting Date
              </label>
              <input
                type="date"
                value={plantingDate}
                onChange={(e) => setPlantingDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                Duration (Days)
              </label>
              <input
                type="number"
                value={durationDays}
                onChange={(e) => setDurationDays(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                Current Growth Stage Note
              </label>
              <input
                type="text"
                value={growthStageNote}
                onChange={(e) => setGrowthStageNote(e.target.value)}
                placeholder="e.g. Transplanting complete, drip fertigation active"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-[#F8F9F5] dark:bg-[#0D1611] text-xs font-semibold text-[#142018] dark:text-[#ECF2ED] cursor-pointer hover:bg-[#EDF1E7] dark:hover:bg-[#1B2B22]">
              <ImagePlus className="w-4 h-4 text-[#1B4D35] dark:text-[#86EFAC]" />
              <span>{photoDataUrl ? "Photo Attached" : "Attach Crop Photo (Optional)"}</span>
              <input type="file" accept="image/*" onChange={handlePhotoSelect} className="sr-only" />
            </label>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={saveDraft}
                className="px-4 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] text-xs font-semibold cursor-pointer min-h-[40px]"
              >
                Save Draft Locally
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] cursor-pointer min-h-[40px]"
              >
                {t("cancel")}
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#1B4D35] text-white text-sm font-semibold hover:bg-[#143D29] cursor-pointer min-h-[40px]"
              >
                {t("save")}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Crop Records List */}
      <div className="space-y-4">
        {plantedCrops.map((crop) => (
          <div
            key={crop.id}
            className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-4"
          >
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                {crop.photoDataUrl && (
                  <img
                    src={crop.photoDataUrl}
                    alt={crop.cropName}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-xl object-cover border border-[#E2E6DC] dark:border-[#24382C] shrink-0"
                  />
                )}
                <div>
                  <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3]">
                    {crop.isDemoRecord ? "Sample Record" : "Recorded by Farmer"} · {crop.location}
                  </p>
                  <h3 className="text-lg font-display font-bold text-[#142018] dark:text-[#ECF2ED]">
                    {getCropLabel(crop.cropId)} ({crop.variety}) —{" "}
                    <span className="tabular-nums">
                      {crop.area} {crop.unit}
                    </span>
                  </h3>
                  <p className="text-xs text-[#4A5D50] dark:text-[#9CB0A3] mt-0.5 font-mono tabular-nums">
                    Planted: {crop.plantingDate} · Expected Harvest: {crop.expectedHarvestDate} (
                    {crop.durationDays}d)
                  </p>
                  {crop.growthStageNote && (
                    <p className="text-xs text-[#1B4D35] dark:text-[#86EFAC] mt-1">
                      Stage note: {crop.growthStageNote}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => {
                    setEditModalCrop(crop);
                    setEditVariety(crop.variety);
                    setEditArea(String(crop.area));
                    setEditStageNote(crop.growthStageNote || "");
                    setEditShareConsent(crop.shareInAggregate !== false);
                  }}
                  className="px-3 py-2 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#F8F9F5] dark:hover:bg-[#1B2B22] cursor-pointer min-h-[40px]"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{t("editCrop")}</span>
                </button>
                <button
                  onClick={() => {
                    setObsCropId(obsCropId === crop.id ? null : crop.id);
                    setObsText("");
                  }}
                  className="px-3 py-2 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#F8F9F5] dark:hover:bg-[#1B2B22] cursor-pointer min-h-[40px]"
                >
                  <MessageSquarePlus className="w-3.5 h-3.5" />
                  <span>{t("addObservation")}</span>
                </button>
                <button
                  onClick={() => {
                    setHarvestModalCrop(crop);
                    setHarvestQty(
                      crop.harvestedQuantityQuintals ? String(crop.harvestedQuantityQuintals) : ""
                    );
                    setSellingPrice(
                      crop.actualSellingPricePerQuintal
                        ? String(crop.actualSellingPricePerQuintal)
                        : ""
                    );
                  }}
                  className="px-3.5 py-2 rounded-xl bg-[#EDF1E7] dark:bg-[#1E3326] text-[#143D29] dark:text-[#86EFAC] text-xs font-semibold hover:bg-[#dfe6d5] dark:hover:bg-[#243B2E] cursor-pointer min-h-[40px]"
                >
                  Log Harvest & Price
                </button>
                <button
                  onClick={() => deletePlantedCrop(crop.id)}
                  aria-label="Delete crop record"
                  className="p-2 text-[#5E7064] hover:text-[#B91C1C] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Inline Observation Entry */}
            {obsCropId === crop.id && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!obsText.trim()) return;
                  const nextObs = [
                    {
                      id: `obs-${Date.now()}`,
                      date: new Date().toISOString().slice(0, 10),
                      note: obsText.trim(),
                    },
                    ...(crop.observations || []),
                  ];
                  updatePlantedCrop(crop.id, { observations: nextObs });
                  setObsText("");
                  setObsCropId(null);
                }}
                className="flex flex-wrap sm:flex-nowrap items-center gap-2 pt-2 border-t border-[#EDF1E7] dark:border-[#24382C]"
              >
                <input
                  type="text"
                  value={obsText}
                  onChange={(e) => setObsText(e.target.value)}
                  placeholder="Write field observation (e.g. flowering started, slight leaf curl)..."
                  className="flex-1 px-3 py-2 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-[#F8F9F5] dark:bg-[#0D1611] text-xs min-h-[40px]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#1B4D35] text-white text-xs font-semibold cursor-pointer min-h-[40px]"
                >
                  {t("save")}
                </button>
              </form>
            )}

            {/* Recorded Observations */}
            {crop.observations && crop.observations.length > 0 && (
              <div className="space-y-1.5 pt-2 border-t border-[#EDF1E7] dark:border-[#24382C]">
                <p className="text-[11px] font-semibold text-[#5E7064] dark:text-[#9CB0A3]">
                  Field Observations ({crop.observations.length})
                </p>
                {crop.observations.slice(0, 3).map((ob) => (
                  <p key={ob.id} className="text-xs text-[#4A5D50] dark:text-[#9CB0A3]">
                    <span className="font-mono text-[11px] text-[#2D7A4D] dark:text-[#86EFAC] mr-2">
                      {ob.date}
                    </span>
                    {ob.note}
                  </p>
                ))}
              </div>
            )}

            {/* Interactive Lifecycle Stepper */}
            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#EDF1E7] dark:border-[#24382C]">
              {STATUS_FLOW.map((st) => {
                const active = crop.status === st;
                return (
                  <button
                    key={st}
                    onClick={() => updateCropStatus(crop.id, st)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? "bg-[#1B4D35] text-white"
                        : "bg-[#F8F9F5] dark:bg-[#0D1611] text-[#4A5D50] dark:text-[#9CB0A3] hover:bg-[#EDF1E7] dark:hover:bg-[#1B2B22]"
                    }`}
                  >
                    {st}
                  </button>
                );
              })}
            </div>

            {/* Post-Harvest Actuals */}
            {(crop.harvestedQuantityQuintals || crop.actualSellingPricePerQuintal) && (
              <div className="p-4 rounded-xl bg-[#F8F9F5] dark:bg-[#0D1611] border border-[#E2E6DC] dark:border-[#24382C] flex flex-wrap items-center gap-6 text-xs">
                <div>
                  <span className="text-[#5E7064] dark:text-[#9CB0A3]">Actual Harvested: </span>
                  <strong className="font-mono tabular-nums text-[#142018] dark:text-[#ECF2ED]">
                    {crop.harvestedQuantityQuintals} Quintals
                  </strong>
                </div>
                {crop.actualSellingPricePerQuintal && (
                  <div>
                    <span className="text-[#5E7064] dark:text-[#9CB0A3]">
                      Actual Selling Price:{" "}
                    </span>
                    <strong className="font-mono tabular-nums text-[#15803D] dark:text-[#86EFAC]">
                      ₹{crop.actualSellingPricePerQuintal.toLocaleString("en-IN")} / Quintal
                    </strong>
                  </div>
                )}
                {crop.buyerOrMandi && (
                  <div>
                    <span className="text-[#5E7064] dark:text-[#9CB0A3]">Market / Buyer: </span>
                    <strong className="text-[#142018] dark:text-[#ECF2ED]">
                      {crop.buyerOrMandi}
                    </strong>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Harvest Logging Modal */}
      {harvestModalCrop && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveHarvest}
            className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center gap-2 text-[#1B4D35] dark:text-[#86EFAC]">
              <CheckCircle2 className="w-5 h-5" />
              <h3 className="text-lg font-display font-bold text-[#142018] dark:text-[#ECF2ED]">
                Record Actual Harvest & Sale
              </h3>
            </div>
            <p className="text-xs text-[#4A5D50] dark:text-[#9CB0A3]">
              Crop: <strong>{harvestModalCrop.cropName}</strong> ({harvestModalCrop.variety})
            </p>
            <div>
              <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                Actual Harvested Quantity (Quintals)
              </label>
              <input
                type="number"
                step="0.5"
                required
                value={harvestQty}
                onChange={(e) => setHarvestQty(e.target.value)}
                placeholder="e.g. 42"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                Actual Harvest Date
              </label>
              <input
                type="date"
                value={harvestDate}
                onChange={(e) => setHarvestDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                Actual Selling Price (₹ / Quintal)
              </label>
              <input
                type="number"
                value={sellingPrice}
                onChange={(e) => setSellingPrice(e.target.value)}
                placeholder="e.g. 2400"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                Market / Buyer Info
              </label>
              <input
                type="text"
                value={buyerMandi}
                onChange={(e) => setBuyerMandi(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setHarvestModalCrop(null)}
                className="px-4 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] text-sm font-medium cursor-pointer"
              >
                {t("cancel")}
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#1B4D35] text-white text-sm font-semibold cursor-pointer"
              >
                Save Harvest Entry
              </button>
            </div>
          </form>
        </div>
      )}
      {/* Edit Crop Modal */}
      {editModalCrop && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updatePlantedCrop(editModalCrop.id, {
                variety: editVariety.trim() || editModalCrop.variety,
                area: Number(editArea) || editModalCrop.area,
                growthStageNote: editStageNote.trim() || undefined,
                shareInAggregate: editShareConsent,
              });
              setEditModalCrop(null);
            }}
            className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <h3 className="text-lg font-display font-bold">
              {t("editCrop")} — {getCropLabel(editModalCrop.cropId)}
            </h3>
            <div>
              <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                Variety
              </label>
              <input
                type="text"
                value={editVariety}
                onChange={(e) => setEditVariety(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                Area ({editModalCrop.unit})
              </label>
              <input
                type="number"
                step="0.1"
                value={editArea}
                onChange={(e) => setEditArea(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                Growth Stage Note
              </label>
              <input
                type="text"
                value={editStageNote}
                onChange={(e) => setEditStageNote(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
              />
            </div>
            <label className="flex items-start gap-2.5 text-xs text-[#4A5D50] dark:text-[#9CB0A3] cursor-pointer">
              <input
                type="checkbox"
                checked={editShareConsent}
                onChange={(e) => setEditShareConsent(e.target.checked)}
                className="mt-0.5 accent-[#1B4D35]"
              />
              <span>{t("shareAggregateConsent")} (personal name & phone are never shown).</span>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditModalCrop(null)}
                className="px-4 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] text-sm font-medium cursor-pointer"
              >
                {t("cancel")}
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#1B4D35] text-white text-sm font-semibold cursor-pointer"
              >
                {t("save")}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
