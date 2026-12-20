import React from "react";
import { Globe } from "lucide-react";
import { LANGUAGES } from "../i18n/translations";
import { useApp } from "../context/AppContext";
import { LanguageCode } from "../types/krishi";

interface LanguageSelectorProps {
  compact?: boolean;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({ compact = false }) => {
  const { language, setLanguage, t } = useApp();

  return (
    <label className="inline-flex items-center gap-1.5 text-sm text-[#142018] dark:text-[#ECF2ED] cursor-pointer shrink-0">
      <Globe className="w-4 h-4 text-[#1B4D35] dark:text-[#86EFAC] shrink-0" aria-hidden="true" />
      <span className="sr-only">{t("languageLabel")}</span>
      <select
        aria-label={t("languageLabel")}
        value={language}
        onChange={(e) => setLanguage(e.target.value as LanguageCode)}
        className={`bg-white dark:bg-[#142019] border border-[#D4DBD0] dark:border-[#2C4235] rounded-lg font-medium text-[#142018] dark:text-[#ECF2ED] focus:outline-none focus:ring-2 focus:ring-[#2D7A4D] transition-colors cursor-pointer ${
          compact ? "px-2 py-1.5 text-xs" : "px-3 py-2 text-sm min-h-[40px]"
        }`}
      >
        {LANGUAGES.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.nativeName} ({lang.englishName})
          </option>
        ))}
      </select>
    </label>
  );
};
