import { DailyAdvisoryItem } from "../types/krishi";

/**
 * Curated Karnataka farming advisories & verified official scheme pointers.
 * Clearly dated and attributed. No fabricated live news, subsidies, or guaranteed rates.
 */
export const DAILY_FARMING_UPDATES: DailyAdvisoryItem[] = [
  {
    id: "upd-pm-kisan",
    category: "Scheme Pointer",
    title: "PM-KISAN Direct Income Support Portal",
    summary:
      "Check official beneficiary status, complete e-KYC, or verify Aadhaar-seeded bank details directly on the Government of India portal. Never share OTPs with callers.",
    region: "All Karnataka Districts",
    publishedDate: "Verified Reference",
    sourceName: "pmkisan.gov.in",
    sourceUrl: "https://pmkisan.gov.in",
  },
  {
    id: "upd-raitamitra",
    category: "Scheme Pointer",
    title: "Karnataka Raita Mitra (Department of Agriculture)",
    summary:
      "Access official Karnataka state sowing reports, soil health schemes, subsidy announcements, and Raitha Samparka Kendra (RSK) contact directories.",
    region: "All 31 Karnataka Districts",
    publishedDate: "Verified Reference",
    sourceName: "raitamitra.karnataka.gov.in",
    sourceUrl: "https://raitamitra.karnataka.gov.in",
  },
  {
    id: "upd-enam",
    category: "Market",
    title: "e-NAM & Krishi Marata Vahini APMC Prices",
    summary:
      "Before dispatching large lots of tomato, onion, chilli, or grains, cross-check live daily auction arrivals and modal prices on Karnataka Krishi Marata Vahini.",
    region: "Statewide APMCs",
    publishedDate: "Verified Reference",
    sourceName: "krishimaratavahini.karnataka.gov.in",
    sourceUrl: "https://krishimaratavahini.karnataka.gov.in",
  },
  {
    id: "upd-pmfby",
    category: "Scheme Pointer",
    title: "PMFBY / Karnataka Crop Insurance (Samrakshane)",
    summary:
      "Review enrollment windows and notified crop-wise insurance terms each Kharif and Rabi season on Samrakshane before the cut-off date.",
    region: "All Karnataka Districts",
    publishedDate: "Verified Reference",
    sourceName: "samrakshane.karnataka.gov.in",
    sourceUrl: "https://samrakshane.karnataka.gov.in",
  },
  {
    id: "upd-ipm-tomato",
    category: "Agronomy",
    title: "Integrated Pest Management Reminder for Vegetable Plots",
    summary:
      "Inspect the underside of lower leaves twice a week during morning hours. Yellow sticky traps and clean field borders reduce whitefly and leaf-miner pressure early.",
    region: "Kolar, Chikkaballapur, Bengaluru Rural, Mandya",
    publishedDate: "Seasonal Best Practice",
    sourceName: "ICAR-IIHR / UAS Bengaluru IPM Guide",
    isSampleSnapshot: true,
  },
  {
    id: "upd-weather-spray",
    category: "Weather",
    title: "Check Wind & Rain Probability Before Any Foliar Spray",
    summary:
      "Avoid spraying when wind speed exceeds 15 km/h or rain probability is above 40% in the next 6 hours to protect crop effectiveness and avoid runoff.",
    region: "All Karnataka Districts",
    publishedDate: "Ongoing Advisory",
    sourceName: "KrishiPulse Field Weather Check (Open-Meteo)",
    isSampleSnapshot: true,
  },
];
