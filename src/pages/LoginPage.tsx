import React, { useState } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Mail,
  Moon,
  Phone,
  ShieldCheck,
  Sprout,
  Sun,
  UserCheck,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { ASSETS } from "../data/demoData";
import { LanguageSelector } from "../components/LanguageSelector";

export const LoginPage: React.FC = () => {
  const {
    loginDemoFarmer,
    loginDemoAdmin,
    loginWithAccount,
    loginWithGoogleFirebase,
    startRegistrationAccount,
    registeredFarmers,
    theme,
    toggleTheme,
    t,
  } = useApp();

  const [authBusy, setAuthBusy] = useState(false);

  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [loginMethod, setLoginMethod] = useState<"phone" | "email">("phone");

  // Login fields
  const [loginIdentifier, setLoginIdentifier] = useState("9845012345");
  const [loginPassword, setLoginPassword] = useState("krishi123");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Register fields
  const [regMobile, setRegMobile] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [showRegPassword, setShowRegPassword] = useState(false);

  // Forgot password fields
  const [forgotContact, setForgotContact] = useState("");
  const [forgotSent, setForgotSent] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const val = loginIdentifier.trim();
    if (!val) {
      setError(
        loginMethod === "phone"
          ? "Please enter your 10-digit mobile number."
          : "Please enter your registered email address."
      );
      return;
    }
    if (!loginPassword.trim()) {
      setError("Please enter your password.");
      return;
    }

    setAuthBusy(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: val, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Incorrect mobile/email or password.");
        return;
      }

      const found = registeredFarmers.find(
        (f) => f.id === data.accountId || f.mobile === data.mobile || (data.email && (f.email || "").toLowerCase() === data.email.toLowerCase())
      );

      if (found) {
        loginWithAccount({ ...found, authProvider: "local-server" }, data.token);
      } else {
        startRegistrationAccount({
          id: data.accountId,
          mobile: data.mobile || val,
          email: data.email || "",
          token: data.token,
        });
      }
    } catch {
      setError("Could not reach the login service. Please check your connection or use the Demo Farmer Account.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!/^[6-9]\d{9}$/.test(regMobile.trim())) {
      setError("Please enter a valid 10-digit Indian mobile number starting with 6–9.");
      return;
    }
    if (regEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(regEmail.trim())) {
      setError("Please enter a valid email address or leave it blank.");
      return;
    }
    if (regPassword.length < 6) {
      setError("Please create a password with at least 6 characters.");
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setError("Password and Confirm Password do not match.");
      return;
    }

    setAuthBusy(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mobile: regMobile.trim(),
          email: regEmail.trim(),
          password: regPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to create account.");
        return;
      }
      startRegistrationAccount({
        id: data.accountId,
        mobile: data.mobile,
        email: data.email,
        token: data.token,
      });
    } catch {
      setError("Unable to reach the registration service right now.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setAuthBusy(true);
    try {
      await loginWithGoogleFirebase();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "";
      if (!msg.includes("popup-closed-by-user")) {
        setError("Google Sign-In could not be completed in this browser window. Try mobile/email login or Demo Farmer Account.");
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!forgotContact.trim()) {
      setError("Please enter your registered mobile number or email.");
      return;
    }
    setForgotSent(true);
  };

  return (
    <div className="min-h-screen bg-[#F8F9F5] dark:bg-[#0D1611] text-[#142018] dark:text-[#ECF2ED] flex flex-col lg:flex-row">
      {/* Left Agricultural Visual Panel */}
      <div className="relative lg:w-1/2 min-h-[260px] lg:min-h-screen bg-[#143D29] overflow-hidden flex flex-col justify-between p-6 sm:p-10 text-white">
        <img
          src={ASSETS.heroFarming}
          alt="Green Indian agricultural fields at golden sunrise"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0C2619]/95 via-[#143D29]/65 to-[#0C2619]/75" />

        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#D99B26] text-[#142018] flex items-center justify-center shadow-sm">
              <Sprout className="w-5 h-5" />
            </div>
            <span className="text-2xl font-display font-bold tracking-tight">KrishiPulse</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <LanguageSelector compact />
          </div>
        </div>

        <div className="relative z-10 max-w-lg space-y-4 my-6 lg:my-0">
          <p className="text-xs font-medium text-[#FDE68A]">
            ಕನ್ನಡ · తెలుగు · हिन्दी · English
          </p>
          <h1 className="text-3xl sm:text-4xl font-display font-bold leading-tight text-balance">
            {t("tagline")}
          </h1>
          <p className="text-sm sm:text-base text-white/85 leading-relaxed">
            Ask voice or photo farming questions in your own language, check regional sowing before
            planting, inspect 10-month price trends, and compare nearby mandi prices.
          </p>
          <div className="pt-2 flex flex-wrap gap-3 text-xs text-white/80">
            <span>AI Sahayak First</span>
            <span>·</span>
            <span>Voice & Camera Ready</span>
            <span>·</span>
            <span>Offline-Friendly</span>
          </div>
        </div>

        <div className="relative z-10 hidden lg:block text-xs text-white/70">
          KrishiPulse — Empowering Farmers From Planning to Harvest
        </div>
      </div>

      {/* Right Auth Card Column */}
      <div className="flex-1 flex items-center justify-center p-5 sm:p-10">
        <div className="w-full max-w-md space-y-6">
          <div className="space-y-1">
            <h2 className="text-2xl font-display font-bold text-[#142018] dark:text-[#ECF2ED]">
              {mode === "login"
                ? t("loginWelcome")
                : mode === "register"
                ? t("createAccount")
                : t("forgotPassword")}
            </h2>
            <p className="text-sm text-[#4A5D50] dark:text-[#9CB0A3]">{t("loginSubtitle")}</p>
          </div>

          {/* Instant Demo Access + Google Cloud Sync */}
          <div className="space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={loginDemoFarmer}
                className="py-3 px-4 rounded-xl bg-[#1B4D35] hover:bg-[#143D29] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer min-h-[46px]"
              >
                <UserCheck className="w-4 h-4 shrink-0" />
                <span className="truncate">{t("demoFarmerLogin")}</span>
              </button>
              <button
                type="button"
                onClick={loginDemoAdmin}
                className="py-3 px-4 rounded-xl border border-[#C9D2C5] dark:border-[#2C4235] bg-white dark:bg-[#142019] hover:bg-[#F1F4EC] dark:hover:bg-[#1B2B22] text-[#142018] dark:text-[#ECF2ED] text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer min-h-[46px]"
              >
                <ShieldCheck className="w-4 h-4 shrink-0 text-[#2D7A4D]" />
                <span className="truncate">{t("adminDemoLogin")}</span>
              </button>
            </div>
            <button
              type="button"
              disabled={authBusy}
              onClick={handleGoogleSignIn}
              className="w-full py-2.5 px-4 rounded-xl border border-[#C9D2C5] dark:border-[#2C4235] bg-white dark:bg-[#142019] hover:bg-[#F1F4EC] dark:hover:bg-[#1B2B22] text-[#142018] dark:text-[#ECF2ED] text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer min-h-[44px] disabled:opacity-60"
            >
              <span>Continue with Google (Cloud Sync)</span>
            </button>
          </div>

          <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-5">
            {mode !== "forgot" && (
              <div className="flex p-1 rounded-xl bg-[#F1F4EC] dark:bg-[#0D1611]">
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setError(null);
                  }}
                  className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                    mode === "login"
                      ? "bg-white dark:bg-[#1C2D23] text-[#142018] dark:text-white shadow-xs"
                      : "text-[#4A5D50] dark:text-[#9CB0A3]"
                  }`}
                >
                  {t("signIn")}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("register");
                    setError(null);
                  }}
                  className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                    mode === "register"
                      ? "bg-white dark:bg-[#1C2D23] text-[#142018] dark:text-white shadow-xs"
                      : "text-[#4A5D50] dark:text-[#9CB0A3]"
                  }`}
                >
                  {t("createAccount")}
                </button>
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

            {mode === "login" && (
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setLoginMethod("phone");
                      setLoginIdentifier("9845012345");
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-medium cursor-pointer ${
                      loginMethod === "phone"
                        ? "border-[#1B4D35] bg-[#EDF1E7] dark:bg-[#1F3A2B] text-[#143D29] dark:text-[#86EFAC]"
                        : "border-[#D4DBD0] dark:border-[#2C4235] text-[#4A5D50] dark:text-[#9CB0A3]"
                    }`}
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Phone Number</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginMethod("email");
                      setLoginIdentifier("basavaraj.kolar@example.in");
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-medium cursor-pointer ${
                      loginMethod === "email"
                        ? "border-[#1B4D35] bg-[#EDF1E7] dark:bg-[#1F3A2B] text-[#143D29] dark:text-[#86EFAC]"
                        : "border-[#D4DBD0] dark:border-[#2C4235] text-[#4A5D50] dark:text-[#9CB0A3]"
                    }`}
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Email Address</span>
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                    {loginMethod === "phone" ? "Mobile Number" : "Email Address"}
                  </label>
                  <input
                    type={loginMethod === "phone" ? "tel" : "email"}
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    placeholder={
                      loginMethod === "phone" ? "10-digit mobile number" : "farmer@example.in"
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[46px]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                    {t("passwordLabel")}
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full px-3.5 py-2.5 pr-11 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[46px]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#5E7064] hover:text-[#142018] dark:hover:text-white cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <label className="inline-flex items-center gap-2 cursor-pointer text-[#4A5D50] dark:text-[#9CB0A3]">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-[#D4DBD0] accent-[#1B4D35]"
                    />
                    <span>{t("rememberMe")}</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setMode("forgot");
                      setForgotSent(false);
                      setError(null);
                    }}
                    className="font-semibold text-[#1B4D35] dark:text-[#86EFAC] hover:underline cursor-pointer"
                  >
                    {t("forgotPassword")}
                  </button>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 px-5 rounded-xl bg-[#1B4D35] hover:bg-[#143D29] text-white font-semibold text-base transition-colors cursor-pointer min-h-[48px]"
                >
                  {t("signIn")}
                </button>
              </form>
            )}

            {mode === "register" && (
              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                    Mobile Number * (OTP-ready)
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={regMobile}
                    onChange={(e) => setRegMobile(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[46px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                    Email Address (Optional)
                  </label>
                  <input
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="farmer@example.in"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[46px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                    {t("passwordLabel")} *
                  </label>
                  <div className="relative">
                    <input
                      type={showRegPassword ? "text" : "password"}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="w-full px-3.5 py-2.5 pr-11 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[46px]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPassword(!showRegPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#5E7064] cursor-pointer"
                    >
                      {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                    {t("confirmPasswordLabel")} *
                  </label>
                  <input
                    type={showRegPassword ? "text" : "password"}
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[46px]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 px-5 rounded-xl bg-[#1B4D35] hover:bg-[#143D29] text-white font-semibold text-base transition-colors cursor-pointer min-h-[48px]"
                >
                  Continue to Farm Profile Setup
                </button>
              </form>
            )}

            {mode === "forgot" && (
              <form onSubmit={handleForgotSubmit} className="space-y-4">
                <p className="text-xs text-[#4A5D50] dark:text-[#9CB0A3]">
                  Enter your registered mobile number or email. When connected to SMS/OTP gateway,
                  a verification code will be sent to reset your password safely.
                </p>
                <input
                  type="text"
                  value={forgotContact}
                  onChange={(e) => setForgotContact(e.target.value)}
                  placeholder="Mobile number or email"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[46px]"
                />
                {forgotSent && (
                  <div className="p-3 rounded-xl bg-[#F0FDF4] dark:bg-[#143322] border border-[#BBF7D0] dark:border-[#22543D] text-xs text-[#166534] dark:text-[#86EFAC] flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>
                      Demo notice: Password reset instructions prepared for {forgotContact}. You can
                      also sign in with the Demo Farmer Account.
                    </span>
                  </div>
                )}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setMode("login")}
                    className="px-4 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] text-sm font-medium cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 px-4 rounded-xl bg-[#1B4D35] text-white text-sm font-semibold cursor-pointer"
                  >
                    Send Reset Code
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
