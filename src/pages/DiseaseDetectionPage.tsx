import React, { useState } from "react";
import { AlertTriangle, Camera, CheckCircle2, ImagePlus, Loader2, ShieldAlert } from "lucide-react";
import { useApp } from "../context/AppContext";
import { DiseaseAnalysisRecord } from "../types/krishi";

export const DiseaseDetectionPage: React.FC = () => {
  const {
    user,
    language,
    cropCatalog,
    diseaseAnalyses,
    addDiseaseAnalysis,
    updateDiseaseFeedback,
    getCropLabel,
    isOnline,
    t,
  } = useApp();

  const [selectedCrop, setSelectedCrop] = useState(cropCatalog[0]?.name.en || "Tomato");
  const [growthStage, setGrowthStage] = useState("Vegetative / Flowering");
  const [symptoms, setSymptoms] = useState("");
  const [imageData, setImageData] = useState<{
    base64: string;
    mimeType: string;
    previewUrl: string;
  } | null>(null);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DiseaseAnalysisRecord | null>(
    diseaseAnalyses[0] || null
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        const [meta, base64] = reader.result.split(",");
        const mimeMatch = meta.match(/data:(.*?);base64/);
        setImageData({
          base64,
          mimeType: mimeMatch?.[1] || file.type || "image/jpeg",
          previewUrl: reader.result,
        });
        setError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageData) {
      setError("Please upload or capture a clear photograph of the affected plant or leaf.");
      return;
    }
    if (!isOnline) {
      setError(t("offlineAiNotice"));
      return;
    }

    setError(null);
    setIsAnalyzing(true);
    try {
      const response = await fetch("/api/ai/disease-detect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: imageData.base64,
          imageMimeType: imageData.mimeType,
          cropName: selectedCrop,
          growthStage,
          symptoms,
          soilType: user?.soilType || "Unknown",
          language,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Unable to analyze plant image.");
      }

      const record: DiseaseAnalysisRecord = {
        id: `dis-${Date.now()}`,
        createdAt: data.analyzedAt || new Date().toISOString(),
        cropName: selectedCrop,
        growthStage,
        symptomsInput: symptoms,
        imagePreviewUrl: imageData.previewUrl,
        cropIdentification: data.cropIdentification,
        possibleCondition: data.possibleCondition,
        confidenceScore: data.confidenceScore,
        confidenceLevel: data.confidenceLevel,
        needsBetterPhoto: data.needsBetterPhoto,
        photoRetakeTip: data.photoRetakeTip,
        visibleSymptoms: data.visibleSymptoms || [],
        possibleCauses: data.possibleCauses || [],
        immediatePrecautions: data.immediatePrecautions || [],
        preventionMethods: data.preventionMethods || [],
        treatmentGuidance: data.treatmentGuidance,
        fertilizerAndPestNotes: data.fertilizerAndPestNotes,
        whenToContactExpert: data.whenToContactExpert,
        disclaimer: data.disclaimer || t("preliminaryWarning"),
        source: data.source || "Gemini Vision Assessment",
        isDemoRecord: false,
        feedbackStatus: "Pending",
      };

      addDiseaseAnalysis(record);
      setResult(record);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to inspect image.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Preliminary Disclaimer Banner */}
      <div className="rounded-2xl bg-[#FEF9E7] dark:bg-[#2F240A] border border-[#F3D999] dark:border-[#6B4E12] p-4 flex items-start gap-3 text-sm text-[#713F12] dark:text-[#FDE68A]">
        <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-[#B97E14] dark:text-[#FDE047]" />
        <div>
          <p className="font-semibold">Preliminary Plant Inspection Notice</p>
          <p className="text-xs mt-0.5">{t("preliminaryWarning")}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Upload & Symptoms Form */}
        <form
          onSubmit={handleAnalyze}
          className="lg:col-span-5 bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-4"
        >
          <h2 className="text-lg font-display font-bold text-[#142018] dark:text-[#ECF2ED]">
            Identify Plant Disease
          </h2>

          {/* Image Preview / Drop Area */}
          <div className="rounded-2xl border-2 border-dashed border-[#C9D2C5] dark:border-[#2C4235] bg-[#F8F9F5] dark:bg-[#0D1611] p-5 text-center space-y-3">
            {imageData ? (
              <div className="space-y-3">
                <img
                  src={imageData.previewUrl}
                  alt="Selected leaf preview"
                  referrerPolicy="no-referrer"
                  className="max-h-56 mx-auto rounded-xl object-contain"
                />
                <button
                  type="button"
                  onClick={() => setImageData(null)}
                  className="text-xs font-semibold text-[#B91C1C] dark:text-[#FCA5A5] hover:underline cursor-pointer"
                >
                  Choose a different photo
                </button>
              </div>
            ) : (
              <div className="py-4 space-y-3">
                <p className="text-sm font-medium text-[#142018] dark:text-[#ECF2ED]">
                  Take a clear daylight photo of the affected leaf, stem, or fruit
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B4D35] text-white text-xs font-semibold cursor-pointer hover:bg-[#143D29] min-h-[44px]">
                    <ImagePlus className="w-4 h-4" />
                    <span>{t("galleryButton")}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="sr-only"
                    />
                  </label>
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#C9D2C5] dark:border-[#2C4235] bg-white dark:bg-[#142019] text-[#142018] dark:text-[#ECF2ED] text-xs font-semibold cursor-pointer hover:bg-[#EDF1E7] dark:hover:bg-[#1B2B22] min-h-[44px]">
                    <Camera className="w-4 h-4 text-[#1B4D35] dark:text-[#86EFAC]" />
                    <span>{t("cameraButton")}</span>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handleFileChange}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
              Select Crop
            </label>
            <select
              value={selectedCrop}
              onChange={(e) => setSelectedCrop(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
            >
              {cropCatalog.map((c) => (
                <option key={c.id} value={c.name.en}>
                  {getCropLabel(c.id)} ({c.name.en})
                </option>
              ))}
              <option value="Other Crop">Other Crop</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
              Crop Growth Stage
            </label>
            <select
              value={growthStage}
              onChange={(e) => setGrowthStage(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
            >
              <option value="Seedling / Nursery">Seedling / Nursery</option>
              <option value="Vegetative / Flowering">Vegetative / Flowering</option>
              <option value="Fruiting / Pod Filling">Fruiting / Pod Filling</option>
              <option value="Near Harvest">Near Harvest</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
              Describe Visible Symptoms (Optional)
            </label>
            <textarea
              rows={3}
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder="e.g. Yellow rings on lower leaves, curling at tips, insects under leaves..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-[#FEF2F2] dark:bg-[#3A1616] border border-[#FECACA] dark:border-[#7F1D1D] text-xs text-[#991B1B] dark:text-[#FCA5A5]"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isAnalyzing}
            className="w-full py-3.5 px-5 rounded-xl bg-[#1B4D35] text-white font-semibold text-sm hover:bg-[#143D29] disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer min-h-[48px]"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Analyzing Leaf Image...</span>
              </>
            ) : (
              <span>{t("submit")}</span>
            )}
          </button>
        </form>

        {/* Structured Result Card */}
        <div className="lg:col-span-7 space-y-4">
          {!result ? (
            <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-8 text-center text-sm text-[#5E7064] dark:text-[#9CB0A3]">
              Upload a crop photograph to view preliminary identification, safe precautions, and
              prevention guidance.
            </div>
          ) : (
            <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start gap-4 pb-4 border-b border-[#E2E6DC] dark:border-[#24382C]">
                <img
                  src={result.imagePreviewUrl}
                  alt={result.cropName}
                  referrerPolicy="no-referrer"
                  className="w-24 h-24 rounded-xl object-cover border border-[#E2E6DC] dark:border-[#24382C] shrink-0"
                />
                <div className="flex-1 space-y-1">
                  <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3]">
                    {result.source} · {new Date(result.createdAt).toLocaleDateString()}
                    {result.isDemoRecord ? " · Sample Record" : ""}
                  </p>
                  <h3 className="text-xl font-display font-bold text-[#142018] dark:text-[#ECF2ED]">
                    {result.possibleCondition}
                  </h3>
                  <p className="text-xs text-[#4A5D50] dark:text-[#9CB0A3]">
                    Crop Identified: <strong>{result.cropIdentification}</strong> · Confidence:{" "}
                    <strong className="font-mono tabular-nums">
                      {result.confidenceLevel} ({result.confidenceScore}%)
                    </strong>
                  </p>
                </div>
              </div>

              {result.needsBetterPhoto && (
                <div className="p-4 rounded-xl bg-[#FEF2F2] dark:bg-[#3A1616] border border-[#FECACA] dark:border-[#7F1D1D] text-xs text-[#991B1B] dark:text-[#FCA5A5] flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Low Image Confidence — Please Retake Photo</p>
                    <p className="mt-0.5">{result.photoRetakeTip}</p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-[#F8F9F5] dark:bg-[#0D1611] border border-[#E2E6DC] dark:border-[#24382C] space-y-2">
                  <p className="font-semibold text-[#142018] dark:text-[#ECF2ED] text-sm">
                    Visible Symptoms
                  </p>
                  <ul className="list-disc list-inside space-y-1 text-[#4A5D50] dark:text-[#9CB0A3]">
                    {result.visibleSymptoms.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
                <div className="p-4 rounded-xl bg-[#F8F9F5] dark:bg-[#0D1611] border border-[#E2E6DC] dark:border-[#24382C] space-y-2">
                  <p className="font-semibold text-[#142018] dark:text-[#ECF2ED] text-sm">
                    Possible Causes
                  </p>
                  <ul className="list-disc list-inside space-y-1 text-[#4A5D50] dark:text-[#9CB0A3]">
                    {result.possibleCauses.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1.5">
                  <p className="font-semibold text-[#142018] dark:text-[#ECF2ED] text-sm">
                    Recommended Immediate Precautions
                  </p>
                  <ul className="list-disc list-inside space-y-1 text-[#4A5D50] dark:text-[#9CB0A3]">
                    {result.immediatePrecautions.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-1.5">
                  <p className="font-semibold text-[#142018] dark:text-[#ECF2ED] text-sm">
                    Prevention Methods
                  </p>
                  <ul className="list-disc list-inside space-y-1 text-[#4A5D50] dark:text-[#9CB0A3]">
                    {result.preventionMethods.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#F8F9F5] dark:bg-[#0D1611] border border-[#E2E6DC] dark:border-[#24382C] space-y-2 text-xs">
                <p className="font-semibold text-[#142018] dark:text-[#ECF2ED] text-sm">
                  Safe Treatment & Nutrient Guidance
                </p>
                <p className="text-[#4A5D50] dark:text-[#9CB0A3] leading-relaxed">
                  {result.treatmentGuidance}
                </p>
                <p className="text-[#4A5D50] dark:text-[#9CB0A3] leading-relaxed">
                  <strong className="text-[#142018] dark:text-[#ECF2ED]">
                    Fertilizer / IPM Note:
                  </strong>{" "}
                  {result.fertilizerAndPestNotes}
                </p>
                <p className="text-[#1B4D35] dark:text-[#86EFAC] font-medium pt-1">
                  When to Contact Expert: {result.whenToContactExpert}
                </p>
              </div>

              <div className="pt-2 border-t border-[#E2E6DC] dark:border-[#24382C] flex flex-wrap items-center justify-between gap-3 text-xs">
                <span className="text-[#5E7064] dark:text-[#9CB0A3]">{result.disclaimer}</span>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[#5E7064] dark:text-[#9CB0A3]">Feedback:</span>
                  <button
                    onClick={() => updateDiseaseFeedback(result.id, "Helpful")}
                    className={`px-2.5 py-1 rounded-lg border text-xs font-medium cursor-pointer inline-flex items-center gap-1 ${
                      result.feedbackStatus === "Helpful"
                        ? "bg-[#EDF1E7] dark:bg-[#1E3326] border-[#1B4D35] text-[#1B4D35] dark:text-[#86EFAC]"
                        : "border-[#D4DBD0] dark:border-[#2C4235] text-[#4A5D50] dark:text-[#9CB0A3]"
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Helpful
                  </button>
                  <button
                    onClick={() => updateDiseaseFeedback(result.id, "Flagged")}
                    className={`px-2.5 py-1 rounded-lg border text-xs font-medium cursor-pointer ${
                      result.feedbackStatus === "Flagged"
                        ? "bg-[#FEF2F2] dark:bg-[#3A1616] border-[#B91C1C] text-[#B91C1C] dark:text-[#FCA5A5]"
                        : "border-[#D4DBD0] dark:border-[#2C4235] text-[#4A5D50] dark:text-[#9CB0A3]"
                    }`}
                  >
                    Needs Expert Review
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
