import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  AppView,
  CalendarTaskItem,
  ChatSession,
  CropCatalogItem,
  CropLifecycleStatus,
  CropMarketDataset,
  CropPlanningInput,
  CropPlanningReport,
  CurrentPriceRow,
  DiseaseAnalysisRecord,
  FarmerProfile,
  FarmPlot,
  KnowledgeArticle,
  LanguageCode,
  MandiDirectoryItem,
  NotificationPrefs,
  PlantedCropRecord,
  PriceAlertSubscription,
  RegionalCropStat,
  SyncQueueItem,
  TenMonthForecast,
  ThemeMode,
} from "../types/krishi";
import { signInWithPopup, signOut as firebaseSignOut } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db, googleProvider, handleFirestoreError, OperationType } from "../lib/firebase";
import { clearOfflineQueue, enqueueOfflineOp, saveOfflineSnapshot } from "../lib/offlineDb";
import {
  CROP_CATALOG,
  DEMO_ADMIN_PROFILE,
  DEMO_CHAT_SESSIONS,
  DEMO_CURRENT_PRICES,
  DEMO_DISEASE_ANALYSES,
  DEMO_FARMER_PROFILE,
  DEMO_KNOWLEDGE_BASE,
  DEMO_MARKET_DATASETS,
  DEMO_PLAN_REPORT,
  DEMO_PLANTED_CROPS,
  DEMO_PLOTS,
  DEMO_PRICE_ALERTS,
  DEMO_REGIONAL_STATS,
  DEMO_REGISTERED_FARMERS,
  DEMO_TEN_MONTH_FORECASTS,
  MANDI_DIRECTORY,
  generateCropPlanningReport,
} from "../data/demoData";
import { translate } from "../i18n/translations";

const STORAGE_KEY = "krishipulse_app_state_v2";

interface PersistedState {
  language: LanguageCode;
  theme: ThemeMode;
  user: FarmerProfile | null;
  notifications: NotificationPrefs;
  savedCropIds: string[];
  favouriteMandiIds: string[];
  priceAlerts: PriceAlertSubscription[];
  plots: FarmPlot[];
  plannedReports: CropPlanningReport[];
  plantedCrops: PlantedCropRecord[];
  calendarTasks: CalendarTaskItem[];
  chatSessions: ChatSession[];
  diseaseAnalyses: DiseaseAnalysisRecord[];
  syncQueue: SyncQueueItem[];
  lastSyncedAt: string;
  isSimulatedOffline: boolean;
  // Admin editable datasets
  cropCatalog: CropCatalogItem[];
  marketDatasets: CropMarketDataset[];
  currentPrices: CurrentPriceRow[];
  tenMonthForecasts: TenMonthForecast[];
  mandiDirectory: MandiDirectoryItem[];
  regionalStats: RegionalCropStat[];
  knowledgeBase: KnowledgeArticle[];
  registeredFarmers: FarmerProfile[];
}

const DEFAULT_NOTIFICATIONS: NotificationPrefs = {
  enabled: true,
  frequency: "Daily Digest",
  marketPriceChanges: true,
  cropAlerts: true,
  weatherWarnings: true,
  planningUpdates: true,
  harvestReminders: true,
};

const DEFAULT_PERSISTED: PersistedState = {
  language: "en",
  theme: "light",
  user: null,
  notifications: DEFAULT_NOTIFICATIONS,
  savedCropIds: ["tomato", "ragi"],
  favouriteMandiIds: ["mandi-kolar", "mandi-bengaluru"],
  priceAlerts: DEMO_PRICE_ALERTS,
  plots: DEMO_PLOTS,
  plannedReports: [DEMO_PLAN_REPORT],
  plantedCrops: DEMO_PLANTED_CROPS,
  calendarTasks: [],
  chatSessions: DEMO_CHAT_SESSIONS,
  diseaseAnalyses: DEMO_DISEASE_ANALYSES,
  syncQueue: [],
  lastSyncedAt: new Date().toISOString(),
  isSimulatedOffline: false,
  cropCatalog: CROP_CATALOG,
  marketDatasets: DEMO_MARKET_DATASETS,
  currentPrices: DEMO_CURRENT_PRICES,
  tenMonthForecasts: DEMO_TEN_MONTH_FORECASTS,
  mandiDirectory: MANDI_DIRECTORY,
  regionalStats: DEMO_REGIONAL_STATS,
  knowledgeBase: DEMO_KNOWLEDGE_BASE,
  registeredFarmers: DEMO_REGISTERED_FARMERS,
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...DEFAULT_PERSISTED,
      ...parsed,
      notifications: { ...DEFAULT_NOTIFICATIONS, ...(parsed.notifications || {}) },
      calendarTasks: Array.isArray(parsed.calendarTasks) ? parsed.calendarTasks : [],
      cropCatalog: parsed.cropCatalog?.length ? parsed.cropCatalog : CROP_CATALOG,
      marketDatasets: parsed.marketDatasets?.length ? parsed.marketDatasets : DEMO_MARKET_DATASETS,
      currentPrices: parsed.currentPrices?.length ? parsed.currentPrices : DEMO_CURRENT_PRICES,
      tenMonthForecasts: parsed.tenMonthForecasts?.length
        ? parsed.tenMonthForecasts
        : DEMO_TEN_MONTH_FORECASTS,
      mandiDirectory: parsed.mandiDirectory?.length ? parsed.mandiDirectory : MANDI_DIRECTORY,
      regionalStats: parsed.regionalStats?.length ? parsed.regionalStats : DEMO_REGIONAL_STATS,
      knowledgeBase: parsed.knowledgeBase?.length ? parsed.knowledgeBase : DEMO_KNOWLEDGE_BASE,
      registeredFarmers: parsed.registeredFarmers?.length
        ? parsed.registeredFarmers
        : DEMO_REGISTERED_FARMERS,
    };
  } catch {
    return DEFAULT_PERSISTED;
  }
}

interface AppContextValue {
  view: AppView;
  navigate: (view: AppView) => void;
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  t: (key: string) => string;
  getCropLabel: (cropIdOrName: string) => string;

  user: FarmerProfile | null;
  authToken: string | null;
  setAuthToken: (token: string | null) => void;
  loginDemoFarmer: () => void;
  loginDemoAdmin: () => void;
  loginWithAccount: (profile: FarmerProfile, token?: string | null) => void;
  loginWithGoogleFirebase: () => Promise<void>;
  startRegistrationAccount: (partial: { id?: string; mobile: string; email: string; token?: string | null }) => void;
  completeProfileSetup: (profile: FarmerProfile) => void;
  updateProfile: (patch: Partial<FarmerProfile>) => void;
  deleteAccount: () => Promise<void>;
  logout: () => void;

  // Preferences, Saved Crops, Favourite Mandis, Alerts
  notifications: NotificationPrefs;
  updateNotifications: (patch: Partial<NotificationPrefs>) => void;
  savedCropIds: string[];
  toggleSavedCrop: (cropId: string) => void;
  favouriteMandiIds: string[];
  toggleFavouriteMandi: (mandiId: string) => void;
  priceAlerts: PriceAlertSubscription[];
  addPriceAlert: (alert: Omit<PriceAlertSubscription, "id" | "createdAt">) => void;
  deletePriceAlert: (id: string) => void;

  // Connectivity & Offline-first
  isOnline: boolean;
  isSimulatedOffline: boolean;
  toggleSimulatedOffline: () => void;
  syncQueue: SyncQueueItem[];
  lastSyncedAt: string;
  syncNow: () => void;

  // Farm Plots
  plots: FarmPlot[];
  addPlot: (plot: Omit<FarmPlot, "id" | "updatedAt">) => void;
  deletePlot: (id: string) => void;

  // Crop Planning ("Planning to Plant")
  plannedReports: CropPlanningReport[];
  createCropPlan: (input: CropPlanningInput) => CropPlanningReport;
  deleteCropPlan: (id: string) => void;

  // Already Planted
  plantedCrops: PlantedCropRecord[];
  addPlantedCrop: (record: Omit<PlantedCropRecord, "id" | "updatedAt">) => void;
  updatePlantedCrop: (id: string, patch: Partial<PlantedCropRecord>) => void;
  updateCropStatus: (
    id: string,
    status: CropLifecycleStatus,
    harvestData?: {
      harvestedQuantityQuintals?: number;
      actualHarvestDate?: string;
      actualSellingPricePerQuintal?: number;
      buyerOrMandi?: string;
    }
  ) => void;
  deletePlantedCrop: (id: string) => void;

  // Crop Calendar
  calendarTasks: CalendarTaskItem[];
  addCalendarTask: (task: CalendarTaskItem) => void;
  toggleCalendarTask: (id: string) => void;
  deleteCalendarTask: (id: string) => void;

  // AI Chat & Disease
  chatSessions: ChatSession[];
  saveChatSession: (session: ChatSession) => void;
  deleteChatSession: (id: string) => void;

  diseaseAnalyses: DiseaseAnalysisRecord[];
  addDiseaseAnalysis: (record: DiseaseAnalysisRecord) => void;
  updateDiseaseFeedback: (id: string, status: "Pending" | "Helpful" | "Flagged") => void;
  deleteDiseaseAnalysis: (id: string) => void;

  // Master & Market Datasets
  cropCatalog: CropCatalogItem[];
  marketDatasets: CropMarketDataset[];
  currentPrices: CurrentPriceRow[];
  tenMonthForecasts: TenMonthForecast[];
  mandiDirectory: MandiDirectoryItem[];
  regionalStats: RegionalCropStat[];
  knowledgeBase: KnowledgeArticle[];
  registeredFarmers: FarmerProfile[];
  addCropToCatalog: (item: CropCatalogItem) => void;
  addKnowledgeArticle: (article: KnowledgeArticle) => void;
  updateMarketPricePoint: (cropId: string, month: string, modalPrice: number) => void;

  // Selected Mandi cross-page state
  selectedMandiIdForExplore: string | null;
  openExploreMandi: (mandiId: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [view, setView] = useState<AppView>(() => {
    const init = loadInitialState();
    if (!init.user) return "login";
    if (!init.user.profileCompleted) return "profileSetup";
    return init.user.role === "admin" ? "admin" : "dashboard";
  });

  const [browserOnline, setBrowserOnline] = useState<boolean>(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [selectedMandiIdForExplore, setSelectedMandiIdForExplore] = useState<string | null>(null);

  const isOnline = browserOnline && !state.isSimulatedOffline;

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [state.theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      void saveOfflineSnapshot("krishipulse_state", {
        user: state.user,
        plantedCrops: state.plantedCrops,
        plannedReports: state.plannedReports,
        calendarTasks: state.calendarTasks,
        currentPrices: state.currentPrices,
        lastSyncedAt: state.lastSyncedAt,
      });
    } catch {
      // Ignore storage quota warnings
    }
  }, [state]);

  useEffect(() => {
    const onOnline = () => setBrowserOnline(true);
    const onOffline = () => setBrowserOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  useEffect(() => {
    if (isOnline && state.syncQueue.length > 0) {
      const timer = setTimeout(() => {
        void clearOfflineQueue();
        setState((prev) => ({
          ...prev,
          syncQueue: [],
          lastSyncedAt: new Date().toISOString(),
        }));
      }, 1400);
      return () => clearTimeout(timer);
    }
  }, [isOnline, state.syncQueue.length]);

  const queueMutation = useCallback(
    (type: SyncQueueItem["type"], summary: string): SyncQueueItem[] => {
      const item: SyncQueueItem = {
        id: `sync-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type,
        summary,
        queuedAt: new Date().toISOString(),
      };
      if (!isOnline) {
        void enqueueOfflineOp(item);
        return [item];
      }
      return [];
    },
    [isOnline]
  );

  const navigate = useCallback(
    (nextView: AppView) => {
      if (nextView === "admin" && state.user?.role !== "admin") {
        setView("login");
        return;
      }
      setView(nextView);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [state.user?.role]
  );

  const openExploreMandi = useCallback((mandiId: string) => {
    setSelectedMandiIdForExplore(mandiId);
    setView("exploreMandis");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const setLanguage = useCallback((language: LanguageCode) => {
    setState((prev) => ({
      ...prev,
      language,
      user: prev.user ? { ...prev.user, preferredLanguage: language } : null,
    }));
  }, []);

  const setTheme = useCallback((theme: ThemeMode) => {
    setState((prev) => ({ ...prev, theme }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({ ...prev, theme: prev.theme === "light" ? "dark" : "light" }));
  }, []);

  const t = useCallback((key: string) => translate(state.language, key), [state.language]);

  const getCropLabel = useCallback(
    (cropIdOrName: string) => {
      const match = state.cropCatalog.find(
        (c) =>
          c.id === cropIdOrName ||
          c.name.en.toLowerCase() === cropIdOrName.toLowerCase()
      );
      if (match) {
        return match.name[state.language] || match.name.en;
      }
      return cropIdOrName;
    },
    [state.cropCatalog, state.language]
  );

  const loginDemoFarmer = useCallback(() => {
    setState((prev) => ({
      ...prev,
      user: { ...DEMO_FARMER_PROFILE, preferredLanguage: prev.language },
    }));
    setView("dashboard");
  }, []);

  const loginDemoAdmin = useCallback(() => {
    setState((prev) => ({
      ...prev,
      user: { ...DEMO_ADMIN_PROFILE, preferredLanguage: prev.language },
    }));
    setView("admin");
  }, []);

  const loginWithAccount = useCallback((profile: FarmerProfile, token?: string | null) => {
    if (token !== undefined) setAuthToken(token);
    setState((prev) => ({
      ...prev,
      language: profile.preferredLanguage,
      user: profile,
    }));
    if (!profile.profileCompleted) {
      setView("profileSetup");
    } else {
      setView(profile.role === "admin" ? "admin" : "dashboard");
    }
  }, []);

  const loginWithGoogleFirebase = useCallback(async () => {
    const result = await signInWithPopup(auth, googleProvider);
    const fbUser = result.user;
    const userPath = `users/${fbUser.uid}`;
    let existingProfile: Partial<FarmerProfile> | null = null;
    try {
      const snap = await getDoc(doc(db, "users", fbUser.uid));
      if (snap.exists()) {
        existingProfile = snap.data() as Partial<FarmerProfile>;
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, userPath);
    }

    const profile: FarmerProfile = {
      id: fbUser.uid,
      firebaseUid: fbUser.uid,
      authProvider: "google-firebase",
      role: "farmer",
      name: existingProfile?.name || fbUser.displayName || "Karnataka Farmer",
      mobile: existingProfile?.mobile || "",
      email: existingProfile?.email || fbUser.email || undefined,
      state: existingProfile?.state || "Karnataka",
      district: existingProfile?.district || "Kolar",
      taluk: existingProfile?.taluk || "Kolar",
      hobli: existingProfile?.hobli || "Kasaba",
      postOffice: existingProfile?.postOffice,
      village: existingProfile?.village || "",
      preferredLanguage: (existingProfile?.preferredLanguage as LanguageCode) || state.language,
      landArea: existingProfile?.landArea || 2,
      landUnit: existingProfile?.landUnit || "Acres",
      soilType: existingProfile?.soilType || "Red Loamy",
      irrigation: existingProfile?.irrigation || "Borewell",
      waterAvailability: existingProfile?.waterAvailability || "Moderate",
      avatarUrl: fbUser.photoURL || undefined,
      registeredAt: new Date().toISOString(),
      profileCompleted: Boolean(existingProfile?.profileCompleted),
      isDemoAccount: false,
      shareAnonymizedStats: Boolean(existingProfile?.shareAnonymizedStats),
    };

    setState((prev) => ({
      ...prev,
      language: profile.preferredLanguage,
      user: profile,
    }));
    setView(profile.profileCompleted ? "dashboard" : "profileSetup");
  }, [state.language]);

  const startRegistrationAccount = useCallback(
    (partial: { id?: string; mobile: string; email: string; token?: string | null }) => {
      if (partial.token !== undefined) setAuthToken(partial.token);
      const draftUser: FarmerProfile = {
        id: partial.id || `farmer-${Date.now()}`,
        authProvider: "local-server",
        role: "farmer",
        name: "",
        mobile: partial.mobile,
        email: partial.email,
        state: "Karnataka",
        district: "Kolar",
        taluk: "Malur",
        hobli: "Kasaba",
        postOffice: "",
        village: "",
        preferredLanguage: state.language,
        landArea: 2.0,
        landUnit: "Acres",
        soilType: "Red Loamy",
        irrigation: "Borewell",
        waterAvailability: "Moderate",
        registeredAt: new Date().toISOString(),
        profileCompleted: false,
        isDemoAccount: false,
        shareAnonymizedStats: false,
      };
      setState((prev) => ({ ...prev, user: draftUser }));
      setView("profileSetup");
    },
    [state.language]
  );

  const completeProfileSetup = useCallback((profile: FarmerProfile) => {
    const completed = { ...profile, profileCompleted: true };
    const fbUser = auth.currentUser;
    if (completed.authProvider === "google-firebase" && fbUser && fbUser.uid === completed.firebaseUid && fbUser.emailVerified) {
      const uid = fbUser.uid;
      void setDoc(
        doc(db, "users", uid),
        {
          ownerId: uid,
          name: completed.name.slice(0, 120),
          state: completed.state.slice(0, 80),
          district: completed.district.slice(0, 80),
          taluk: completed.taluk.slice(0, 80),
          hobli: completed.hobli.slice(0, 80),
          village: completed.village.slice(0, 100),
          mobile: (completed.mobile || "").slice(0, 20),
          email: (completed.email || "").slice(0, 160),
          preferredLanguage: completed.preferredLanguage,
          landArea: Number(completed.landArea) || 1,
          landUnit: completed.landUnit,
          soilType: completed.soilType,
          irrigation: completed.irrigation,
          waterAvailability: completed.waterAvailability,
          shareAnonymizedStats: Boolean(completed.shareAnonymizedStats),
          profileCompleted: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      ).catch((err) => {
        console.error("Profile cloud sync skipped:", err);
      });
    }
    setState((prev) => {
      const exists = prev.registeredFarmers.some((f) => f.id === completed.id || (completed.mobile && f.mobile === completed.mobile));
      return {
        ...prev,
        language: completed.preferredLanguage,
        user: completed,
        registeredFarmers: exists
          ? prev.registeredFarmers.map((f) =>
              f.id === completed.id || (completed.mobile && f.mobile === completed.mobile) ? completed : f
            )
          : [completed, ...prev.registeredFarmers],
      };
    });
    setView("dashboard");
  }, []);

  const updateProfile = useCallback(
    (patch: Partial<FarmerProfile>) => {
      setState((prev) => {
        if (!prev.user) return prev;
        const updated = { ...prev.user, ...patch };
        return {
          ...prev,
          language: patch.preferredLanguage || prev.language,
          user: updated,
          registeredFarmers: prev.registeredFarmers.map((f) =>
            f.id === updated.id ? updated : f
          ),
          syncQueue: [...prev.syncQueue, ...queueMutation("profile_update", "Updated farmer profile")],
          lastSyncedAt: isOnline ? new Date().toISOString() : prev.lastSyncedAt,
        };
      });
    },
    [isOnline, queueMutation]
  );

  const logout = useCallback(() => {
    if (authToken) {
      void fetch("/api/auth/logout", {
        method: "POST",
        headers: { Authorization: `Bearer ${authToken}` },
      }).catch(() => {});
    }
    if (auth.currentUser) {
      void firebaseSignOut(auth).catch(() => {});
    }
    setAuthToken(null);
    setState((prev) => ({ ...prev, user: null }));
    setView("login");
  }, [authToken]);

  const deleteAccount = useCallback(async () => {
    if (authToken) {
      await fetch("/api/auth/delete-account", {
        method: "POST",
        headers: { Authorization: `Bearer ${authToken}` },
      }).catch(() => {});
    }
    if (auth.currentUser) {
      await firebaseSignOut(auth).catch(() => {});
    }
    setAuthToken(null);
    localStorage.removeItem(STORAGE_KEY);
    await clearOfflineQueue();
    setState({ ...DEFAULT_PERSISTED, lastSyncedAt: new Date().toISOString() });
    setView("login");
  }, [authToken]);

  const updateNotifications = useCallback((patch: Partial<NotificationPrefs>) => {
    setState((prev) => ({
      ...prev,
      notifications: { ...prev.notifications, ...patch },
    }));
  }, []);

  const toggleSavedCrop = useCallback((cropId: string) => {
    setState((prev) => ({
      ...prev,
      savedCropIds: prev.savedCropIds.includes(cropId)
        ? prev.savedCropIds.filter((id) => id !== cropId)
        : [...prev.savedCropIds, cropId],
    }));
  }, []);

  const toggleFavouriteMandi = useCallback((mandiId: string) => {
    setState((prev) => ({
      ...prev,
      favouriteMandiIds: prev.favouriteMandiIds.includes(mandiId)
        ? prev.favouriteMandiIds.filter((id) => id !== mandiId)
        : [...prev.favouriteMandiIds, mandiId],
    }));
  }, []);

  const addPriceAlert = useCallback(
    (alert: Omit<PriceAlertSubscription, "id" | "createdAt">) => {
      const created: PriceAlertSubscription = {
        ...alert,
        id: `alert-${Date.now()}`,
        createdAt: new Date().toISOString(),
        isTriggered: false,
      };
      setState((prev) => ({ ...prev, priceAlerts: [created, ...prev.priceAlerts] }));
    },
    []
  );

  const deletePriceAlert = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      priceAlerts: prev.priceAlerts.filter((a) => a.id !== id),
    }));
  }, []);

  const toggleSimulatedOffline = useCallback(() => {
    setState((prev) => ({ ...prev, isSimulatedOffline: !prev.isSimulatedOffline }));
  }, []);

  const syncNow = useCallback(() => {
    if (!isOnline) return;
    setState((prev) => ({
      ...prev,
      syncQueue: [],
      lastSyncedAt: new Date().toISOString(),
    }));
  }, [isOnline]);

  const addPlot = useCallback(
    (plot: Omit<FarmPlot, "id" | "updatedAt">) => {
      const created: FarmPlot = {
        ...plot,
        id: `plot-${Date.now()}`,
        updatedAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        plots: [created, ...prev.plots],
        syncQueue: [...prev.syncQueue, ...queueMutation("plot_update", `Added plot ${plot.name}`)],
        lastSyncedAt: isOnline ? new Date().toISOString() : prev.lastSyncedAt,
      }));
    },
    [isOnline, queueMutation]
  );

  const deletePlot = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      plots: prev.plots.filter((p) => p.id !== id),
    }));
  }, []);

  const createCropPlan = useCallback(
    (input: CropPlanningInput) => {
      const soil = state.user?.soilType || "Red Loamy";
      const water = state.user?.waterAvailability || "Moderate";
      const report = generateCropPlanningReport(input, soil, water);
      setState((prev) => ({
        ...prev,
        plannedReports: [report, ...prev.plannedReports],
        syncQueue: [
          ...prev.syncQueue,
          ...queueMutation("crop_plan", `Planned ${input.cropName} (${input.allocatedArea} ${input.unit})`),
        ],
        lastSyncedAt: isOnline ? new Date().toISOString() : prev.lastSyncedAt,
      }));
      return report;
    },
    [isOnline, queueMutation, state.user?.soilType, state.user?.waterAvailability]
  );

  const deleteCropPlan = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      plannedReports: prev.plannedReports.filter((r) => r.id !== id),
    }));
  }, []);

  const addPlantedCrop = useCallback(
    (record: Omit<PlantedCropRecord, "id" | "updatedAt">) => {
      const created: PlantedCropRecord = {
        ...record,
        id: `planted-${Date.now()}`,
        updatedAt: new Date().toISOString(),
        isDemoRecord: false,
      };
      setState((prev) => ({
        ...prev,
        plantedCrops: [created, ...prev.plantedCrops],
        syncQueue: [
          ...prev.syncQueue,
          ...queueMutation("planted_crop", `Logged planted ${record.cropName}`),
        ],
        lastSyncedAt: isOnline ? new Date().toISOString() : prev.lastSyncedAt,
      }));
    },
    [isOnline, queueMutation]
  );

  const updateCropStatus = useCallback(
    (
      id: string,
      status: CropLifecycleStatus,
      harvestData?: {
        harvestedQuantityQuintals?: number;
        actualHarvestDate?: string;
        actualSellingPricePerQuintal?: number;
        buyerOrMandi?: string;
      }
    ) => {
      setState((prev) => ({
        ...prev,
        plantedCrops: prev.plantedCrops.map((c) =>
          c.id === id
            ? {
                ...c,
                status,
                ...harvestData,
                updatedAt: new Date().toISOString(),
              }
            : c
        ),
        syncQueue: [
          ...prev.syncQueue,
          ...queueMutation("harvest_log", `Updated crop status to ${status}`),
        ],
        lastSyncedAt: isOnline ? new Date().toISOString() : prev.lastSyncedAt,
      }));
    },
    [isOnline, queueMutation]
  );

  const updatePlantedCrop = useCallback(
    (id: string, patch: Partial<PlantedCropRecord>) => {
      setState((prev) => ({
        ...prev,
        plantedCrops: prev.plantedCrops.map((c) =>
          c.id === id ? { ...c, ...patch, updatedAt: new Date().toISOString() } : c
        ),
        syncQueue: [
          ...prev.syncQueue,
          ...queueMutation("planted_crop", "Updated planted crop details"),
        ],
        lastSyncedAt: isOnline ? new Date().toISOString() : prev.lastSyncedAt,
      }));
    },
    [isOnline, queueMutation]
  );

  const deletePlantedCrop = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      plantedCrops: prev.plantedCrops.filter((c) => c.id !== id),
    }));
  }, []);

  const addCalendarTask = useCallback((task: CalendarTaskItem) => {
    setState((prev) => {
      const exists = prev.calendarTasks.some((tItem) => tItem.id === task.id);
      return {
        ...prev,
        calendarTasks: exists
          ? prev.calendarTasks.map((tItem) => (tItem.id === task.id ? task : tItem))
          : [task, ...prev.calendarTasks],
      };
    });
  }, []);

  const toggleCalendarTask = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      calendarTasks: prev.calendarTasks.map((tItem) =>
        tItem.id === id ? { ...tItem, completed: !tItem.completed } : tItem
      ),
    }));
  }, []);

  const deleteCalendarTask = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      calendarTasks: prev.calendarTasks.filter((tItem) => tItem.id !== id),
    }));
  }, []);

  const saveChatSession = useCallback((session: ChatSession) => {
    setState((prev) => {
      const exists = prev.chatSessions.some((s) => s.id === session.id);
      return {
        ...prev,
        chatSessions: exists
          ? prev.chatSessions.map((s) => (s.id === session.id ? session : s))
          : [session, ...prev.chatSessions],
      };
    });
  }, []);

  const deleteChatSession = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      chatSessions: prev.chatSessions.filter((s) => s.id !== id),
    }));
  }, []);

  const addDiseaseAnalysis = useCallback((record: DiseaseAnalysisRecord) => {
    setState((prev) => ({
      ...prev,
      diseaseAnalyses: [record, ...prev.diseaseAnalyses],
    }));
  }, []);

  const updateDiseaseFeedback = useCallback(
    (id: string, feedbackStatus: "Pending" | "Helpful" | "Flagged") => {
      setState((prev) => ({
        ...prev,
        diseaseAnalyses: prev.diseaseAnalyses.map((d) =>
          d.id === id ? { ...d, feedbackStatus } : d
        ),
      }));
    },
    []
  );

  const deleteDiseaseAnalysis = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      diseaseAnalyses: prev.diseaseAnalyses.filter((d) => d.id !== id),
    }));
  }, []);

  const addCropToCatalog = useCallback((item: CropCatalogItem) => {
    setState((prev) => ({
      ...prev,
      cropCatalog: [item, ...prev.cropCatalog],
    }));
  }, []);

  const addKnowledgeArticle = useCallback((article: KnowledgeArticle) => {
    setState((prev) => ({
      ...prev,
      knowledgeBase: [article, ...prev.knowledgeBase],
    }));
  }, []);

  const updateMarketPricePoint = useCallback(
    (cropId: string, month: string, modalPrice: number) => {
      setState((prev) => ({
        ...prev,
        marketDatasets: prev.marketDatasets.map((ds) =>
          ds.cropId === cropId
            ? {
                ...ds,
                lastUpdated: new Date().toISOString().slice(0, 10),
                series: ds.series.map((pt) =>
                  pt.month === month ? { ...pt, modalPrice } : pt
                ),
              }
            : ds
        ),
      }));
    },
    []
  );

  return (
    <AppContext.Provider
      value={{
        view,
        navigate,
        language: state.language,
        setLanguage,
        theme: state.theme,
        setTheme,
        toggleTheme,
        t,
        getCropLabel,
        user: state.user,
        authToken,
        setAuthToken,
        loginDemoFarmer,
        loginDemoAdmin,
        loginWithAccount,
        loginWithGoogleFirebase,
        startRegistrationAccount,
        completeProfileSetup,
        updateProfile,
        deleteAccount,
        logout,
        notifications: state.notifications,
        updateNotifications,
        savedCropIds: state.savedCropIds,
        toggleSavedCrop,
        favouriteMandiIds: state.favouriteMandiIds,
        toggleFavouriteMandi,
        priceAlerts: state.priceAlerts,
        addPriceAlert,
        deletePriceAlert,
        isOnline,
        isSimulatedOffline: state.isSimulatedOffline,
        toggleSimulatedOffline,
        syncQueue: state.syncQueue,
        lastSyncedAt: state.lastSyncedAt,
        syncNow,
        plots: state.plots,
        addPlot,
        deletePlot,
        plannedReports: state.plannedReports,
        createCropPlan,
        deleteCropPlan,
        plantedCrops: state.plantedCrops,
        addPlantedCrop,
        updatePlantedCrop,
        updateCropStatus,
        deletePlantedCrop,
        calendarTasks: state.calendarTasks,
        addCalendarTask,
        toggleCalendarTask,
        deleteCalendarTask,
        chatSessions: state.chatSessions,
        saveChatSession,
        deleteChatSession,
        diseaseAnalyses: state.diseaseAnalyses,
        addDiseaseAnalysis,
        updateDiseaseFeedback,
        deleteDiseaseAnalysis,
        cropCatalog: state.cropCatalog,
        marketDatasets: state.marketDatasets,
        currentPrices: state.currentPrices,
        tenMonthForecasts: state.tenMonthForecasts,
        mandiDirectory: state.mandiDirectory,
        regionalStats: state.regionalStats,
        knowledgeBase: state.knowledgeBase,
        registeredFarmers: state.registeredFarmers,
        addCropToCatalog,
        addKnowledgeArticle,
        updateMarketPricePoint,
        selectedMandiIdForExplore,
        openExploreMandi,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
