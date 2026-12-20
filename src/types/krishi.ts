export type LanguageCode = "en" | "kn" | "te" | "hi";

export type ThemeMode = "light" | "dark";

export type UserRole = "farmer" | "admin";

export type LandUnit = "Acres" | "Hectares" | "Gunta";

export type SoilType =
  | "Red Loamy"
  | "Black Cotton"
  | "Alluvial"
  | "Sandy Loam"
  | "Clay Loam"
  | "Laterite"
  | "Unknown";

export type IrrigationSource =
  | "Rainfed Only"
  | "Borewell"
  | "Canal"
  | "Drip Irrigation"
  | "Open Well"
  | "Tank / Pond";

export type CropLifecycleStatus =
  | "Planned"
  | "Planted"
  | "Growing"
  | "Harvested"
  | "Sold";

export type RiskLevel = "Low" | "Moderate" | "High";

export type CommodityCategory = "Vegetable" | "Fruit" | "Grain & Pulse" | "Spice";

export type AppView =
  | "login"
  | "profileSetup"
  | "dashboard"
  | "plan"
  | "planted"
  | "predictions"
  | "currentPrices"
  | "nearbyMandis"
  | "exploreMandis"
  | "farm"
  | "calendar"
  | "updates"
  | "disease"
  | "weather"
  | "settings"
  | "support"
  | "admin";

export type NotificationFrequency = "Immediate" | "Daily Digest" | "Weekly Summary";

export interface FarmerProfile {
  id: string;
  role: UserRole;
  name: string;
  age?: number;
  mobile: string;
  email?: string;
  state: string;
  district: string;
  taluk: string;
  hobli: string;
  postOffice?: string;
  village: string;
  preferredLanguage: LanguageCode;
  landArea: number;
  landUnit: LandUnit;
  soilType: SoilType;
  irrigation: IrrigationSource;
  waterAvailability: "Abundant" | "Moderate" | "Scarce";
  avatarUrl?: string;
  registeredAt: string;
  profileCompleted?: boolean;
  isDemoAccount?: boolean;
  shareAnonymizedStats?: boolean;
  authProvider?: "local-server" | "google-firebase" | "demo";
  firebaseUid?: string;
}

export interface NotificationPrefs {
  enabled: boolean;
  frequency: NotificationFrequency;
  marketPriceChanges: boolean;
  cropAlerts: boolean;
  weatherWarnings: boolean;
  planningUpdates: boolean;
  harvestReminders: boolean;
}

export interface PriceAlertSubscription {
  id: string;
  cropId: string;
  cropName: string;
  mandiName: string;
  targetPrice: number;
  unit: string;
  createdAt: string;
  isTriggered?: boolean;
}

export interface FarmPlot {
  id: string;
  name: string;
  area: number;
  unit: LandUnit;
  soilType: SoilType;
  irrigation: IrrigationSource;
  waterAvailability: "Abundant" | "Moderate" | "Scarce";
  notes: string;
  lastCrop: string;
  updatedAt: string;
}

export interface CropPlanningInput {
  cropId: string;
  cropName: string;
  variety: string;
  allocatedArea: number;
  unit: LandUnit;
  expectedPlantingDate: string;
  expectedDurationDays: number;
  expectedHarvestPeriod: string;
  locationLabel: string;
}

export interface AlternativeCropSuggestion {
  cropName: string;
  reason: string;
  waterNeed: string;
  durationDays: number;
  marketOutlook: string;
  riskLevel: RiskLevel;
}

export interface CropPlanningReport {
  id: string;
  createdAt: string;
  input: CropPlanningInput;
  isDemoRecord?: boolean;
  regionalInfo: {
    farmersReportingCount: number;
    reportedPlannedAcres: number;
    alreadyPlantedAcres: number;
    estimatedRegionalAcres: number;
    cultivationLevel: RiskLevel;
    coverageNote: string;
  };
  supplyAnalysis: {
    expectedSupplyLevel: RiskLevel;
    regionalConcentrationPct: number;
    oversupplyRisk: RiskLevel;
    seasonComparisonText: string;
  };
  marketAnalysis: {
    historicalModalPricePerQuintal: number;
    historicalMinPrice: number;
    historicalMaxPrice: number;
    arrivalTrend: "Rising" | "Stable" | "Declining";
    demandIndicator: "Strong" | "Balanced" | "Soft";
    seasonalPatternNote: string;
  };
  priceEstimation: {
    estimatedMinPerQuintal: number;
    estimatedMaxPerQuintal: number;
    expectedHarvestMonth: string;
    influencingFactors: string[];
  };
  riskAnalysis: {
    overallRisk: RiskLevel;
    explanation: string;
    imbalanceNote: string;
    confidenceLabel: "High" | "Moderate" | "Indicative";
    dataSource: string;
    lastUpdated: string;
  };
  alternatives: AlternativeCropSuggestion[];
}

export interface CropObservation {
  id: string;
  date: string;
  note: string;
  photoDataUrl?: string;
}

export interface PlantedCropRecord {
  id: string;
  cropId: string;
  cropName: string;
  variety: string;
  area: number;
  unit: LandUnit;
  plantingDate: string;
  expectedHarvestDate: string;
  durationDays: number;
  location: string;
  status: CropLifecycleStatus;
  growthStageNote?: string;
  photoDataUrl?: string;
  observations?: CropObservation[];
  shareInAggregate?: boolean;
  harvestedQuantityQuintals?: number;
  actualHarvestDate?: string;
  actualSellingPricePerQuintal?: number;
  buyerOrMandi?: string;
  updatedAt: string;
  isDemoRecord?: boolean;
}

export interface CalendarTaskItem {
  id: string;
  cropRecordId?: string;
  cropId?: string;
  cropName?: string;
  title: string;
  category: "Sowing" | "Irrigation" | "Nutrition" | "Pest Check" | "Harvest" | "Custom";
  dueDate: string;
  notes?: string;
  completed: boolean;
  isCustom?: boolean;
}

export interface DailyAdvisoryItem {
  id: string;
  category: "Weather" | "Market" | "Agronomy" | "Scheme Pointer";
  title: string;
  summary: string;
  region: string;
  publishedDate: string;
  sourceName: string;
  sourceUrl?: string;
  isSampleSnapshot?: boolean;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  imagePreview?: string;
  timestamp: string;
  isVoiceNote?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  language: LanguageCode;
  updatedAt: string;
  messages: ChatMessage[];
  isDemoRecord?: boolean;
}

export interface DiseaseAnalysisRecord {
  id: string;
  createdAt: string;
  cropName: string;
  growthStage: string;
  symptomsInput: string;
  imagePreviewUrl: string;
  cropIdentification: string;
  possibleCondition: string;
  confidenceScore: number;
  confidenceLevel: "High" | "Moderate" | "Low";
  needsBetterPhoto: boolean;
  photoRetakeTip: string;
  visibleSymptoms: string[];
  possibleCauses: string[];
  immediatePrecautions: string[];
  preventionMethods: string[];
  treatmentGuidance: string;
  fertilizerAndPestNotes: string;
  whenToContactExpert: string;
  disclaimer: string;
  source: string;
  isDemoRecord?: boolean;
  feedbackStatus?: "Pending" | "Helpful" | "Flagged";
}

export interface CropCatalogItem {
  id: string;
  name: Record<LanguageCode, string>;
  category: CommodityCategory;
  varieties: string[];
  defaultDurationDays: number;
  waterNeed: "Low" | "Moderate" | "High";
  idealSoils: SoilType[];
  seasons: string[];
  fertilizerGuide: string;
  pestPreventionTip: string;
}

export interface MandiPricePoint {
  month: string;
  minPrice: number;
  maxPrice: number;
  modalPrice: number;
  arrivalsTonnes: number;
  isEstimated?: boolean;
}

export interface CropMarketDataset {
  cropId: string;
  cropName: string;
  category: CommodityCategory;
  state: string;
  mandiName: string;
  unit: string;
  source: string;
  lastUpdated: string;
  harvestRisk: RiskLevel;
  oversupplyWarning: string | null;
  series: MandiPricePoint[];
}

export interface MandiDirectoryItem {
  id: string;
  name: string;
  state: string;
  district: string;
  address: string;
  lat: number;
  lon: number;
  supportedCommodities: string[];
  lastUpdated: string;
  source: string;
}

export interface CurrentPriceRow {
  id: string;
  cropId: string;
  cropName: string;
  category: CommodityCategory;
  mandiId: string;
  mandiName: string;
  district: string;
  state: string;
  minPrice: number;
  maxPrice: number;
  modalPrice: number;
  unit: string;
  arrivalsTonnes: number;
  marketDate: string;
  lastUpdatedTime: string;
  source: string;
}

export interface TenMonthForecastMonth {
  monthLabel: string;
  minPrice: number;
  maxPrice: number;
  modalPrice: number;
  historicalAvg: number;
  seasonalNote: string;
  trend: "up" | "down" | "flat";
}

export interface TenMonthForecast {
  id: string;
  cropId: string;
  cropName: string;
  category: CommodityCategory;
  state: string;
  district: string;
  mandiName: string;
  confidence: "Moderate" | "Indicative";
  source: string;
  lastUpdated: string;
  oversupplyWarning: string | null;
  supplyDemandAnalysis: string;
  months: TenMonthForecastMonth[];
}

export interface RegionalCropStat {
  id: string;
  state: string;
  district: string;
  taluk: string;
  village: string;
  season: "Kharif" | "Rabi" | "Zaid";
  harvestPeriod: string;
  cropId: string;
  cropName: string;
  reportingFarmers: number;
  reportedPlantedAcres: number;
  reportedPlannedAcres: number;
  estimatedRegionalAcres: number;
  arrivalTrendPct: number;
  demandLevel: "Strong" | "Balanced" | "Soft";
  dataSource: string;
  lastUpdated: string;
}

export interface KnowledgeArticle {
  id: string;
  title: string;
  crop: string;
  category: "Soil Health" | "Pest IPM" | "Irrigation" | "Fertilizer" | "Post-Harvest";
  summary: string;
  verifiedSource: string;
  updatedAt: string;
}

export interface SyncQueueItem {
  id: string;
  type: "crop_plan" | "planted_crop" | "plot_update" | "profile_update" | "harvest_log";
  summary: string;
  queuedAt: string;
}

export interface WeatherForecastData {
  source: string;
  fetchedAt: string;
  latitude: number;
  longitude: number;
  current: {
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    precipitation: number;
    weather_code: number;
    wind_speed_10m: number;
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_sum: number[];
    precipitation_probability_max: number[];
  };
}
