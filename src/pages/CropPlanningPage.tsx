import React, { useState } from "react";
import { AlertTriangle, ArrowRight, CheckCircle2, Info, Sprout } from "lucide-react";
import { useApp } from "../context/AppContext";
import { CropPlanningReport, LandUnit, RiskLevel } from "../types/krishi";

export const CropPlanningPage: React.FC = () => {
  const {
    user,
    cropCatalog,
    plannedReports,
    createCropPlan,
    addPlantedCrop,
    navigate,
    getCropLabel,
    t,
  } = useApp();

  const [selectedCropId, setSelectedCropId] = useState(cropCatalog[0]?.id || "tomato");
  const selectedCrop = cropCatalog.find((c) => c.id === selectedCropId) || cropCatalog[0];

  const [variety, setVariety] = useState(selectedCrop?.varieties[0] || "Arka Rakshak");
  const [allocatedArea, setAllocatedArea] = useState("1.5");
  const [unit, setUnit] = useState<LandUnit>(user?.landUnit || "Acres");
  const [expectedPlantingDate, setExpectedPlantingDate] = useState("2026-12-26");
  const [expectedDurationDays, setExpectedDurationDays] = useState(
    String(selectedCrop?.defaultDurationDays || 105)
  );
  const [expectedHarvestPeriod, setExpectedHarvestPeriod] = useState("Feb - Mar 2027");
  const [locationLabel, setLocationLabel] = useState(
    `${user?.taluk || "Malur"}, ${user?.district || "Kolar"}, ${user?.state || "Karnataka"}`
  );

  const [activeReport, setActiveReport] = useState<CropPlanningReport | null>(
    plannedReports[0] || null
  );
  const [convertedToast, setConvertedToast] = useState(false);

  const handleCropChange = (nextId: string) => {
    setSelectedCropId(nextId);
    const crop = cropCatalog.find((c) => c.id === nextId);
    if (crop) {
      setVariety(crop.varieties[0] || "");
      setExpectedDurationDays(String(crop.defaultDurationDays));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const report = createCropPlan({
      cropId: selectedCrop.id,
      cropName: selectedCrop.name.en,
      variety: variety.trim() || "Standard",
      allocatedArea: Number(allocatedArea) || 1,
      unit,
      expectedPlantingDate,
      expectedDurationDays: Number(expectedDurationDays) || selectedCrop.defaultDurationDays,
      expectedHarvestPeriod,
      locationLabel: locationLabel.trim() || "Kolar, Karnataka",
    });
    setActiveReport(report);
  };

  const handleConvertToPlanted = (report: CropPlanningReport) => {
    const start = new Date(report.input.expectedPlantingDate);
    const harvest = new Date(start.getTime() + report.input.expectedDurationDays * 86400000);
    addPlantedCrop({
      cropId: report.input.cropId,
      cropName: report.input.cropName,
      variety: report.input.variety,
      area: report.input.allocatedArea,
      unit: report.input.unit,
      plantingDate: report.input.expectedPlantingDate,
      expectedHarvestDate: harvest.toISOString().slice(0, 10),
      durationDays: report.input.expectedDurationDays,
      location: report.input.locationLabel,
      status: "Planted",
    });
    setConvertedToast(true);
    setTimeout(() => setConvertedToast(false), 3500);
  };

  const riskColor = (risk: RiskLevel) =>
    risk === "High"
      ? "text-[#B91C1C] dark:text-[#FCA5A5]"
      : risk === "Moderate"
      ? "text-[#B45309] dark:text-[#FDE68A]"
      : "text-[#15803D] dark:text-[#86EFAC]";

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#2D7A4D] dark:text-[#86EFAC]">
              Pre-Planting Intelligence
            </p>
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[#142018] dark:text-[#ECF2ED] mt-0.5">
              {t("navPlan")}
            </h2>
            <p className="text-sm text-[#4A5D50] dark:text-[#9CB0A3] mt-1 max-w-2xl">
              Check regional cultivation pressure, estimated harvest-window supply, and historical
              mandi prices before purchasing seeds.
            </p>
          </div>
          <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3] max-w-xs">
            {t("noPriceGuarantee")}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Planning Input Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-4 bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-4"
        >
          <h3 className="text-base font-display font-bold text-[#142018] dark:text-[#ECF2ED]">
            Enter Planned Crop Details
          </h3>

          <div>
            <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
              Crop Name
            </label>
            <select
              value={selectedCropId}
              onChange={(e) => handleCropChange(e.target.value)}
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
              Crop Variety
            </label>
            <select
              value={variety}
              onChange={(e) => setVariety(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
            >
              {selectedCrop.varieties.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                Allocated Area
              </label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                value={allocatedArea}
                onChange={(e) => setAllocatedArea(e.target.value)}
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

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                Expected Planting Date
              </label>
              <input
                type="date"
                value={expectedPlantingDate}
                onChange={(e) => setExpectedPlantingDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                Duration (Days)
              </label>
              <input
                type="number"
                min="30"
                max="365"
                value={expectedDurationDays}
                onChange={(e) => setExpectedDurationDays(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
              Expected Harvest Period
            </label>
            <input
              type="text"
              value={expectedHarvestPeriod}
              onChange={(e) => setExpectedHarvestPeriod(e.target.value)}
              placeholder="e.g. Feb - Mar 2027"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
              Farm Location
            </label>
            <input
              type="text"
              value={locationLabel}
              onChange={(e) => setLocationLabel(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 px-5 rounded-xl bg-[#1B4D35] text-white font-semibold text-sm hover:bg-[#143D29] transition-colors cursor-pointer min-h-[48px]"
          >
            Generate Crop Planning Report
          </button>
        </form>

        {/* Detailed 6-Section Analysis Output */}
        <div className="lg:col-span-8 space-y-5">
          {!activeReport ? (
            <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-8 text-center text-sm text-[#5E7064] dark:text-[#9CB0A3]">
              Submit your planned crop details on the left to view regional supply, price ranges,
              and risk analysis.
            </div>
          ) : (
            <>
              {/* Report Header + Transparency Strip */}
              <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3]">
                      Source: {activeReport.riskAnalysis.dataSource} · Updated{" "}
                      {activeReport.riskAnalysis.lastUpdated} · Confidence:{" "}
                      {activeReport.riskAnalysis.confidenceLabel}
                    </p>
                    <h3 className="text-xl font-display font-bold text-[#142018] dark:text-[#ECF2ED] mt-1">
                      {getCropLabel(activeReport.input.cropId)} ({activeReport.input.variety}) —{" "}
                      {activeReport.input.allocatedArea} {activeReport.input.unit}
                    </h3>
                    <p className="text-xs text-[#4A5D50] dark:text-[#9CB0A3] mt-0.5">
                      Harvest Window: {activeReport.input.expectedHarvestPeriod} · Location:{" "}
                      {activeReport.input.locationLabel}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => handleConvertToPlanted(activeReport)}
                      className="px-4 py-2 rounded-xl bg-[#D99B26] text-[#142018] text-xs font-semibold hover:bg-[#eab03e] cursor-pointer min-h-[40px]"
                    >
                      Mark as Already Planted
                    </button>
                  </div>
                </div>

                {convertedToast && (
                  <div className="p-3 rounded-xl bg-[#F0FDF4] dark:bg-[#163322] border border-[#BBF7D0] dark:border-[#245C3A] text-xs text-[#166534] dark:text-[#86EFAC] flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <CheckCircle2 className="w-4 h-4" />
                      Added to “Already Planted” records.
                    </span>
                    <button
                      onClick={() => navigate("planted")}
                      className="font-semibold underline cursor-pointer"
                    >
                      View Planted Crops
                    </button>
                  </div>
                )}

                {/* E. Risk Summary Headline */}
                <div className="p-4 rounded-xl bg-[#F8F9F5] dark:bg-[#0D1611] border border-[#E2E6DC] dark:border-[#24382C] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-[#5E7064] dark:text-[#9CB0A3]">
                      E. Overall Harvest Market Risk
                    </p>
                    <p
                      className={`text-lg font-display font-bold flex items-center gap-2 ${riskColor(
                        activeReport.riskAnalysis.overallRisk
                      )}`}
                    >
                      <AlertTriangle className="w-5 h-5" />
                      <span>{activeReport.riskAnalysis.overallRisk} Market Risk</span>
                    </p>
                    <p className="text-xs text-[#4A5D50] dark:text-[#9CB0A3]">
                      {activeReport.riskAnalysis.explanation}
                    </p>
                  </div>
                  <div className="text-left sm:text-right shrink-0">
                    <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3]">
                      D. Estimated Harvest Price Band
                    </p>
                    <p className="text-xl font-display font-bold text-[#142018] dark:text-[#ECF2ED] tabular-nums">
                      ₹{activeReport.priceEstimation.estimatedMinPerQuintal.toLocaleString("en-IN")}{" "}
                      – ₹
                      {activeReport.priceEstimation.estimatedMaxPerQuintal.toLocaleString("en-IN")}
                    </p>
                    <p className="text-[11px] text-[#5E7064] dark:text-[#9CB0A3]">
                      per Quintal (Indicative only)
                    </p>
                  </div>
                </div>
              </div>

              {/* A & B: Regional Cultivation & Supply Analysis */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-3">
                  <h4 className="text-sm font-display font-bold text-[#142018] dark:text-[#ECF2ED]">
                    A. Regional Cultivation Info
                  </h4>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <p className="text-[#5E7064] dark:text-[#9CB0A3]">
                        Farmers Reporting (Sample)
                      </p>
                      <p className="text-lg font-bold font-mono tabular-nums text-[#142018] dark:text-[#ECF2ED]">
                        {activeReport.regionalInfo.farmersReportingCount}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#5E7064] dark:text-[#9CB0A3]">Cultivation Level</p>
                      <p
                        className={`text-lg font-bold ${riskColor(
                          activeReport.regionalInfo.cultivationLevel
                        )}`}
                      >
                        {activeReport.regionalInfo.cultivationLevel}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#5E7064] dark:text-[#9CB0A3]">
                        Already Planted (Reported)
                      </p>
                      <p className="text-base font-bold font-mono tabular-nums text-[#142018] dark:text-[#ECF2ED]">
                        {activeReport.regionalInfo.alreadyPlantedAcres} ac
                      </p>
                    </div>
                    <div>
                      <p className="text-[#5E7064] dark:text-[#9CB0A3]">
                        Planned Area (Reported)
                      </p>
                      <p className="text-base font-bold font-mono tabular-nums text-[#142018] dark:text-[#ECF2ED]">
                        {activeReport.regionalInfo.reportedPlannedAcres} ac
                      </p>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-[#EDF1E7] dark:border-[#24382C] text-xs text-[#4A5D50] dark:text-[#9CB0A3]">
                    <p>
                      Estimated District Total:{" "}
                      <strong className="font-mono tabular-nums text-[#142018] dark:text-[#ECF2ED]">
                        ~{activeReport.regionalInfo.estimatedRegionalAcres.toLocaleString("en-IN")}{" "}
                        ac
                      </strong>
                    </p>
                    <p className="text-[11px] text-[#5E7064] dark:text-[#9CB0A3] mt-1">
                      {activeReport.regionalInfo.coverageNote}
                    </p>
                  </div>
                </div>

                <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-3">
                  <h4 className="text-sm font-display font-bold text-[#142018] dark:text-[#ECF2ED]">
                    B. Supply & Concentration Analysis
                  </h4>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <p className="text-[#5E7064] dark:text-[#9CB0A3]">Expected Harvest Supply</p>
                      <p
                        className={`text-lg font-bold ${riskColor(
                          activeReport.supplyAnalysis.expectedSupplyLevel
                        )}`}
                      >
                        {activeReport.supplyAnalysis.expectedSupplyLevel}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#5E7064] dark:text-[#9CB0A3]">Crop Concentration</p>
                      <p className="text-lg font-bold font-mono tabular-nums text-[#142018] dark:text-[#ECF2ED]">
                        {activeReport.supplyAnalysis.regionalConcentrationPct}%
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-[#4A5D50] dark:text-[#9CB0A3] leading-relaxed">
                    {activeReport.supplyAnalysis.seasonComparisonText}
                  </p>
                  <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3] pt-2 border-t border-[#EDF1E7] dark:border-[#24382C]">
                    Imbalance Note: {activeReport.riskAnalysis.imbalanceNote}
                  </p>
                </div>
              </div>

              {/* C & D: Market & Price Estimation Factors */}
              <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-4">
                <h4 className="text-sm font-display font-bold text-[#142018] dark:text-[#ECF2ED]">
                  C & D. Historical Mandi Reference vs. Future Indicative Range
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs border-b border-[#EDF1E7] dark:border-[#24382C] pb-4">
                  <div>
                    <p className="text-[#5E7064] dark:text-[#9CB0A3]">Historical Modal Price</p>
                    <p className="text-lg font-bold font-mono tabular-nums text-[#142018] dark:text-[#ECF2ED]">
                      ₹
                      {activeReport.marketAnalysis.historicalModalPricePerQuintal.toLocaleString(
                        "en-IN"
                      )}{" "}
                      / qtl
                    </p>
                    <p className="text-[#5E7064] dark:text-[#9CB0A3] tabular-nums">
                      Range ₹{activeReport.marketAnalysis.historicalMinPrice.toLocaleString("en-IN")}
                      –₹{activeReport.marketAnalysis.historicalMaxPrice.toLocaleString("en-IN")}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#5E7064] dark:text-[#9CB0A3]">Arrival & Demand Signal</p>
                    <p className="text-base font-bold text-[#142018] dark:text-[#ECF2ED]">
                      {activeReport.marketAnalysis.arrivalTrend} Arrivals ·{" "}
                      {activeReport.marketAnalysis.demandIndicator} Demand
                    </p>
                  </div>
                  <div>
                    <p className="text-[#5E7064] dark:text-[#9CB0A3]">Estimated Harvest Window</p>
                    <p className="text-base font-bold text-[#142018] dark:text-[#ECF2ED]">
                      {activeReport.priceEstimation.expectedHarvestMonth}
                    </p>
                  </div>
                </div>
                <p className="text-xs text-[#4A5D50] dark:text-[#9CB0A3]">
                  {activeReport.marketAnalysis.seasonalPatternNote}
                </p>
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-[#142018] dark:text-[#ECF2ED]">
                    Factors Influencing Indicative Estimate:
                  </p>
                  <ul className="text-xs text-[#4A5D50] dark:text-[#9CB0A3] space-y-1 list-disc list-inside">
                    {activeReport.priceEstimation.influencingFactors.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* F. Alternative Crop Suggestions */}
              <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-display font-bold text-[#142018] dark:text-[#ECF2ED]">
                      F. Alternative Crops Matched to Your Soil & Water
                    </h4>
                    <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3]">
                      Soil: {user?.soilType || "Red Loamy"} · Water:{" "}
                      {user?.waterAvailability || "Moderate"}
                    </p>
                  </div>
                  <Sprout className="w-5 h-5 text-[#2D7A4D] dark:text-[#86EFAC]" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {activeReport.alternatives.map((alt) => (
                    <div
                      key={alt.cropName}
                      className="p-4 rounded-xl bg-[#F8F9F5] dark:bg-[#0D1611] border border-[#E2E6DC] dark:border-[#24382C] space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-display font-bold text-sm text-[#142018] dark:text-[#ECF2ED]">
                          {alt.cropName}
                        </p>
                        <span className={`text-xs font-semibold ${riskColor(alt.riskLevel)}`}>
                          {alt.riskLevel} Risk
                        </span>
                      </div>
                      <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3] tabular-nums">
                        {alt.durationDays} days · {alt.waterNeed} water
                      </p>
                      <p className="text-xs text-[#4A5D50] dark:text-[#9CB0A3]">{alt.reason}</p>
                      <p className="text-xs text-[#1B4D35] dark:text-[#86EFAC] font-medium">
                        {alt.marketOutlook}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-[#5E7064] dark:text-[#9CB0A3]">
                <Info className="w-4 h-4 shrink-0" />
                <span>{t("noPriceGuarantee")}</span>
                <button
                  onClick={() => navigate("predictions")}
                  className="ml-auto font-semibold text-[#1B4D35] dark:text-[#86EFAC] inline-flex items-center gap-1 hover:underline cursor-pointer"
                >
                  <span>View 10-Month Price Predictions</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
