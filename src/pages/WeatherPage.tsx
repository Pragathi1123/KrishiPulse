import React, { useEffect, useState } from "react";
import { CloudRain, Droplets, MapPin, RefreshCw, Thermometer, Wind } from "lucide-react";
import { useApp } from "../context/AppContext";
import { INDIA_LOCATIONS } from "../data/demoData";
import { WeatherForecastData } from "../types/krishi";

function weatherLabel(code: number): string {
  if (code === 0) return "Clear Sky";
  if (code <= 3) return "Partly Cloudy";
  if (code <= 48) return "Morning Fog / Mist";
  if (code <= 67) return "Rain Showers";
  if (code <= 82) return "Moderate to Heavy Rain";
  return "Thunderstorm Activity";
}

export const WeatherPage: React.FC = () => {
  const { user, isOnline, t } = useApp();
  const [selectedDistrict, setSelectedDistrict] = useState(
    user?.district || INDIA_LOCATIONS[0].district
  );
  const [weather, setWeather] = useState<WeatherForecastData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadWeather = async (distName: string) => {
    if (!isOnline) {
      setError(
        "You are currently offline. KrishiPulse never displays fabricated live weather—reconnect to fetch fresh Open-Meteo conditions."
      );
      setWeather(null);
      return;
    }

    const geo = INDIA_LOCATIONS.find((l) => l.district === distName) || INDIA_LOCATIONS[0];
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/weather?lat=${geo.lat}&lon=${geo.lon}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Weather service unavailable");
      setWeather(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not reach weather API.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWeather(selectedDistrict);
  }, [selectedDistrict, isOnline]);

  const upcomingRainSum =
    weather?.daily.precipitation_sum.slice(0, 3).reduce((a, b) => a + b, 0) || 0;
  const maxTempToday = weather?.daily.temperature_2m_max[0] ?? 0;

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#2D7A4D] dark:text-[#86EFAC]">
            {weather
              ? `Source: ${weather.source} · Fetched ${new Date(weather.fetchedAt).toLocaleTimeString()}`
              : "Live Agricultural Weather"}
          </p>
          <h2 className="text-xl sm:text-2xl font-display font-bold text-[#142018] dark:text-[#ECF2ED] mt-0.5">
            {t("navWeather")} & Farming Guidance
          </h2>
          <p className="text-sm text-[#4A5D50] dark:text-[#9CB0A3] mt-1 inline-flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-[#2D7A4D] dark:text-[#86EFAC]" />
            <span>Showing forecast for {selectedDistrict} district</span>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <select
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
          >
            {INDIA_LOCATIONS.map((l) => (
              <option key={l.district} value={l.district}>
                {l.district}, {l.state}
              </option>
            ))}
          </select>
          <button
            onClick={() => loadWeather(selectedDistrict)}
            className="p-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] hover:bg-[#F8F9F5] dark:hover:bg-[#1B2B22] cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Refresh weather"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="p-5 rounded-2xl bg-[#FEF9E7] dark:bg-[#2F240A] border border-[#F3D999] dark:border-[#6B4E12] text-sm text-[#713F12] dark:text-[#FDE68A]"
        >
          {error}
        </div>
      )}

      {weather && (
        <>
          {/* Current Weather Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-5 space-y-1">
              <div className="flex items-center justify-between text-xs text-[#5E7064] dark:text-[#9CB0A3]">
                <span>Temperature</span>
                <Thermometer className="w-4 h-4 text-[#B97E14] dark:text-[#FDE047]" />
              </div>
              <p className="text-2xl font-display font-bold font-mono tabular-nums text-[#142018] dark:text-[#ECF2ED]">
                {weather.current.temperature_2m}°C
              </p>
              <p className="text-xs text-[#4A5D50] dark:text-[#9CB0A3]">
                {weatherLabel(weather.current.weather_code)}
              </p>
            </div>
            <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-5 space-y-1">
              <div className="flex items-center justify-between text-xs text-[#5E7064] dark:text-[#9CB0A3]">
                <span>Humidity</span>
                <Droplets className="w-4 h-4 text-[#2D7A4D] dark:text-[#86EFAC]" />
              </div>
              <p className="text-2xl font-display font-bold font-mono tabular-nums text-[#142018] dark:text-[#ECF2ED]">
                {weather.current.relative_humidity_2m}%
              </p>
              <p className="text-xs text-[#4A5D50] dark:text-[#9CB0A3]">
                {weather.current.relative_humidity_2m > 75
                  ? "Elevated fungal watch"
                  : "Normal moisture"}
              </p>
            </div>
            <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-5 space-y-1">
              <div className="flex items-center justify-between text-xs text-[#5E7064] dark:text-[#9CB0A3]">
                <span>Current Rainfall</span>
                <CloudRain className="w-4 h-4 text-[#1B4D35] dark:text-[#86EFAC]" />
              </div>
              <p className="text-2xl font-display font-bold font-mono tabular-nums text-[#142018] dark:text-[#ECF2ED]">
                {weather.current.precipitation} mm
              </p>
              <p className="text-xs text-[#4A5D50] dark:text-[#9CB0A3] tabular-nums">
                72h est: {upcomingRainSum.toFixed(1)} mm
              </p>
            </div>
            <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-5 space-y-1">
              <div className="flex items-center justify-between text-xs text-[#5E7064] dark:text-[#9CB0A3]">
                <span>Wind Speed</span>
                <Wind className="w-4 h-4 text-[#5E7064] dark:text-[#9CB0A3]" />
              </div>
              <p className="text-2xl font-display font-bold font-mono tabular-nums text-[#142018] dark:text-[#ECF2ED]">
                {weather.current.wind_speed_10m} km/h
              </p>
              <p className="text-xs text-[#4A5D50] dark:text-[#9CB0A3]">
                {weather.current.wind_speed_10m > 18
                  ? "Avoid foliar spraying"
                  : "Calm spraying window"}
              </p>
            </div>
          </div>

          {/* Crop-Related Precautions & Irrigation */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-3">
              <h3 className="text-base font-display font-bold text-[#142018] dark:text-[#ECF2ED]">
                Irrigation & Field Suggestions
              </h3>
              <ul className="text-sm text-[#4A5D50] dark:text-[#9CB0A3] space-y-2 list-disc list-inside">
                <li>
                  {upcomingRainSum > 10
                    ? `Expected ${upcomingRainSum.toFixed(
                        1
                      )} mm rainfall over the next 3 days: pause flood/drip cycles to prevent root waterlogging.`
                    : `Low 72-hour rainfall (${upcomingRainSum.toFixed(
                        1
                      )} mm): schedule morning or late-evening drip irrigation to reduce evaporation.`}
                </li>
                <li>
                  {maxTempToday >= 33
                    ? "High daytime heat expected: apply organic mulch around young vegetable stems to retain root moisture."
                    : "Moderate daytime temperatures support steady flowering and fruit set."}
                </li>
              </ul>
            </div>

            <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-3">
              <h3 className="text-base font-display font-bold text-[#142018] dark:text-[#ECF2ED]">
                Crop Weather Precautions
              </h3>
              <ul className="text-sm text-[#4A5D50] dark:text-[#9CB0A3] space-y-2 list-disc list-inside">
                <li>
                  {weather.current.relative_humidity_2m > 75
                    ? "High relative humidity increases leaf spot / early blight risk; inspect lower leaves and improve field drainage."
                    : "Humidity is within comfortable range; continue routine weekly scouting."}
                </li>
                <li>
                  {weather.current.wind_speed_10m > 15
                    ? "Strong breeze detected: postpone protective foliar sprays until wind drops below 12 km/h to prevent drift."
                    : "Calm wind conditions are favorable for safe morning field operations."}
                </li>
              </ul>
            </div>
          </div>

          {/* 7-Day Forecast Table */}
          <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-4">
            <h3 className="text-base font-display font-bold text-[#142018] dark:text-[#ECF2ED]">
              7-Day Outlook
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#E2E6DC] dark:border-[#24382C] text-left text-xs text-[#5E7064] dark:text-[#9CB0A3]">
                    <th className="py-2 pr-3 font-medium">Date</th>
                    <th className="py-2 px-3 font-medium">Condition</th>
                    <th className="py-2 px-3 font-medium text-right">Min / Max Temp</th>
                    <th className="py-2 px-3 font-medium text-right">Rain Prob.</th>
                    <th className="py-2 pl-3 font-medium text-right">Rainfall</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDF1E7] dark:divide-[#24382C]">
                  {weather.daily.time.map((day, idx) => (
                    <tr key={day}>
                      <td className="py-2.5 pr-3 font-mono text-xs tabular-nums">{day}</td>
                      <td className="py-2.5 px-3 text-xs text-[#4A5D50] dark:text-[#9CB0A3]">
                        {weatherLabel(weather.daily.weather_code[idx])}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-xs tabular-nums">
                        {Math.round(weather.daily.temperature_2m_min[idx])}°C /{" "}
                        {Math.round(weather.daily.temperature_2m_max[idx])}°C
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-xs tabular-nums">
                        {weather.daily.precipitation_probability_max[idx]}%
                      </td>
                      <td className="py-2.5 pl-3 text-right font-mono text-xs tabular-nums">
                        {weather.daily.precipitation_sum[idx]} mm
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
