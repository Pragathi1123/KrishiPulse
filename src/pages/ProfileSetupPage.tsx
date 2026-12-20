import React, { useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, MapPin, Sprout } from "lucide-react";
import { useApp } from "../context/AppContext";
import { INDIA_LOCATIONS } from "../data/demoData";
import { LANGUAGES } from "../i18n/translations";
import { IrrigationSource, LandUnit, LanguageCode, SoilType } from "../types/krishi";
import { LanguageSelector } from "../components/LanguageSelector";
import { SearchableSelect } from "../components/SearchableSelect";

export const ProfileSetupPage: React.FC = () => {
  const { user, completeProfileSetup, logout, t } = useApp();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [error, setError] = useState<string | null>(null);

  // Step 1: Personal
  const [fullName, setFullName] = useState(user?.name || "");
  const [age, setAge] = useState(user?.age ? String(user.age) : "38");
  const [mobile, setMobile] = useState(user?.mobile || "");
  const [email, setEmail] = useState(user?.email || "");
  const [prefLang, setPrefLang] = useState<LanguageCode>(user?.preferredLanguage || "en");

  // Step 2: Location
  const [stateName, setStateName] = useState(user?.state || "Karnataka");
  const [district, setDistrict] = useState(user?.district || "Kolar");
  const [taluk, setTaluk] = useState(user?.taluk || "Malur");
  const [hobli, setHobli] = useState(user?.hobli || "Kasaba");
  const [postOffice, setPostOffice] = useState(user?.postOffice || "");
  const [village, setVillage] = useState(user?.village || "");

  // Step 3: Land & Irrigation
  const [landArea, setLandArea] = useState(String(user?.landArea || 2.5));
  const [landUnit, setLandUnit] = useState<LandUnit>(user?.landUnit || "Acres");
  const [soilType, setSoilType] = useState<SoilType>(user?.soilType || "Red Loamy");
  const [irrigation, setIrrigation] = useState<IrrigationSource>(
    user?.irrigation || "Borewell"
  );
  const [waterAvailability, setWaterAvailability] = useState<"Abundant" | "Moderate" | "Scarce">(
    user?.waterAvailability || "Moderate"
  );

  const states = Array.from(new Set(INDIA_LOCATIONS.map((l) => l.state)));
  const districts = INDIA_LOCATIONS.filter((l) => l.state === stateName);
  const districtGeo = districts.find((d) => d.district === district) || districts[0];

  const handleNext = () => {
    setError(null);
    if (step === 1) {
      if (fullName.trim().length < 2) {
        setError("Please enter your full name.");
        return;
      }
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    }
  };

  const handleComplete = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const areaNum = Number(landArea);
    if (!Number.isFinite(areaNum) || areaNum <= 0) {
      setError("Please enter a valid total land area greater than 0.");
      return;
    }

    completeProfileSetup({
      id: user?.id || `farmer-${Date.now()}`,
      role: "farmer",
      name: fullName.trim(),
      age: Number(age) || undefined,
      mobile: mobile.trim(),
      email: email.trim() || undefined,
      state: stateName,
      district,
      taluk,
      hobli: hobli.trim() || "Main",
      postOffice: postOffice.trim() || undefined,
      village: village.trim() || `${taluk} Area`,
      preferredLanguage: prefLang,
      landArea: areaNum,
      landUnit,
      soilType,
      irrigation,
      waterAvailability,
      registeredAt: user?.registeredAt || new Date().toISOString(),
      profileCompleted: true,
      isDemoAccount: false,
      authProvider: user?.authProvider || "local-server",
      firebaseUid: user?.firebaseUid,
    });
  };

  return (
    <div className="min-h-screen bg-[#F8F9F5] dark:bg-[#0D1611] text-[#142018] dark:text-[#ECF2ED] flex flex-col">
      <header className="bg-white dark:bg-[#142019] border-b border-[#E2E6DC] dark:border-[#24382C] px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#1B4D35] text-white flex items-center justify-center">
            <Sprout className="w-4 h-4" />
          </div>
          <span className="font-display font-bold text-lg">KrishiPulse</span>
        </div>
        <div className="flex items-center gap-3">
          <LanguageSelector compact />
          <button
            onClick={logout}
            className="text-xs font-medium text-[#5E7064] dark:text-[#9CB0A3] hover:underline cursor-pointer"
          >
            {t("logout")}
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 py-8">
        <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#2D7A4D] dark:text-[#86EFAC] tabular-nums">
              Step {step} of 3
            </p>
            <h1 className="text-2xl font-display font-bold">{t("setupTitle")}</h1>
            <p className="text-sm text-[#4A5D50] dark:text-[#9CB0A3]">{t("setupSubtitle")}</p>

            {/* Progress Bar */}
            <div className="grid grid-cols-3 gap-2 pt-2">
              {[1, 2, 3].map((s) => (
                <div
                  key={s}
                  className={`h-1.5 rounded-full transition-colors ${
                    s <= step ? "bg-[#1B4D35] dark:bg-[#3A965E]" : "bg-[#E2E6DC] dark:bg-[#24382C]"
                  }`}
                />
              ))}
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-[#FEF2F2] dark:bg-[#3A1616] border border-[#FECACA] dark:border-[#7F1D1D] text-xs text-[#991B1B] dark:text-[#FCA5A5]"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleComplete} className="space-y-5">
            {step === 1 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Shivakumar Gowda"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[46px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                    Age
                  </label>
                  <input
                    type="number"
                    min="18"
                    max="100"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[46px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                    Preferred Language
                  </label>
                  <select
                    value={prefLang}
                    onChange={(e) => setPrefLang(e.target.value as LanguageCode)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[46px]"
                  >
                    {LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.nativeName} ({l.englishName})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[46px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                    Email Address (Optional)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[46px]"
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div className="p-3.5 rounded-xl bg-[#F1F4EC] dark:bg-[#1B2B22] text-xs text-[#1B4D35] dark:text-[#86EFAC] flex items-center gap-2">
                  <MapPin className="w-4 h-4 shrink-0" />
                  <span>
                    This village becomes your default location for nearby mandis, weather, and crop
                    planning.
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <SearchableSelect
                    label="State"
                    value={stateName}
                    options={states}
                    searchPlaceholder="Search state..."
                    onChange={(val) => {
                      setStateName(val);
                      const first = INDIA_LOCATIONS.find((l) => l.state === val);
                      if (first) {
                        setDistrict(first.district);
                        setTaluk(first.taluks[0] || "");
                        setHobli(first.sampleHoblis?.[0] || "Kasaba");
                      }
                    }}
                  />
                  <SearchableSelect
                    label="District (All 31 Karnataka Districts)"
                    value={district}
                    options={districts.map((d) => d.district)}
                    searchPlaceholder="Search district..."
                    onChange={(val) => {
                      setDistrict(val);
                      const geo = INDIA_LOCATIONS.find((l) => l.state === stateName && l.district === val);
                      if (geo) {
                        setTaluk(geo.taluks[0] || "");
                        setHobli(geo.sampleHoblis?.[0] || "Kasaba");
                      }
                    }}
                  />
                  <SearchableSelect
                    label="Taluk"
                    value={taluk}
                    options={districtGeo?.taluks || []}
                    searchPlaceholder="Search taluk..."
                    onChange={(val) => setTaluk(val)}
                  />
                  <div>
                    <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                      Hobli (Optional)
                    </label>
                    <input
                      type="text"
                      list="hobli-suggestions"
                      value={hobli}
                      onChange={(e) => setHobli(e.target.value)}
                      placeholder="e.g. Kasaba"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[46px]"
                    />
                    <datalist id="hobli-suggestions">
                      {(districtGeo?.sampleHoblis || ["Kasaba"]).map((h) => (
                        <option key={h} value={h} />
                      ))}
                    </datalist>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                      Post Office (Optional)
                    </label>
                    <input
                      type="text"
                      value={postOffice}
                      onChange={(e) => setPostOffice(e.target.value)}
                      placeholder="e.g. Chikkathirupathi SO"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[46px]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                      Village (Optional)
                    </label>
                    <input
                      type="text"
                      value={village}
                      onChange={(e) => setVillage(e.target.value)}
                      placeholder="Enter your village name"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[46px]"
                    />
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                    Total Land Area *
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={landArea}
                    onChange={(e) => setLandArea(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[46px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                    Unit
                  </label>
                  <select
                    value={landUnit}
                    onChange={(e) => setLandUnit(e.target.value as LandUnit)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[46px]"
                  >
                    <option value="Acres">Acres</option>
                    <option value="Hectares">Hectares</option>
                    <option value="Gunta">Gunta</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                    Soil Type (if known)
                  </label>
                  <select
                    value={soilType}
                    onChange={(e) => setSoilType(e.target.value as SoilType)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[46px]"
                  >
                    <option value="Red Loamy">Red Loamy</option>
                    <option value="Black Cotton">Black Cotton</option>
                    <option value="Alluvial">Alluvial</option>
                    <option value="Sandy Loam">Sandy Loam</option>
                    <option value="Clay Loam">Clay Loam</option>
                    <option value="Laterite">Laterite</option>
                    <option value="Unknown">Unknown / Not Sure</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                    Irrigation Availability
                  </label>
                  <select
                    value={irrigation}
                    onChange={(e) => setIrrigation(e.target.value as IrrigationSource)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[46px]"
                  >
                    <option value="Drip Irrigation">Drip Irrigation</option>
                    <option value="Borewell">Borewell</option>
                    <option value="Canal">Canal</option>
                    <option value="Open Well">Open Well</option>
                    <option value="Tank / Pond">Tank / Pond</option>
                    <option value="Rainfed Only">Rainfed Only</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                    Water Reliability
                  </label>
                  <select
                    value={waterAvailability}
                    onChange={(e) =>
                      setWaterAvailability(e.target.value as "Abundant" | "Moderate" | "Scarce")
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[46px]"
                  >
                    <option value="Abundant">Abundant Year-Round</option>
                    <option value="Moderate">Moderate / Seasonal</option>
                    <option value="Scarce">Scarce / Rain Dependent</option>
                  </select>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-3 border-t border-[#E2E6DC] dark:border-[#24382C]">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] text-sm font-medium cursor-pointer min-h-[44px]"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
              ) : (
                <div />
              )}

              <div className="flex items-center gap-2">
                {step === 2 && (
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] cursor-pointer min-h-[44px]"
                  >
                    {t("skipForNow")}
                  </button>
                )}
                {step < 3 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#1B4D35] hover:bg-[#143D29] text-white text-sm font-semibold cursor-pointer min-h-[44px]"
                  >
                    <span>Next</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#1B4D35] hover:bg-[#143D29] text-white text-sm font-semibold cursor-pointer min-h-[46px]"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{t("saveAndContinue")}</span>
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};
