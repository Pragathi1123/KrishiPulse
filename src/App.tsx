/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { AppProvider, useApp } from "./context/AppContext";
import { AppShell } from "./components/AppShell";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { LoginPage } from "./pages/LoginPage";
import { ProfileSetupPage } from "./pages/ProfileSetupPage";
import { DashboardChatbotPage } from "./pages/DashboardChatbotPage";
import { CropPlanningPage } from "./pages/CropPlanningPage";
import { PlantedCropsPage } from "./pages/PlantedCropsPage";
import { PredictionsPage } from "./pages/PredictionsPage";
import { CurrentPricesPage } from "./pages/CurrentPricesPage";
import { NearbyMandisPage } from "./pages/NearbyMandisPage";
import { ExploreMandisPage } from "./pages/ExploreMandisPage";
import { MyFarmPage } from "./pages/MyFarmPage";
import { CropCalendarPage } from "./pages/CropCalendarPage";
import { DailyUpdatesPage } from "./pages/DailyUpdatesPage";
import { DiseaseDetectionPage } from "./pages/DiseaseDetectionPage";
import { WeatherPage } from "./pages/WeatherPage";
import { SettingsPage } from "./pages/SettingsPage";
import { SupportPage } from "./pages/SupportPage";
import { AdminPage } from "./pages/AdminPage";

const AppRouter: React.FC = () => {
  const { view, user } = useApp();

  if (view === "login" || !user) {
    return <LoginPage />;
  }

  if (view === "profileSetup" || !user.profileCompleted) {
    return <ProfileSetupPage />;
  }

  const renderWorkspaceView = () => {
    switch (view) {
      case "dashboard":
        return <DashboardChatbotPage />;
      case "plan":
        return <CropPlanningPage />;
      case "planted":
        return <PlantedCropsPage />;
      case "predictions":
        return <PredictionsPage />;
      case "currentPrices":
        return <CurrentPricesPage />;
      case "nearbyMandis":
        return <NearbyMandisPage />;
      case "exploreMandis":
        return <ExploreMandisPage />;
      case "farm":
        return <MyFarmPage />;
      case "calendar":
        return <CropCalendarPage />;
      case "updates":
        return <DailyUpdatesPage />;
      case "disease":
        return <DiseaseDetectionPage />;
      case "weather":
        return <WeatherPage />;
      case "settings":
        return <SettingsPage />;
      case "support":
        return <SupportPage />;
      case "admin":
        return <AdminPage />;
      default:
        return <DashboardChatbotPage />;
    }
  };

  return <AppShell>{renderWorkspaceView()}</AppShell>;
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppRouter />
      </AppProvider>
    </ErrorBoundary>
  );
}
