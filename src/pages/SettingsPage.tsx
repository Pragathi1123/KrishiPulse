import React, { useState } from "react";
import { Bell, CheckCircle2, Globe, Lock, Moon, Smartphone, Sun, Trash2, User, Wifi, WifiOff } from "lucide-react";
import { useApp } from "../context/AppContext";
import { LANGUAGES } from "../i18n/translations";
import { LanguageCode, NotificationFrequency } from "../types/krishi";
import { PWAInstallButton } from "../components/PWAInstallButton";

export const SettingsPage: React.FC = () => {
  const {
    user,
    authToken,
    language,
    setLanguage,
    theme,
    setTheme,
    notifications,
    updateNotifications,
    isOnline,
    toggleSimulatedOffline,
    lastSyncedAt,
    syncQueue,
    syncNow,
    navigate,
    deleteAccount,
    logout,
    t,
  } = useApp();

  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [pwSaved, setPwSaved] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError(null);
    setPwSaved(false);
    if (newPw.length < 6) {
      setPwError("New password must be at least 6 characters.");
      return;
    }
    if (!authToken) {
      setPwError("Password change requires signing in with your mobile/email account.");
      return;
    }
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ currentPassword: currentPw, newPassword: newPw }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPwError(data.error || "Unable to update password.");
        return;
      }
      setPwSaved(true);
      setCurrentPw("");
      setNewPw("");
      setTimeout(() => setPwSaved(false), 3000);
    } catch {
      setPwError("Could not reach the server to change your password.");
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      {/* A. Language Settings */}
      <section className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <Globe className="w-5 h-5 text-[#1B4D35] dark:text-[#86EFAC]" />
          <div>
            <h2 className="text-base font-display font-bold">{t("languageSettings")}</h2>
            <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3]">
              Changes navigation, forms, tables, and AI assistant responses across the entire app.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {LANGUAGES.map((lang) => {
            const active = language === lang.code;
            return (
              <button
                key={lang.code}
                onClick={() => setLanguage(lang.code as LanguageCode)}
                className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  active
                    ? "border-[#1B4D35] bg-[#EDF1E7] dark:bg-[#1F3A2B] text-[#143D29] dark:text-[#86EFAC]"
                    : "border-[#D4DBD0] dark:border-[#2C4235] bg-[#F8F9F5] dark:bg-[#0D1611] hover:border-[#2D7A4D]"
                }`}
              >
                <p className="font-display font-bold text-base">{lang.nativeName}</p>
                <p className="text-xs opacity-75">{lang.englishName}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* C. Appearance (Light / Dark Mode) */}
      <section className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          {theme === "dark" ? (
            <Moon className="w-5 h-5 text-[#86EFAC]" />
          ) : (
            <Sun className="w-5 h-5 text-[#D99B26]" />
          )}
          <div>
            <h2 className="text-base font-display font-bold">{t("appearanceSettings")}</h2>
            <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3]">
              Choose comfortable daylight contrast for outdoors or low-glare dark mode at night.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 max-w-md">
          <button
            onClick={() => setTheme("light")}
            className={`p-4 rounded-xl border flex items-center gap-3 cursor-pointer ${
              theme === "light"
                ? "border-[#1B4D35] bg-[#EDF1E7] text-[#143D29] font-semibold"
                : "border-[#D4DBD0] dark:border-[#2C4235] bg-[#F8F9F5] dark:bg-[#0D1611]"
            }`}
          >
            <Sun className="w-5 h-5 text-[#D99B26]" />
            <span className="text-sm">{t("lightMode")}</span>
          </button>
          <button
            onClick={() => setTheme("dark")}
            className={`p-4 rounded-xl border flex items-center gap-3 cursor-pointer ${
              theme === "dark"
                ? "border-[#3A965E] bg-[#1F3A2B] text-[#86EFAC] font-semibold"
                : "border-[#D4DBD0] dark:border-[#2C4235] bg-[#F8F9F5] dark:bg-[#0D1611]"
            }`}
          >
            <Moon className="w-5 h-5" />
            <span className="text-sm">{t("darkMode")}</span>
          </button>
        </div>
      </section>

      {/* B. Notification Preferences */}
      <section className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Bell className="w-5 h-5 text-[#1B4D35] dark:text-[#86EFAC]" />
            <div>
              <h2 className="text-base font-display font-bold">{t("notificationSettings")}</h2>
              <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3]">
                Control alerts for mandi prices, crop advisories, weather, and harvest reminders.
              </p>
            </div>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={notifications.enabled}
              onChange={(e) => updateNotifications({ enabled: e.target.checked })}
              className="w-4 h-4 accent-[#1B4D35]"
            />
            <span>{notifications.enabled ? "Enabled" : "Paused"}</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          {(
            [
              { key: "marketPriceChanges", label: "Market price changes & target alerts" },
              { key: "cropAlerts", label: "Important crop & oversupply alerts" },
              { key: "weatherWarnings", label: "Weather & heavy rainfall warnings" },
              { key: "planningUpdates", label: "Crop planning regional updates" },
              { key: "harvestReminders", label: "Harvest & crop calendar reminders" },
            ] as const
          ).map((item) => (
            <label
              key={item.key}
              className="flex items-center justify-between p-3 rounded-xl bg-[#F8F9F5] dark:bg-[#0D1611] border border-[#E2E6DC] dark:border-[#24382C] cursor-pointer"
            >
              <span className="text-xs font-medium">{item.label}</span>
              <input
                type="checkbox"
                disabled={!notifications.enabled}
                checked={notifications[item.key]}
                onChange={(e) => updateNotifications({ [item.key]: e.target.checked })}
                className="w-4 h-4 accent-[#1B4D35]"
              />
            </label>
          ))}
        </div>

        <div className="pt-3 border-t border-[#EDF1E7] dark:border-[#24382C] max-w-xs space-y-1">
          <label className="block text-xs font-semibold text-[#4A5D50] dark:text-[#9CB0A3]">
            {t("notificationFrequency")}
          </label>
          <select
            value={notifications.frequency || "Daily Digest"}
            disabled={!notifications.enabled}
            onChange={(e) =>
              updateNotifications({ frequency: e.target.value as NotificationFrequency })
            }
            className="w-full px-3.5 py-2 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[42px]"
          >
            <option value="Immediate">Immediate</option>
            <option value="Daily Digest">Daily Digest</option>
            <option value="Weekly Summary">Weekly Summary</option>
          </select>
        </div>
      </section>

      {/* Install Mobile App (PWA) */}
      <section className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Smartphone className="w-5 h-5 text-[#1B4D35] dark:text-[#86EFAC]" />
          <div>
            <h2 className="text-base font-display font-bold">Mobile App Installation</h2>
            <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3]">
              Add KrishiPulse to your home screen for quick launch and offline access to farm logs.
            </p>
          </div>
        </div>
        <PWAInstallButton />
      </section>

      {/* Offline & Sync Controls */}
      <section className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {isOnline ? (
              <Wifi className="w-5 h-5 text-[#2D7A4D]" />
            ) : (
              <WifiOff className="w-5 h-5 text-[#D99B26]" />
            )}
            <div>
              <h2 className="text-base font-display font-bold">Offline Storage & Sync</h2>
              <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3] tabular-nums">
                {t("lastSynced")}: {new Date(lastSyncedAt).toLocaleString()} · {syncQueue.length}{" "}
                {t("pendingSync")}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleSimulatedOffline}
              className="px-3.5 py-2 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] text-xs font-semibold cursor-pointer"
            >
              {isOnline ? t("simulateOffline") : t("goOnline")}
            </button>
            {syncQueue.length > 0 && isOnline && (
              <button
                onClick={syncNow}
                className="px-3.5 py-2 rounded-xl bg-[#1B4D35] text-white text-xs font-semibold cursor-pointer"
              >
                {t("syncNow")}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* D. Account Settings */}
      <section className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <User className="w-5 h-5 text-[#1B4D35] dark:text-[#86EFAC]" />
            <div>
              <h2 className="text-base font-display font-bold">{t("accountSettings")}</h2>
              <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3]">
                {user?.name} · {user?.mobile}
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate("farm")}
            className="px-4 py-2 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] text-xs font-semibold cursor-pointer"
          >
            {t("editProfile")}
          </button>
        </div>

        <form onSubmit={handlePasswordChange} className="pt-4 border-t border-[#E2E6DC] dark:border-[#24382C] space-y-3 max-w-md">
          <p className="text-xs font-semibold flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" />
            <span>{t("changePassword")}</span>
          </p>
          <input
            type="password"
            value={currentPw}
            onChange={(e) => setCurrentPw(e.target.value)}
            placeholder="Current password"
            className="w-full px-3.5 py-2 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[42px]"
          />
          <input
            type="password"
            value={newPw}
            onChange={(e) => setNewPw(e.target.value)}
            placeholder="New password (min 6 chars)"
            className="w-full px-3.5 py-2 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[42px]"
          />
          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#1B4D35] text-white text-xs font-semibold cursor-pointer min-h-[40px]"
            >
              Update Password
            </button>
            {pwSaved && (
              <span className="text-xs text-[#15803D] dark:text-[#86EFAC] inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Password updated securely
              </span>
            )}
          </div>
          {pwError && (
            <p className="text-xs text-[#991B1B] dark:text-[#FCA5A5]">{pwError}</p>
          )}
        </form>

        <div className="pt-4 border-t border-[#E2E6DC] dark:border-[#24382C] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setShowDeleteConfirm(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#FECACA] dark:border-[#7F1D1D] text-xs font-semibold text-[#B91C1C] dark:text-[#FCA5A5] hover:bg-[#FEF2F2] dark:hover:bg-[#3A1616] cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{t("deleteAccount")}</span>
          </button>
          <button
            onClick={logout}
            className="px-4 py-2 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] text-xs font-semibold cursor-pointer"
          >
            {t("logout")}
          </button>
        </div>
      </section>

      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] max-w-sm w-full p-6 space-y-4 shadow-xl">
            <h3 className="font-display font-bold text-lg text-[#991B1B] dark:text-[#FCA5A5]">
              Delete Account & Data?
            </h3>
            <p className="text-xs text-[#4A5D50] dark:text-[#9CB0A3] leading-relaxed">
              This removes your saved farm records, plans, calendar tasks, and chat history stored
              on this device and ends your session. This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] text-xs font-semibold cursor-pointer"
              >
                {t("cancel")}
              </button>
              <button
                type="button"
                onClick={async () => {
                  setShowDeleteConfirm(false);
                  await deleteAccount();
                }}
                className="px-4 py-2 rounded-xl bg-[#B91C1C] text-white text-xs font-semibold cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
