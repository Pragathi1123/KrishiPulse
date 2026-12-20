import React, { useState } from "react";
import { Download, Share, Smartphone, X } from "lucide-react";
import { usePWAInstall } from "../hooks/usePWAInstall";
import { useApp } from "../context/AppContext";

interface PWAInstallButtonProps {
  compact?: boolean;
  className?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
  className = "",
}) => {
  const { canInstall, isInstalled, isIOS, promptInstall } = usePWAInstall();
  const { t } = useApp();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled || !canInstall) return null;

  const handleClick = async () => {
    const result = await promptInstall();
    if (result === "ios" || isIOS) {
      setShowIOSGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors cursor-pointer ${
          compact
            ? "px-3 py-2 text-xs bg-[#D99B26] text-[#142018] hover:bg-[#c98d1d] min-h-[38px]"
            : "px-4 py-2.5 text-sm bg-[#1B4D35] text-white hover:bg-[#143D29] min-h-[44px]"
        } ${className}`}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span className="truncate">{t("installApp")}</span>
      </button>

      {showIOSGuide && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#142019] text-[#142018] dark:text-[#ECF2ED] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] max-w-sm w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Smartphone className="w-5 h-5 text-[#1B4D35] dark:text-[#86EFAC]" />
                <h3 className="font-display font-bold text-base">Install KrishiPulse</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="p-1 text-[#5E7064] hover:text-[#142018] dark:hover:text-white cursor-pointer"
                aria-label="Close install instructions"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ol className="space-y-2.5 text-xs text-[#4A5D50] dark:text-[#9CB0A3] list-decimal list-inside">
              <li>
                Tap the <Share className="w-3.5 h-3.5 inline mx-0.5 text-[#1B4D35] dark:text-[#86EFAC]" />{" "}
                <strong>Share</strong> button in Safari.
              </li>
              <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
              <li>Tap <strong>Add</strong> to open KrishiPulse like an app, even offline.</li>
            </ol>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full py-2.5 rounded-xl bg-[#1B4D35] text-white text-sm font-semibold cursor-pointer min-h-[42px]"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
