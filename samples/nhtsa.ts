import type { VinDecode } from "./types";
import type { SafetyComplaint, SafetyRecall, VehicleSafetyData } from "./vehicle-safety";

const VPIC_BASE = "https://vpic.nhtsa.dot.gov/api/vehicles";
const SAFETY_BASE = "https://api.nhtsa.gov";

function text(value: unknown): string | null {
  const normalized = String(value ?? "").trim();
  return normalized && normalized !== "Not Applicable" ? normalized : null;
}

function numeric(value: unknown): number | null {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

export async function decodeVin(vin: string): Promise<VinDecode> {
  const response = await fetch(`${VPIC_BASE}/DecodeVinValuesExtended/${encodeURIComponent(vin)}?format=json`, {
    headers: { accept: "application/json", "user-agent": "AuctionScout/1.0" },
  });
  if (!response.ok) throw new Error(`NHTSA VIN API returned ${response.status}.`);
  const payload = (await response.json()) as { Results?: Array<Record<string, unknown>> };
  const item = payload.Results?.[0];
  if (!item) throw new Error("NHTSA VIN API returned no result.");
  const errorCode = String(item.ErrorCode ?? "");
  const valid = errorCode.split(",").every((code) => code.trim() === "0");
  return {
    vin,
    valid,
    errorCode,
    errorText: String(item.ErrorText ?? ""),
    year: numeric(item.ModelYear),
    make: text(item.Make),
    model: text(item.Model),
    trim: text(item.Trim),
    bodyClass: text(item.BodyClass),
    vehicleType: text(item.VehicleType),
    manufacturer: text(item.Manufacturer),
    engine: text(item.EngineModel) ?? text(item.EngineConfiguration),
    cylinders: numeric(item.EngineCylinders),
    displacementLiters: numeric(item.DisplacementL),
    fuelType: text(item.FuelTypePrimary),
    driveType: text(item.DriveType),
    plantCountry: text(item.PlantCountry),
    nhtsaFields: Object.fromEntries(
      Object.entries(item)
        .filter(([key, value]) => key.length <= 80 && value !== null && value !== undefined
          && String(value).trim() !== "" && String(value).trim() !== "Not Applicable")
        .slice(0, 180)
        .map(([key, value]) => [key, String(value).slice(0, 350)]),
    ),
  };
}

async function nhtsaList(path: string): Promise<Record<string, unknown>[]> {
  const response = await fetch(`${SAFETY_BASE}${path}`, {
    headers: { accept: "application/json", "user-agent": "AuctionScout/1.0" },
    signal: AbortSignal.timeout(25_000),
  });
  if (!response.ok) throw new Error(`NHTSA safety API returned ${response.status}.`);
  const payload = (await response.json()) as { results?: Record<string, unknown>[]; Results?: Record<string, unknown>[] };
  const results = payload.results ?? payload.Results;
  if (!Array.isArray(results) || results.some((item) => !item || typeof item !== "object" || Array.isArray(item))) {
    throw new Error("NHTSA safety API returned an invalid result list.");
  }
  return results;
}

function safetyDate(value: unknown, dayFirst = false): string | null {
  const match = String(value ?? "").match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!match) return null;
  const [, first, second, year] = match;
  const month = Number(dayFirst ? second : first);
  const day = Number(dayFirst ? first : second);
  const date = new Date(Date.UTC(Number(year), month - 1, day));
  return date.getUTCMonth() === month - 1 && date.getUTCDate() === day
    ? `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}` : null;
}

function normalizeRecall(item: Record<string, unknown>): SafetyRecall {
  return {
    campaignNumber: text(item.NHTSACampaignNumber) ?? "",
    component: text(item.Component) ?? "",
    reportedAt: safetyDate(item.ReportReceivedDate, true),
    summary: text(item.Summary) ?? "",
    consequence: text(item.Consequence) ?? "",
    remedy: text(item.Remedy) ?? "",
    manufacturer: text(item.Manufacturer) ?? "",
    parkIt: item.parkIt === true,
    parkOutside: item.parkOutSide === true,
  };
}

function normalizeComplaint(item: Record<string, unknown>): SafetyComplaint {
  return {
    odiNumber: text(item.odiNumber) ?? "",
    components: [...new Set((String(item.components ?? "").match(/FUEL SYSTEM,\s*(?:GASOLINE|DIESEL|OTHER)|SERVICE BRAKES,\s*(?:HYDRAULIC|AIR)|[^,]+/gi) ?? [])
      .map((part) => part.trim().replace(/,\s*/g, ", ")).filter(Boolean))],
    filedAt: safetyDate(item.dateComplaintFiled),
    incidentAt: safetyDate(item.dateOfIncident),
    summary: text(item.summary) ?? "",
    crash: item.crash === true,
    fire: item.fire === true,
    injuries: numeric(item.numberOfInjuries) ?? 0,
    deaths: numeric(item.numberOfDeaths) ?? 0,
  };
}

export async function loadSafetyData(year: number, make: string, model: string): Promise<VehicleSafetyData> {
  const query = `make=${encodeURIComponent(make)}&model=${encodeURIComponent(model)}&modelYear=${year}`;
  const [recallsResult, complaintsResult] = await Promise.allSettled([
    nhtsaList(`/recalls/recallsByVehicle?${query}`),
    nhtsaList(`/complaints/complaintsByVehicle?${query}`),
  ]);
  const recalls = recallsResult.status === "fulfilled" ? recallsResult.value.map(normalizeRecall) : [];
  const complaints = complaintsResult.status === "fulfilled" ? complaintsResult.value.map(normalizeComplaint) : [];
  recalls.sort((a, b) => (b.reportedAt ?? "").localeCompare(a.reportedAt ?? ""));
  complaints.sort((a, b) => (b.filedAt ?? "").localeCompare(a.filedAt ?? ""));
  return {
    vehicle: { year, make, model },
    scope: "model_year",
    recalls,
    complaints,
    availability: {
      recalls: recallsResult.status === "fulfilled"
        ? { status: "available", error: null }
        : { status: "unavailable", error: "Could not load NHTSA recalls. Retry the check." },
      complaints: complaintsResult.status === "fulfilled"
        ? { status: "available", error: null }
        : { status: "unavailable", error: "Could not load NHTSA complaints. Retry the check." },
    },
    summary: {
      recallCount: recallsResult.status === "fulfilled" ? recalls.length : null,
      complaintCount: complaintsResult.status === "fulfilled" ? complaints.length : null,
    },
  };
}
