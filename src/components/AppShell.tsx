import React, { useMemo, useState } from "react";
import {
  Bell,
  Bot,
  Calendar,
  CalendarCheck2,
  Compass,
  HelpCircle,
  History,
  LineChart,
  LogOut,
  MapPin,
  Menu,
  Moon,
  Newspaper,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
  Settings,
  ShieldCheck,
  Sprout,
  Store,
  Sun,
  Tag,
  User,
  Wifi,
  WifiOff,
  X,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { ASSETS } from "../data/demoData";
import { AppView } from "../types/krishi";
import { LanguageSelector } from "./LanguageSelector";
import { PWAInstallButton } from "./PWAInstallButton";

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const {
    view,
    navigate,
    user,
    logout,
    t,
    theme,
    toggleTheme,
    isOnline,
    toggleSimulatedOffline,
    syncQueue,
    lastSyncedAt,
    syncNow,
    notifications,
    priceAlerts,
    plantedCrops,
  } = useApp();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const mainNav: Array<{ id: AppView; label: string; icon: React.FC<{ className?: string }> }> = [
    { id: "dashboard", label: t("navDashboard"), icon: Bot },
    { id: "plan", label: t("navPlan"), icon: Sprout },
    { id: "planted", label: t("navPlanted"), icon: Calendar },
    { id: "predictions", label: t("navPredictions"), icon: LineChart },
    { id: "currentPrices", label: t("navCurrentPrices"), icon: Tag },
    { id: "nearbyMandis", label: t("navNearbyMandis"), icon: MapPin },
    { id: "exploreMandis", label: t("navExploreMandis"), icon: Compass },
    { id: "farm", label: t("navFarmHistory"), icon: History },
    { id: "calendar", label: t("navCalendar"), icon: CalendarCheck2 },
    { id: "updates", label: t("navUpdates"), icon: Newspaper },
  ];

  const navItems =
    user?.role === "admin"
      ? [{ id: "admin" as AppView, label: t("navAdmin"), icon: ShieldCheck }, ...mainNav]
      : mainNav;

  const activeNotifications = useMemo(() => {
    if (!notifications.enabled) return [];
    const items: Array<{ id: string; title: string; detail: string; target: AppView }> = [];
    if (notifications.marketPriceChanges) {
      priceAlerts
        .filter((a) => a.isTriggered)
        .forEach((a) => {
          items.push({
            id: a.id,
            title: `Price Alert: ${a.cropName}`,
            detail: `${a.mandiName} reached target ₹${a.targetPrice}/qtl (Demo alert)`,
            target: "currentPrices",
          });
        });
    }
    if (notifications.cropAlerts) {
      items.push({
        id: "notif-crop",
        title: "Regional Sowing Watch",
        detail: "Rabi Tomato acreage trending high in Kolar. Check Planning to Plant before adding area.",
        target: "plan",
      });
    }
    if (notifications.harvestReminders && plantedCrops.some((c) => c.status === "Growing")) {
      items.push({
        id: "notif-harvest",
        title: "Active Crop Check",
        detail: "Inspect lower leaves for morning dew moisture and update growth stage in Already Planted.",
        target: "planted",
      });
    }
    if (notifications.weatherWarnings) {
      items.push({
        id: "notif-weather",
        title: "Field Weather Advisory",
        detail: `Check 7-day rain and wind spray windows for ${user?.district || "your district"}.`,
        target: "weather",
      });
    }
    return items;
  }, [notifications, priceAlerts, plantedCrops, user?.district]);

  const formattedSyncTime = new Date(lastSyncedAt).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  const handleNav = (id: AppView) => {
    navigate(id);
    setMobileMenuOpen(false);
    setProfileMenuOpen(false);
    setNotifOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F8F9F5] dark:bg-[#0D1611] text-[#142018] dark:text-[#ECF2ED] flex flex-col lg:flex-row transition-colors duration-200">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 bg-[#143D29] dark:bg-[#0A1F15] text-white border-r border-[#1F5339] dark:border-[#1B3828] transition-all duration-200 z-30 ${
          collapsed ? "lg:w-[76px]" : "lg:w-64"
        }`}
      >
        <div className="px-4 h-16 border-b border-white/10 flex items-center justify-between gap-2">
          {!collapsed && (
            <button
              onClick={() => handleNav("dashboard")}
              className="flex items-center gap-2 text-lg font-display font-bold tracking-tight text-white whitespace-nowrap cursor-pointer"
            >
              <Sprout className="w-5 h-5 text-[#D99B26] shrink-0" />
              <span>KrishiPulse</span>
            </button>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="p-2 rounded-lg hover:bg-white/10 text-white/80 hover:text-white cursor-pointer mx-auto"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 px-2.5 py-3 space-y-1 overflow-y-auto" aria-label="Primary sidebar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = view === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                title={collapsed ? item.label : undefined}
                className={`w-full flex items-center ${
                  collapsed ? "justify-center px-2" : "gap-3 px-3.5"
                } py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer text-left min-h-[42px] ${
                  active
                    ? "bg-[#2D7A4D] text-white shadow-xs"
                    : "text-white/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Bottom Support, Settings, Sync & Logout */}
        <div className="p-2.5 border-t border-white/10 space-y-1">
          <button
            onClick={() => handleNav("support")}
            title={collapsed ? t("navSupport") : undefined}
            className={`w-full flex items-center ${
              collapsed ? "justify-center px-2" : "gap-3 px-3.5"
            } py-2 rounded-xl text-xs font-medium cursor-pointer ${
              view === "support" ? "bg-[#2D7A4D] text-white" : "text-white/80 hover:bg-white/10"
            }`}
          >
            <HelpCircle className="w-4 h-4 shrink-0" />
            {!collapsed && <span className="truncate">{t("navSupport")}</span>}
          </button>
          <button
            onClick={() => handleNav("settings")}
            title={collapsed ? t("navSettings") : undefined}
            className={`w-full flex items-center ${
              collapsed ? "justify-center px-2" : "gap-3 px-3.5"
            } py-2 rounded-xl text-xs font-medium cursor-pointer ${
              view === "settings" ? "bg-[#2D7A4D] text-white" : "text-white/80 hover:bg-white/10"
            }`}
          >
            <Settings className="w-4 h-4 shrink-0" />
            {!collapsed && <span className="truncate">{t("navSettings")}</span>}
          </button>

          {!collapsed && (
            <div className="px-1 pt-1">
              <PWAInstallButton compact className="w-full" />
            </div>
          )}

          {!collapsed && (
            <div className="px-3 py-2 mt-1 rounded-xl bg-white/5 text-[11px] text-white/75 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  {isOnline ? (
                    <Wifi className="w-3.5 h-3.5 text-[#86EFAC]" />
                  ) : (
                    <WifiOff className="w-3.5 h-3.5 text-[#FDE047]" />
                  )}
                  {isOnline ? t("onlineMode") : t("offlineMode")}
                </span>
                <button
                  onClick={toggleSimulatedOffline}
                  className="underline hover:text-white cursor-pointer"
                >
                  {isOnline ? t("simulateOffline") : t("goOnline")}
                </button>
              </div>
              <div className="flex items-center justify-between tabular-nums">
                <span>
                  {t("lastSynced")}: {formattedSyncTime}
                </span>
                {syncQueue.length > 0 && (
                  <span>
                    {syncQueue.length} {t("pendingSync")}
                  </span>
                )}
              </div>
              {syncQueue.length > 0 && isOnline && (
                <button
                  onClick={syncNow}
                  className="w-full py-1 rounded-md bg-[#D99B26] text-[#142018] font-semibold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  {t("syncNow")}
                </button>
              )}
            </div>
          )}

          <button
            onClick={logout}
            title={collapsed ? t("logout") : undefined}
            className={`w-full flex items-center ${
              collapsed ? "justify-center px-2" : "gap-3 px-3.5"
            } py-2 rounded-xl text-xs font-medium text-white/80 hover:bg-white/10 hover:text-white cursor-pointer`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span className="truncate">{t("logout")}</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div
        className={`flex-1 flex flex-col min-h-screen transition-all duration-200 ${
          collapsed ? "lg:pl-[76px]" : "lg:pl-64"
        }`}
      >
        {/* Top Application Header */}
        <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#142019]/95 backdrop-blur-sm border-b border-[#E2E6DC] dark:border-[#24382C] px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] text-[#142018] dark:text-[#ECF2ED] min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs text-[#5E7064] dark:text-[#9CB0A3] truncate">
                <MapPin className="w-3 h-3 text-[#2D7A4D] dark:text-[#86EFAC] shrink-0" />
                <span className="truncate">
                  {user?.village || "Village"}, {user?.district || "District"}
                </span>
                <button
                  onClick={() => handleNav("farm")}
                  className="hidden sm:inline text-[#1B4D35] dark:text-[#86EFAC] underline ml-1 cursor-pointer"
                >
                  Change
                </button>
              </div>
              <h1 className="text-sm sm:text-base font-display font-bold text-[#142018] dark:text-[#ECF2ED] truncate">
                {navItems.find((n) => n.id === view)?.label ||
                  (view === "settings"
                    ? t("navSettings")
                    : view === "support"
                    ? t("navSupport")
                    : view === "disease"
                    ? t("navDisease")
                    : view === "weather"
                    ? t("navWeather")
                    : t("brandName"))}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0 relative">
            {/* Theme Quick Toggle */}
            <button
              onClick={toggleTheme}
              aria-label={theme === "dark" ? t("lightMode") : t("darkMode")}
              title={theme === "dark" ? t("lightMode") : t("darkMode")}
              className="hidden sm:flex p-2 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-[#F8F9F5] dark:bg-[#0D1611] text-[#142018] dark:text-[#ECF2ED] hover:bg-[#EDF1E7] dark:hover:bg-[#1B2B22] min-h-[40px] min-w-[40px] items-center justify-center cursor-pointer"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <LanguageSelector compact />

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => {
                  setNotifOpen(!notifOpen);
                  setProfileMenuOpen(false);
                }}
                aria-label="Notifications"
                className="relative p-2 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] hover:bg-[#F8F9F5] dark:hover:bg-[#1B2B22] min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer"
              >
                <Bell className="w-4 h-4 text-[#142018] dark:text-[#ECF2ED]" />
                {activeNotifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 px-1.5 min-w-[18px] h-[18px] rounded-full bg-[#D99B26] text-[#142018] text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {activeNotifications.length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] shadow-xl p-4 space-y-3 z-50">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-display font-bold">Notifications</span>
                    <button
                      onClick={() => handleNav("settings")}
                      className="text-xs text-[#1B4D35] dark:text-[#86EFAC] hover:underline cursor-pointer"
                    >
                      Preferences
                    </button>
                  </div>
                  {activeNotifications.length === 0 ? (
                    <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3] py-3">
                      No active alerts right now.
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-72 overflow-y-auto">
                      {activeNotifications.map((n) => (
                        <button
                          key={n.id}
                          onClick={() => handleNav(n.target)}
                          className="w-full text-left p-2.5 rounded-xl bg-[#F8F9F5] dark:bg-[#0D1611] border border-[#E2E6DC] dark:border-[#24382C] hover:border-[#2D7A4D] cursor-pointer"
                        >
                          <p className="text-xs font-semibold text-[#142018] dark:text-[#ECF2ED]">
                            {n.title}
                          </p>
                          <p className="text-[11px] text-[#4A5D50] dark:text-[#9CB0A3] mt-0.5">
                            {n.detail}
                          </p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Top-Right Profile Icon & Menu */}
            <div className="relative">
              <button
                onClick={() => {
                  setProfileMenuOpen(!profileMenuOpen);
                  setNotifOpen(false);
                }}
                aria-label={t("profileMenu")}
                className="flex items-center gap-2 p-1 pr-2 rounded-full border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] hover:bg-[#F8F9F5] dark:hover:bg-[#1B2B22] cursor-pointer min-h-[40px]"
              >
                <img
                  src={user?.avatarUrl || ASSETS.farmerAvatar}
                  alt={user?.name || "Farmer"}
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 rounded-full object-cover bg-[#EDF1E7]"
                />
                <span className="hidden md:inline text-xs font-semibold max-w-[110px] truncate">
                  {user?.name?.split(" ")[0] || "Farmer"}
                </span>
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] shadow-xl p-4 space-y-3 z-50">
                  <div className="pb-3 border-b border-[#E2E6DC] dark:border-[#24382C] space-y-1">
                    <p className="font-display font-bold text-sm">{user?.name}</p>
                    <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3]">
                      {user?.village}, {user?.taluk}, {user?.district}, {user?.state}
                    </p>
                    <p className="text-xs text-[#4A5D50] dark:text-[#9CB0A3] tabular-nums">
                      {user?.landArea} {user?.landUnit} · {user?.soilType} · {user?.irrigation}
                    </p>
                  </div>
                  <div className="space-y-1 text-sm">
                    <button
                      onClick={() => handleNav("farm")}
                      className="w-full text-left px-3 py-2 rounded-xl hover:bg-[#F8F9F5] dark:hover:bg-[#1B2B22] flex items-center gap-2.5 cursor-pointer"
                    >
                      <User className="w-4 h-4 text-[#2D7A4D]" />
                      <span>{t("editProfile")} & Farm Details</span>
                    </button>
                    <button
                      onClick={() => handleNav("settings")}
                      className="w-full text-left px-3 py-2 rounded-xl hover:bg-[#F8F9F5] dark:hover:bg-[#1B2B22] flex items-center gap-2.5 cursor-pointer"
                    >
                      <Settings className="w-4 h-4 text-[#2D7A4D]" />
                      <span>{t("navSettings")}</span>
                    </button>
                    <button
                      onClick={() => handleNav("nearbyMandis")}
                      className="w-full text-left px-3 py-2 rounded-xl hover:bg-[#F8F9F5] dark:hover:bg-[#1B2B22] flex items-center gap-2.5 cursor-pointer"
                    >
                      <Store className="w-4 h-4 text-[#2D7A4D]" />
                      <span>{t("navNearbyMandis")}</span>
                    </button>
                    <button
                      onClick={logout}
                      className="w-full text-left px-3 py-2 rounded-xl hover:bg-[#FEF2F2] dark:hover:bg-[#3A1616] text-[#B91C1C] dark:text-[#FCA5A5] flex items-center gap-2.5 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>{t("logout")}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Offline Banner */}
        {!isOnline && (
          <div className="bg-[#FEF9E7] dark:bg-[#2F240A] border-b border-[#F3D999] dark:border-[#6B4E12] px-4 sm:px-6 py-2 text-xs text-[#713F12] dark:text-[#FDE68A] flex flex-wrap items-center justify-between gap-2">
            <span>{t("offlineAiNotice")}</span>
            <button
              onClick={toggleSimulatedOffline}
              className="font-semibold underline cursor-pointer"
            >
              {t("goOnline")}
            </button>
          </div>
        )}

        {/* Main Content Viewport */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-5 pb-20 lg:pb-6 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Slide-Out Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-72 max-w-[85vw] bg-[#143D29] dark:bg-[#0A1F15] text-white flex flex-col h-full shadow-xl">
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sprout className="w-5 h-5 text-[#D99B26]" />
                <span className="text-lg font-display font-bold">KrishiPulse</span>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg hover:bg-white/10 cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = view === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNav(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium cursor-pointer text-left ${
                      active ? "bg-[#2D7A4D] text-white" : "text-white/85 hover:bg-white/10"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
              <div className="pt-2 mt-2 border-t border-white/10 space-y-1">
                <button
                  onClick={() => handleNav("support")}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-white/85 hover:bg-white/10 cursor-pointer text-left"
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>{t("navSupport")}</span>
                </button>
                <button
                  onClick={() => handleNav("settings")}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-white/85 hover:bg-white/10 cursor-pointer text-left"
                >
                  <Settings className="w-4 h-4" />
                  <span>{t("navSettings")}</span>
                </button>
              </div>
            </nav>
            <div className="p-4 border-t border-white/10 space-y-2 text-xs">
              <PWAInstallButton compact className="w-full" />
              <button
                onClick={toggleTheme}
                className="w-full py-2.5 px-3 rounded-xl bg-white/10 text-white font-medium flex items-center justify-center gap-2 cursor-pointer"
              >
                {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                <span>{theme === "dark" ? t("lightMode") : t("darkMode")}</span>
              </button>
              <button
                onClick={logout}
                className="w-full py-2.5 px-3 rounded-xl border border-white/20 text-white font-medium flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>{t("logout")}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Prominent AI Assistant Entry Point on other pages */}
      {view !== "dashboard" && (
        <button
          onClick={() => handleNav("dashboard")}
          className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#1B4D35] hover:bg-[#143D29] text-white shadow-lg transition-transform hover:scale-[1.02] cursor-pointer min-h-[48px]"
        >
          <Bot className="w-5 h-5" />
          <span className="text-sm font-semibold whitespace-nowrap">{t("navDashboard")}</span>
        </button>
      )}
    </div>
  );
};
