import React, { useEffect, useRef, useState } from "react";
import {
  Bot,
  Camera,
  CloudRain,
  ImagePlus,
  Loader2,
  Mic,
  Plus,
  Search,
  Send,
  Sprout,
  Square,
  Tag,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { LANGUAGES } from "../i18n/translations";
import { ChatMessage, ChatSession } from "../types/krishi";

const SUGGESTED_QUESTIONS: Record<string, string[]> = {
  en: [
    "Why are my tomato leaves turning yellow?",
    "Which crop should I plant this season?",
    "What fertilizer is suitable for my crop?",
    "What are today's vegetable prices?",
    "How can I control pests?",
  ],
  kn: [
    "ನನ್ನ ಟೊಮ್ಯಾಟೊ ಎಲೆಗಳು ಹಳದಿ ಬಣ್ಣಕ್ಕೆ ತಿರುಗುತ್ತಿರುವುದು ಏಕೆ?",
    "ಈ ಋತುವಿನಲ್ಲಿ ನಾನು ಯಾವ ಬೆಳೆ ಬೆಳೆಯಬೇಕು?",
    "ನನ್ನ ಬೆಳೆಗೆ ಯಾವ ಗೊಬ್ಬರ ಸೂಕ್ತವಾಗಿದೆ?",
    "ಇಂದಿನ ತರಕಾರಿ ಬೆಲೆಗಳು ಎಷ್ಟು?",
    "ಕೀಟಗಳನ್ನು ಹೇಗೆ ನಿಯಂತ್ರಿಸಬಹುದು?",
  ],
  te: [
    "నా టమోటా ఆకులు ఎందుకు పసుపు రంగులోకి మారుతున్నాయి?",
    "ఈ సీజన్‌లో నేను ఏ పంట వేయాలి?",
    "నా పంటకు ఏ ఎరువు సరిపోతుంది?",
    "ఈరోజు కూరగాయల ధరలు ఎంత?",
    "పురుగులను ఎలా నియంత్రించవచ్చు?",
  ],
  hi: [
    "मेरे टमाटर की पत्तियां पीली क्यों पड़ रही हैं?",
    "इस मौसम में मुझे कौन सी फसल बोनी चाहिए?",
    "मेरी फसल के लिए कौन सी खाद उपयुक्त है?",
    "आज की सब्ज़ियों के मंडी भाव क्या हैं?",
    "कीटों को सुरक्षित रूप से कैसे नियंत्रित करें?",
  ],
};

export const DashboardChatbotPage: React.FC = () => {
  const {
    user,
    language,
    chatSessions,
    saveChatSession,
    deleteChatSession,
    isOnline,
    navigate,
    plantedCrops,
    currentPrices,
    t,
  } = useApp();

  const [activeSessionId, setActiveSessionId] = useState<string>(
    chatSessions[0]?.id || `chat-${Date.now()}`
  );
  const activeSession = chatSessions.find((s) => s.id === activeSessionId);
  const [messages, setMessages] = useState<ChatMessage[]>(activeSession?.messages || []);
  const [historySearch, setHistorySearch] = useState("");
  const [showMobileHistory, setShowMobileHistory] = useState(false);

  const [inputText, setInputText] = useState("");
  const [attachedImage, setAttachedImage] = useState<{
    base64: string;
    mimeType: string;
    previewUrl: string;
  } | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Voice recording & TTS
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [pendingTranscript, setPendingTranscript] = useState<string | null>(null);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordingCancelledRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const found = chatSessions.find((s) => s.id === activeSessionId);
    setMessages(found ? found.messages : []);
  }, [activeSessionId, chatSessions]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const startNewChat = () => {
    const newId = `chat-${Date.now()}`;
    setActiveSessionId(newId);
    setMessages([]);
    setError(null);
    setShowMobileHistory(false);
  };

  const handleImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        const [meta, base64] = reader.result.split(",");
        const mimeMatch = meta.match(/data:(.*?);base64/);
        setAttachedImage({
          base64,
          mimeType: mimeMatch?.[1] || file.type || "image/jpeg",
          previewUrl: reader.result,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const sendMessage = async (overrideText?: string, isVoiceNote = false) => {
    const textToSend = (overrideText ?? inputText).trim();
    if (!textToSend && !attachedImage) return;

    if (!isOnline) {
      setError(t("offlineAiNotice"));
      return;
    }

    setError(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: textToSend || "Attached crop photograph for inspection.",
      imagePreview: attachedImage?.previewUrl,
      timestamp: new Date().toISOString(),
      isVoiceNote,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInputText("");
    const currentImage = attachedImage;
    setAttachedImage(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMsg.text,
          language,
          history: messages.map((m) => ({ role: m.role, text: m.text })),
          imageBase64: currentImage?.base64,
          imageMimeType: currentImage?.mimeType,
          farmerContext: {
            ...user,
            activeCrops: plantedCrops
              .map((c) => `${c.cropName} (${c.status}, planted ${c.plantingDate}, stage: ${c.growthStageNote || "standard"})`)
              .join("; "),
          },
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Unable to reach AI assistant.");
      }

      const aiMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        text: data.reply,
        timestamp: new Date().toISOString(),
      };

      const finalMessages = [...nextMessages, aiMsg];
      setMessages(finalMessages);

      const sessionToSave: ChatSession = {
        id: activeSessionId,
        title: (textToSend || "Crop photo check").slice(0, 46),
        language,
        updatedAt: new Date().toISOString(),
        messages: finalMessages,
        isDemoRecord: false,
      };
      saveChatSession(sessionToSave);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to get response from AI assistant.");
    } finally {
      setIsLoading(false);
    }
  };

  const clearRecordTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setRecordingSeconds(0);
  };

  const cancelRecording = () => {
    recordingCancelledRef.current = true;
    clearRecordTimer();
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
  };

  const toggleRecording = async () => {
    if (!isOnline) {
      setError(t("offlineAiNotice"));
      return;
    }

    if (isRecording) {
      recordingCancelledRef.current = false;
      clearRecordTimer();
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      return;
    }

    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      recordingCancelledRef.current = false;
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        if (recordingCancelledRef.current) {
          audioChunksRef.current = [];
          return;
        }
        const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        const reader = new FileReader();
        reader.onload = async () => {
          if (typeof reader.result !== "string") return;
          const base64 = reader.result.split(",")[1];
          setIsTranscribing(true);
          try {
            const res = await fetch("/api/ai/transcribe", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ audioBase64: base64, mimeType: "audio/webm", language }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Transcription failed");
            if (data.text) {
              // Let farmer review & edit transcription before sending
              setPendingTranscript(data.text);
            } else {
              setError("No clear speech detected. Please speak closer to the mic or type your question.");
            }
          } catch (err: unknown) {
            setError(
              err instanceof Error
                ? err.message
                : "Voice transcription unavailable. Please type your question."
            );
          } finally {
            setIsTranscribing(false);
          }
        };
        reader.readAsDataURL(blob);
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);
      timerRef.current = setInterval(() => setRecordingSeconds((s) => s + 1), 1000);
    } catch {
      setError("Microphone permission was denied or is unavailable. Enable microphone access in browser settings or type your question.");
    }
  };

  const stopSpeech = () => {
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      audioPlayerRef.current = null;
    }
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingMessageId(null);
  };

  const speakMessage = async (msg: ChatMessage) => {
    if (speakingMessageId === msg.id) {
      stopSpeech();
      return;
    }
    stopSpeech();
    setSpeakingMessageId(msg.id);

    if (isOnline) {
      try {
        const res = await fetch("/api/ai/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: msg.text, language }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.audioBase64) {
            const audio = new Audio(`data:${data.mimeType || "audio/wav"};base64,${data.audioBase64}`);
            audioPlayerRef.current = audio;
            audio.onended = () => setSpeakingMessageId(null);
            audio.onerror = () => setSpeakingMessageId(null);
            await audio.play();
            return;
          }
        }
      } catch {
        // Fallback to browser TTS
      }
    }

    if ("speechSynthesis" in window) {
      const utter = new SpeechSynthesisUtterance(msg.text);
      const langMeta = LANGUAGES.find((l) => l.code === language);
      utter.lang = langMeta?.bcp47 || "en-IN";
      utter.onend = () => setSpeakingMessageId(null);
      utter.onerror = () => setSpeakingMessageId(null);
      window.speechSynthesis.speak(utter);
    } else {
      setSpeakingMessageId(null);
    }
  };

  const filteredSessions = chatSessions.filter(
    (s) =>
      !historySearch.trim() ||
      s.title.toLowerCase().includes(historySearch.trim().toLowerCase())
  );

  const prompts = SUGGESTED_QUESTIONS[language] || SUGGESTED_QUESTIONS.en;
  const kolarTomato = currentPrices.find((p) => p.cropId === "tomato");

  return (
    <div className="space-y-4">
      {/* Compact Top Contextual Strip: Greeting + Quick Services */}
      <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium text-[#2D7A4D] dark:text-[#86EFAC]">
            {new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
          <h2 className="text-base sm:text-lg font-display font-bold">
            {t("aiGreeting")}, {user?.name?.split(" ")[0] || "Farmer"}
          </h2>
          <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3]">
            {user?.village}, {user?.district} · {user?.landArea} {user?.landUnit} ({user?.soilType})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            onClick={() => navigate("plan")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EDF1E7] dark:bg-[#1F3A2B] text-[#143D29] dark:text-[#86EFAC] font-semibold hover:opacity-90 cursor-pointer"
          >
            <Sprout className="w-3.5 h-3.5" />
            <span>{t("navPlan")}</span>
          </button>
          <button
            onClick={() => navigate("disease")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D4DBD0] dark:border-[#2C4235] font-medium hover:bg-[#F8F9F5] dark:hover:bg-[#1B2B22] cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5 text-[#2D7A4D]" />
            <span>{t("navDisease")}</span>
          </button>
          <button
            onClick={() => navigate("weather")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D4DBD0] dark:border-[#2C4235] font-medium hover:bg-[#F8F9F5] dark:hover:bg-[#1B2B22] cursor-pointer"
          >
            <CloudRain className="w-3.5 h-3.5 text-[#2D7A4D]" />
            <span>{t("navWeather")}</span>
          </button>
        </div>
      </div>

      {/* Central AI Chatbot Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Conversation History Panel (Desktop + Mobile Toggle) */}
        <div
          className={`${
            showMobileHistory ? "block" : "hidden lg:flex"
          } lg:col-span-3 bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-4 flex-col gap-3 max-h-[640px]`}
        >
          <button
            onClick={startNewChat}
            className="w-full py-2.5 px-4 rounded-xl bg-[#1B4D35] hover:bg-[#143D29] text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer min-h-[44px]"
          >
            <Plus className="w-4 h-4" />
            <span>{t("newChat")}</span>
          </button>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#5E7064] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={historySearch}
              onChange={(e) => setHistorySearch(e.target.value)}
              placeholder={t("searchChats")}
              className="w-full pl-8 pr-3 py-2 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-[#F8F9F5] dark:bg-[#0D1611] text-xs"
            />
          </div>

          <p className="text-[11px] font-semibold text-[#5E7064] dark:text-[#9CB0A3] px-1">
            {t("prevConversations")} ({filteredSessions.length})
          </p>

          <div className="flex-1 overflow-y-auto space-y-1.5">
            {filteredSessions.map((s) => (
              <div
                key={s.id}
                className={`group flex items-center justify-between gap-1 px-3 py-2.5 rounded-xl text-xs transition-colors ${
                  s.id === activeSessionId
                    ? "bg-[#EDF1E7] dark:bg-[#1F3A2B] text-[#143D29] dark:text-[#86EFAC] font-semibold"
                    : "hover:bg-[#F8F9F5] dark:hover:bg-[#1B2B22] text-[#4A5D50] dark:text-[#9CB0A3]"
                }`}
              >
                <button
                  onClick={() => {
                    setActiveSessionId(s.id);
                    setShowMobileHistory(false);
                  }}
                  className="flex-1 text-left min-w-0 cursor-pointer"
                >
                  <p className="truncate">{s.title}</p>
                  <p className="text-[10px] opacity-75 mt-0.5">
                    {s.isDemoRecord ? "Sample" : "Saved"} ·{" "}
                    {new Date(s.updatedAt).toLocaleDateString()}
                  </p>
                </button>
                <button
                  onClick={() => {
                    deleteChatSession(s.id);
                    if (s.id === activeSessionId) startNewChat();
                  }}
                  aria-label="Delete conversation"
                  className="p-1.5 opacity-60 hover:opacity-100 hover:text-[#B91C1C] cursor-pointer shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Main Conversational Interface */}
        <div className="lg:col-span-9 bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] flex flex-col min-h-[540px] max-h-[640px]">
          {/* Chatbot Top Header */}
          <div className="px-5 py-3.5 border-b border-[#E2E6DC] dark:border-[#24382C] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#1B4D35] text-white flex items-center justify-center shrink-0">
                <Bot className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-display font-bold truncate">
                  KrishiPulse AI Sahayak
                </h3>
                <p className="text-xs text-[#5E7064] dark:text-[#9CB0A3] truncate">
                  Active Language:{" "}
                  {LANGUAGES.find((l) => l.code === language)?.nativeName}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setShowMobileHistory(!showMobileHistory)}
                className="lg:hidden px-3 py-1.5 rounded-lg border border-[#D4DBD0] dark:border-[#2C4235] text-xs font-medium cursor-pointer"
              >
                {showMobileHistory ? "Back to Chat" : "History"}
              </button>
              <button
                onClick={startNewChat}
                className="px-3 py-1.5 rounded-lg border border-[#D4DBD0] dark:border-[#2C4235] text-xs font-semibold hover:bg-[#F8F9F5] dark:hover:bg-[#1B2B22] cursor-pointer"
              >
                {t("newChat")}
              </button>
            </div>
          </div>

          {/* Messages Viewport */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            {/* Introductory message + suggested cards when chat is empty or at start */}
            {messages.length === 0 && (
              <div className="space-y-5 py-2">
                <div className="p-5 rounded-2xl bg-[#F8F9F5] dark:bg-[#0D1611] border border-[#E2E6DC] dark:border-[#24382C] space-y-2">
                  <p className="text-sm sm:text-base leading-relaxed text-[#142018] dark:text-[#ECF2ED]">
                    {t("aiIntroMessage")}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-[#5E7064] dark:text-[#9CB0A3] mb-2.5">
                    Tap any question to ask right away:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {prompts.map((q) => (
                      <button
                        key={q}
                        onClick={() => sendMessage(q)}
                        className="text-left p-3.5 rounded-xl border border-[#E2E6DC] dark:border-[#24382C] bg-[#F8F9F5] dark:bg-[#0D1611] hover:border-[#2D7A4D] text-xs sm:text-sm font-medium transition-colors cursor-pointer min-h-[48px]"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[88%] sm:max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed space-y-2 ${
                    m.role === "user"
                      ? "bg-[#1B4D35] text-white"
                      : "bg-[#F8F9F5] dark:bg-[#0D1611] border border-[#E2E6DC] dark:border-[#24382C] text-[#142018] dark:text-[#ECF2ED]"
                  }`}
                >
                  {m.imagePreview && (
                    <img
                      src={m.imagePreview}
                      alt="Uploaded crop"
                      referrerPolicy="no-referrer"
                      className="max-h-48 rounded-xl object-cover"
                    />
                  )}
                  {m.isVoiceNote && (
                    <p className="text-[11px] opacity-80">Voice input transcribed</p>
                  )}
                  <p className="whitespace-pre-line">{m.text}</p>

                  {m.role === "assistant" && (
                    <div className="pt-1.5 flex items-center justify-between gap-3 border-t border-[#E2E6DC] dark:border-[#24382C] text-xs text-[#5E7064] dark:text-[#9CB0A3]">
                      <button
                        onClick={() => speakMessage(m)}
                        className="inline-flex items-center gap-1.5 font-semibold text-[#1B4D35] dark:text-[#86EFAC] hover:underline cursor-pointer"
                      >
                        {speakingMessageId === m.id ? (
                          <>
                            <VolumeX className="w-3.5 h-3.5" />
                            <span>{t("stopAudio")}</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-3.5 h-3.5" />
                            <span>{t("listenReply")}</span>
                          </>
                        )}
                      </button>
                      <span className="text-[11px] tabular-nums">
                        {new Date(m.timestamp).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {(isLoading || isTranscribing) && (
              <div className="flex justify-start">
                <div className="rounded-2xl px-4 py-3 bg-[#F8F9F5] dark:bg-[#0D1611] border border-[#E2E6DC] dark:border-[#24382C] text-xs text-[#4A5D50] dark:text-[#9CB0A3] inline-flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-[#2D7A4D]" />
                  <span>
                    {isTranscribing
                      ? "Transcribing your spoken question..."
                      : "Preparing practical farming advice..."}
                  </span>
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-[#FEF2F2] dark:bg-[#3A1616] border border-[#FECACA] dark:border-[#7F1D1D] text-xs text-[#991B1B] dark:text-[#FCA5A5]"
              >
                {error}
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Prominent 5-Control Input Bar: Text, Mic, Image Upload, Camera, Send */}
          <div className="p-3.5 sm:p-4 border-t border-[#E2E6DC] dark:border-[#24382C] space-y-2.5 bg-white dark:bg-[#142019] rounded-b-2xl">
            {isRecording && (
              <div className="p-3 rounded-xl bg-[#FEF2F2] dark:bg-[#3A1616] border border-[#FECACA] dark:border-[#7F1D1D] flex flex-wrap items-center justify-between gap-2 text-xs text-[#991B1B] dark:text-[#FCA5A5]">
                <span className="inline-flex items-center gap-2 font-semibold tabular-nums">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#DC2626] animate-pulse" />
                  Recording voice note ({String(Math.floor(recordingSeconds / 60)).padStart(2, "0")}:
                  {String(recordingSeconds % 60).padStart(2, "0")})
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={cancelRecording}
                    className="px-3 py-1.5 rounded-lg border border-[#FCA5A5] font-medium cursor-pointer"
                  >
                    {t("cancelRecording")}
                  </button>
                  <button
                    type="button"
                    onClick={toggleRecording}
                    className="px-3 py-1.5 rounded-lg bg-[#991B1B] text-white font-semibold cursor-pointer"
                  >
                    Done & Review
                  </button>
                </div>
              </div>
            )}

            {pendingTranscript !== null && (
              <div className="p-3.5 rounded-xl bg-[#F0FDF4] dark:bg-[#143322] border border-[#86EFAC] dark:border-[#22543D] space-y-2">
                <p className="text-xs font-semibold text-[#143D29] dark:text-[#86EFAC]">
                  {t("voiceReviewTitle")}
                </p>
                <textarea
                  rows={2}
                  value={pendingTranscript}
                  onChange={(e) => setPendingTranscript(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#C9D2C5] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm"
                />
                <div className="flex justify-end gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setPendingTranscript(null)}
                    className="px-3 py-1.5 rounded-lg border border-[#C9D2C5] dark:border-[#2C4235] font-medium cursor-pointer"
                  >
                    {t("cancel")}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const edited = pendingTranscript.trim();
                      setPendingTranscript(null);
                      if (edited) void sendMessage(edited, true);
                    }}
                    className="px-4 py-1.5 rounded-lg bg-[#1B4D35] text-white font-semibold cursor-pointer"
                  >
                    {t("sendTranscribed")}
                  </button>
                </div>
              </div>
            )}

            {attachedImage && (
              <div className="inline-flex items-center gap-2 p-1.5 pr-3 rounded-xl bg-[#F8F9F5] dark:bg-[#0D1611] border border-[#E2E6DC] dark:border-[#24382C]">
                <img
                  src={attachedImage.previewUrl}
                  alt="Crop photo preview"
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-lg object-cover"
                />
                <span className="text-xs">Photo ready to send</span>
                <button
                  onClick={() => setAttachedImage(null)}
                  className="p-1 hover:text-[#B91C1C] cursor-pointer"
                  aria-label="Remove attached photo"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="flex flex-wrap sm:flex-nowrap items-center gap-2"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={isRecording ? t("recordingVoice") : t("askPlaceholder")}
                className="w-full sm:flex-1 px-4 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-[#F8F9F5] dark:bg-[#0D1611] text-sm min-h-[46px]"
              />

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                {/* Microphone Button */}
                <button
                  type="button"
                  onClick={toggleRecording}
                  title={t("micButton")}
                  aria-label={t("micButton")}
                  className={`px-3 py-2.5 rounded-xl border min-h-[46px] inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                    isRecording
                      ? "border-[#B91C1C] bg-[#FEF2F2] text-[#B91C1C]"
                      : "border-[#D4DBD0] dark:border-[#2C4235] bg-[#F8F9F5] dark:bg-[#0D1611] hover:bg-[#EDF1E7] dark:hover:bg-[#1B2B22]"
                  }`}
                >
                  {isRecording ? <Square className="w-4 h-4" /> : <Mic className="w-4 h-4 text-[#1B4D35] dark:text-[#86EFAC]" />}
                  <span className="hidden md:inline">{t("micButton")}</span>
                </button>

                {/* Image Upload Button */}
                <label
                  title={t("galleryButton")}
                  className="px-3 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-[#F8F9F5] dark:bg-[#0D1611] hover:bg-[#EDF1E7] dark:hover:bg-[#1B2B22] min-h-[46px] inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
                >
                  <ImagePlus className="w-4 h-4 text-[#1B4D35] dark:text-[#86EFAC]" />
                  <span className="hidden md:inline">{t("galleryButton")}</span>
                  <input type="file" accept="image/*" onChange={handleImagePick} className="sr-only" />
                </label>

                {/* Mobile Camera Capture Button */}
                <label
                  title={t("cameraButton")}
                  className="px-3 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-[#F8F9F5] dark:bg-[#0D1611] hover:bg-[#EDF1E7] dark:hover:bg-[#1B2B22] min-h-[46px] inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
                >
                  <Camera className="w-4 h-4 text-[#1B4D35] dark:text-[#86EFAC]" />
                  <span className="hidden md:inline">{t("cameraButton")}</span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleImagePick}
                    className="sr-only"
                  />
                </label>

                {/* Send Button */}
                <button
                  type="submit"
                  disabled={isLoading || (!inputText.trim() && !attachedImage)}
                  className="px-4 py-2.5 rounded-xl bg-[#1B4D35] hover:bg-[#143D29] text-white text-sm font-semibold disabled:opacity-50 min-h-[46px] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{t("send")}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Daily Farming Updates Strip Below Chatbot */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          onClick={() => navigate("updates")}
          className="text-left bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-4 hover:border-[#2D7A4D] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-[#5E7064] dark:text-[#9CB0A3]">
            <span>{t("navUpdates")}</span>
            <Tag className="w-4 h-4 text-[#2D7A4D]" />
          </div>
          <p className="font-display font-bold text-sm mt-1">
            {kolarTomato?.mandiName}: Tomato ₹{kolarTomato?.modalPrice.toLocaleString("en-IN")}/qtl
          </p>
          <p className="text-xs text-[#4A5D50] dark:text-[#9CB0A3] mt-0.5">
            Verified portals, advisories & sample market snapshot
          </p>
        </button>

        <button
          onClick={() => navigate("predictions")}
          className="text-left bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-4 hover:border-[#2D7A4D] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-[#5E7064] dark:text-[#9CB0A3]">
            <span>{t("navPredictions")}</span>
            <Sprout className="w-4 h-4 text-[#D99B26]" />
          </div>
          <p className="font-display font-bold text-sm mt-1">
            Check 10-Month Harvest Price Outlook
          </p>
          <p className="text-xs text-[#4A5D50] dark:text-[#9CB0A3] mt-0.5">
            Compare vegetables, fruits & grains before choosing your next crop
          </p>
        </button>

        <button
          onClick={() => navigate("calendar")}
          className="text-left bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-4 hover:border-[#2D7A4D] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-[#5E7064] dark:text-[#9CB0A3]">
            <span>{t("navCalendar")}</span>
            <Bot className="w-4 h-4 text-[#2D7A4D]" />
          </div>
          <p className="font-display font-bold text-sm mt-1">
            {plantedCrops.filter((c) => c.status === "Growing").length} Active Crop(s) Tracked
          </p>
          <p className="text-xs text-[#4A5D50] dark:text-[#9CB0A3] mt-0.5">
            Open crop calendar reminders & custom tasks
          </p>
        </button>
      </div>
    </div>
  );
};
