import React, { useState } from "react";
import {
  Bot,
  Camera,
  CheckCircle2,
  ChevronDown,
  HelpCircle,
  LineChart,
  Mic,
  PhoneCall,
  Send,
  ShieldAlert,
  Sprout,
  Store,
  WifiOff,
} from "lucide-react";
import { useApp } from "../context/AppContext";

export const SupportPage: React.FC = () => {
  const { navigate, language, t } = useApp();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [fbCategory, setFbCategory] = useState("Price Data");
  const [fbMessage, setFbMessage] = useState("");
  const [fbStatus, setFbStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [fbError, setFbError] = useState<string | null>(null);

  const faqs = [
    {
      q: "Are market prices and 10-month predictions guaranteed?",
      a: "No. Sample snapshots and 10-month forecasts help compare seasonal trends and supply risk only. Always confirm current live auction rates at your APMC or Krishi Marata Vahini before selling.",
    },
    {
      q: "Can I use KrishiPulse without internet connectivity?",
      a: "Yes. Your saved farm profile, planted crops, crop calendar tasks, and last-synced prices remain available offline. Live AI answers, voice transcription, and fresh weather forecasts need internet.",
    },
    {
      q: "Can I edit what the app hears when I speak in Kannada, Telugu, or Hindi?",
      a: "Yes. After you finish speaking, KrishiPulse shows your transcribed question in an editable box so you can correct any word before sending it to the AI assistant.",
    },
    {
      q: "Does the leaf disease scanner confirm the exact disease?",
      a: "It provides a preliminary inspection only and avoids prescribing banned chemicals or arbitrary dosages. Always confirm with your nearest KVK or licensed agricultural officer.",
    },
  ];

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFbError(null);
    if (fbMessage.trim().length < 5) {
      setFbError("Please describe your question or issue in at least a few words.");
      return;
    }
    setFbStatus("sending");
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: fbCategory,
          message: fbMessage.trim(),
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to submit feedback.");
      setFbStatus("sent");
      setFbMessage("");
    } catch (err: unknown) {
      setFbStatus("error");
      setFbError(err instanceof Error ? err.message : "Could not send feedback right now.");
    }
  };

  const guides = [
    {
      icon: Mic,
      title: "1. Ask AI by Voice, Text, or Leaf Photo",
      detail:
        "Open the AI Assistant on your main screen, tap Voice to speak in Kannada, Telugu, Hindi, or English, or tap Camera / Photo to show a diseased leaf.",
      actionLabel: "Open AI Assistant",
      target: "dashboard" as const,
    },
    {
      icon: Sprout,
      title: "2. Check Supply Risk Before Buying Seeds",
      detail:
        "Use Planning to Plant to see how many nearby farmers are planting the same crop, potential oversupply warnings, and alternative crops matched to your soil.",
      actionLabel: "Open Crop Planning",
      target: "plan" as const,
    },
    {
      icon: LineChart,
      title: "3. Compare 10-Month Trends & Nearby Mandis",
      detail:
        "Explore 10-Month Predictions for seasonal price patterns, check Current Market Prices, and compare rates across mandis before booking transport.",
      actionLabel: "Check Current Prices",
      target: "currentPrices" as const,
    },
    {
      icon: Camera,
      title: "4. Leaf Disease Photography Tips",
      detail:
        "Take photos in natural daylight without flash, hold steady 15–25 cm from the affected leaf, and avoid blurry shadows for clearer preliminary guidance.",
      actionLabel: "Open Leaf Check",
      target: "disease" as const,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6">
        <p className="text-xs font-medium text-[#2D7A4D] dark:text-[#86EFAC]">
          Farmer Assistance & Visual Guide
        </p>
        <h2 className="text-xl sm:text-2xl font-display font-bold text-[#142018] dark:text-[#ECF2ED] mt-0.5 flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-[#2D7A4D] dark:text-[#86EFAC]" />
          <span>{t("navSupport")}</span>
        </h2>
        <p className="text-sm text-[#4A5D50] dark:text-[#9CB0A3] mt-1">
          Simple step-by-step guidance for getting the most out of KrishiPulse, plus official
          agricultural helplines.
        </p>
      </div>

      {/* Step Guides */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {guides.map((g) => {
          const Icon = g.icon;
          return (
            <div
              key={g.title}
              className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-xl bg-[#EDF1E7] dark:bg-[#1E3326] text-[#1B4D35] dark:text-[#86EFAC] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-display font-bold text-base text-[#142018] dark:text-[#ECF2ED]">
                  {g.title}
                </h3>
                <p className="text-xs text-[#4A5D50] dark:text-[#9CB0A3] leading-relaxed">
                  {g.detail}
                </p>
              </div>
              <button
                onClick={() => navigate(g.target)}
                className="w-fit px-4 py-2 rounded-xl bg-[#F8F9F5] dark:bg-[#0D1611] border border-[#D4DBD0] dark:border-[#2C4235] text-xs font-semibold text-[#1B4D35] dark:text-[#86EFAC] hover:bg-[#EDF1E7] dark:hover:bg-[#1B2B22] cursor-pointer min-h-[40px]"
              >
                {g.actionLabel}
              </button>
            </div>
          );
        })}
      </div>

      {/* Helplines & Transparency */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <PhoneCall className="w-5 h-5 text-[#1B4D35] dark:text-[#86EFAC]" />
            <h3 className="font-display font-bold text-base text-[#142018] dark:text-[#ECF2ED]">
              Official Agricultural Helplines (India)
            </h3>
          </div>
          <div className="p-4 rounded-xl bg-[#F8F9F5] dark:bg-[#0D1611] border border-[#E2E6DC] dark:border-[#24382C] space-y-1.5">
            <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3]">
              Kisan Call Center (Toll-Free · 6 AM – 10 PM)
            </p>
            <p className="text-2xl font-mono font-bold tabular-nums text-[#1B4D35] dark:text-[#86EFAC]">
              1800-180-1551
            </p>
            <p className="text-xs text-[#4A5D50] dark:text-[#9CB0A3]">
              Speak directly with state agricultural specialists in your local language for soil
              tests, pesticide dosage verification, and government crop insurance queries.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#F8F9F5] dark:bg-[#0D1611] border border-[#E2E6DC] dark:border-[#24382C] space-y-1 text-xs text-[#4A5D50] dark:text-[#9CB0A3]">
            <p className="font-semibold text-[#142018] dark:text-[#ECF2ED] flex items-center gap-1.5">
              <Store className="w-4 h-4 text-[#D99B26]" />
              <span>District Krishi Vigyan Kendra (KVK)</span>
            </p>
            <p>
              Before spraying chemical fungicides or bactericides, always confirm recommended
              dosages and waiting periods with your nearest KVK or licensed agri-input officer.
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-5 h-5 text-[#D99B26]" />
            <h3 className="font-display font-bold text-base text-[#142018] dark:text-[#ECF2ED]">
              Data Honesty & Offline Behavior
            </h3>
          </div>
          <div className="space-y-3 text-xs text-[#4A5D50] dark:text-[#9CB0A3] leading-relaxed">
            <p className="flex items-start gap-2">
              <Bot className="w-4 h-4 text-[#2D7A4D] shrink-0 mt-0.5" />
              <span>{t("noPriceGuarantee")}</span>
            </p>
            <p className="flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-[#B97E14] shrink-0 mt-0.5" />
              <span>{t("preliminaryWarning")}</span>
            </p>
            <p className="flex items-start gap-2">
              <WifiOff className="w-4 h-4 text-[#5E7064] shrink-0 mt-0.5" />
              <span>{t("offlineAiNotice")}</span>
            </p>
          </div>
        </div>
      </div>

      {/* FAQ Accordion & Issue Report Form */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-3">
          <h3 className="font-display font-bold text-base">{t("faqTitle")}</h3>
          <div className="space-y-2">
            {faqs.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-xl border border-[#E2E6DC] dark:border-[#24382C] bg-[#F8F9F5] dark:bg-[#0D1611] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-4 py-3 text-left flex items-center justify-between gap-3 text-xs sm:text-sm font-semibold cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 text-[#5E7064] transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="px-4 pb-3.5 text-xs text-[#4A5D50] dark:text-[#9CB0A3] leading-relaxed">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <form
          onSubmit={handleFeedbackSubmit}
          className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-4"
        >
          <h3 className="font-display font-bold text-base">{t("feedbackFormTitle")}</h3>
          <div>
            <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
              Topic
            </label>
            <select
              value={fbCategory}
              onChange={(e) => setFbCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
            >
              <option value="Price Data">Market Prices / Mandis</option>
              <option value="AI Answer">AI Answer Quality</option>
              <option value="Language">Translation / Voice Issue</option>
              <option value="Bug">App Bug</option>
              <option value="Feature">Feature Suggestion</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
              Your Message
            </label>
            <textarea
              rows={3}
              value={fbMessage}
              onChange={(e) => setFbMessage(e.target.value)}
              placeholder="Tell us what went wrong or how we can help your farm better..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm"
            />
          </div>
          {fbError && <p className="text-xs text-[#991B1B] dark:text-[#FCA5A5]">{fbError}</p>}
          {fbStatus === "sent" && (
            <div className="p-3 rounded-xl bg-[#F0FDF4] dark:bg-[#143322] border border-[#BBF7D0] dark:border-[#22543D] text-xs text-[#166534] dark:text-[#86EFAC] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Thank you! Your report has been recorded.</span>
            </div>
          )}
          <button
            type="submit"
            disabled={fbStatus === "sending"}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1B4D35] hover:bg-[#143D29] text-white text-sm font-semibold cursor-pointer min-h-[44px] disabled:opacity-60"
          >
            <Send className="w-4 h-4" />
            <span>{fbStatus === "sending" ? "Sending..." : "Submit Report"}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
