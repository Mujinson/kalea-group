// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

// An enum value in a response that this build was not generated with reaches screens as this literal.
export const UNKNOWN_ENUM_VALUE = "__unknown__";

interface EnumShape {
  enum?: unknown[];
  props?: Record<string, EnumShape>;
  items?: EnumShape;
  anyOf?: Record<string, EnumShape>;
}

function _knownEnums(value: unknown, shape: EnumShape): unknown {
  if (shape.enum) return shape.enum.includes(value) ? value : UNKNOWN_ENUM_VALUE;
  if (shape.anyOf) {
    const branch = shape.anyOf[value === null ? "null" : Array.isArray(value) ? "array" : typeof value];
    return branch ? _knownEnums(value, branch) : value;
  }
  if (Array.isArray(value)) {
    const items = shape.items;
    return items ? value.map((item) => _knownEnums(item, items)) : value;
  }
  if (value !== null && typeof value === "object" && shape.props) {
    const record = value as Record<string, unknown>;
    for (const [key, prop] of Object.entries(shape.props)) {
      if (Object.prototype.hasOwnProperty.call(record, key)) record[key] = _knownEnums(record[key], prop);
    }
  }
  return value;
}

export interface GetDirectionTodayOutput {
  date: string;
  team: {
    workerId: string;
    name: string;
    lastEvent:
      | ("start_home" | "arrive_site" | "pause_start" | "pause_end" | "leave_site" | "arrive_home" | "__unknown__")
      | null;
    lastEventAt: string | null;
    done: ("start_home" | "arrive_site" | "pause_start" | "pause_end" | "leave_site" | "arrive_home" | "__unknown__")[];
    siteMinutes: number;
    travelMinutes: number;
    pauseMinutes: number;
    siteTitle: string | null;
    outOfSite: boolean;
  }[];
  sites: {
    id: string;
    title: string;
    place: string | null;
    phase: string;
    running: boolean;
    start: string | null;
    end: string | null;
  }[];
}
export function getDirectionToday(): Promise<GetDirectionTodayOutput> {
  return api.get<GetDirectionTodayOutput>(`/api/public/direction-today`).then((data) => _knownEnums(data, {"props":{"team":{"items":{"props":{"lastEvent":{"anyOf":{"string":{"enum":["start_home","arrive_site","pause_start","pause_end","leave_site","arrive_home"]}}},"done":{"items":{"enum":["start_home","arrive_site","pause_start","pause_end","leave_site","arrive_home"]}}}}}}}) as GetDirectionTodayOutput);
}

export interface GetMeOutput {
  role: "direzione" | "operaio" | "commerciale" | "nessuno" | "__unknown__";
  name: string | null;
}
export function getMe(): Promise<GetMeOutput> {
  return api.get<GetMeOutput>(`/api/public/me`).then((data) => _knownEnums(data, {"props":{"role":{"enum":["direzione","operaio","commerciale","nessuno"]}}}) as GetMeOutput);
}

export interface GetNumbersOutput {
  totals: {
    sold: number;
    totalCost: number;
    margin: number;
    marginPct: number;
    invoiced: number;
    collected: number;
    toCollect: number;
    count: number;
  };
  sites: {
    sold: number;
    totalCost: number;
    margin: number;
    marginPct: number;
    invoiced: number;
    collected: number;
    toCollect: number;
    id: string;
    title: string;
    phase: string;
  }[];
}
export function getNumbers(): Promise<GetNumbersOutput> {
  return api.get<GetNumbersOutput>(`/api/public/numbers`);
}

export interface GetWorkerDayOutput {
  date: string;
  entries: {
    id: string;
    type: "start_home" | "arrive_site" | "pause_start" | "pause_end" | "leave_site" | "arrive_home" | "__unknown__";
    at: string;
    atSite: boolean | null;
    hasPosition: boolean;
  }[];
  nextEvent:
    ("start_home" | "arrive_site" | "pause_start" | "pause_end" | "leave_site" | "arrive_home" | "__unknown__") | null;
  pauseEndAllowedAt: string | null;
  minPauseMinutes: number;
  dayClosed: boolean;
  siteMinutes: number;
  travelMinutes: number;
  pauseMinutes: number;
  site: {
    id: string;
    title: string;
    place: string | null;
  } | null;
  month: {
    siteMinutes: number;
    travelMinutes: number;
    days: number;
  };
  farewell: string;
}
export function getWorkerDay(): Promise<GetWorkerDayOutput> {
  return api.get<GetWorkerDayOutput>(`/api/public/worker-day`).then((data) => _knownEnums(data, {"props":{"entries":{"items":{"props":{"type":{"enum":["start_home","arrive_site","pause_start","pause_end","leave_site","arrive_home"]}}}},"nextEvent":{"anyOf":{"string":{"enum":["start_home","arrive_site","pause_start","pause_end","leave_site","arrive_home"]}}}}}) as GetWorkerDayOutput);
}

export interface ListLeadsOutput {
  urgent: {
    id: string;
    name: string;
    phone: string | null;
    email: string | null;
    city: string | null;
    request: string | null;
    interest: string | null;
    timing: string | null;
    status: string;
    createdAt: string;
  }[];
  recent: {
    id: string;
    name: string;
    phone: string | null;
    email: string | null;
    city: string | null;
    request: string | null;
    interest: string | null;
    timing: string | null;
    status: string;
    createdAt: string;
  }[];
}
export function listLeads(): Promise<ListLeadsOutput> {
  return api.get<ListLeadsOutput>(`/api/public/leads`);
}

export interface ListQuotesOutput {
  quotes: {
    id: string;
    number: string;
    client: string;
    project: string | null;
    total: number;
    status: "draft" | "sent" | "accepted" | "converted" | "invoiced" | "rejected" | "expired" | "__unknown__";
    statusLabel: string;
    sentAt: string | null;
    createdAt: string;
    url: string;
  }[];
}
export function listQuotes(): Promise<ListQuotesOutput> {
  return api.get<ListQuotesOutput>(`/api/public/quotes`).then((data) => _knownEnums(data, {"props":{"quotes":{"items":{"props":{"status":{"enum":["draft","sent","accepted","converted","invoiced","rejected","expired"]}}}}}}) as ListQuotesOutput);
}

export interface ListWorkerSitesOutput {
  sites: {
    id: string;
    title: string;
    place: string | null;
    start: string | null;
    end: string | null;
    phase: string;
    when: "oggi" | "in_arrivo" | "concluso" | "__unknown__";
    notes: string | null;
    latitude: number | null;
    longitude: number | null;
  }[];
}
export function listWorkerSites(): Promise<ListWorkerSitesOutput> {
  return api.get<ListWorkerSitesOutput>(`/api/public/worker-sites`).then((data) => _knownEnums(data, {"props":{"sites":{"items":{"props":{"when":{"enum":["oggi","in_arrivo","concluso"]}}}}}}) as ListWorkerSitesOutput);
}

export interface RecordTimeEntryInput {
  eventType: "start_home" | "arrive_site" | "pause_start" | "pause_end" | "leave_site" | "arrive_home";
  latitude?: number;
  longitude?: number;
  accuracyM?: number;
}
export interface RecordTimeEntryOutput {
  date: string;
  entries: {
    id: string;
    type: "start_home" | "arrive_site" | "pause_start" | "pause_end" | "leave_site" | "arrive_home" | "__unknown__";
    at: string;
    atSite: boolean | null;
    hasPosition: boolean;
  }[];
  nextEvent:
    ("start_home" | "arrive_site" | "pause_start" | "pause_end" | "leave_site" | "arrive_home" | "__unknown__") | null;
  pauseEndAllowedAt: string | null;
  minPauseMinutes: number;
  dayClosed: boolean;
  siteMinutes: number;
  travelMinutes: number;
  pauseMinutes: number;
  site: {
    id: string;
    title: string;
    place: string | null;
  } | null;
  month: {
    siteMinutes: number;
    travelMinutes: number;
    days: number;
  };
  farewell: string;
}
export function recordTimeEntry(input: RecordTimeEntryInput): Promise<RecordTimeEntryOutput> {
  return api.post<RecordTimeEntryOutput>(`/api/public/worker-day`, input).then((data) => _knownEnums(data, {"props":{"entries":{"items":{"props":{"type":{"enum":["start_home","arrive_site","pause_start","pause_end","leave_site","arrive_home"]}}}},"nextEvent":{"anyOf":{"string":{"enum":["start_home","arrive_site","pause_start","pause_end","leave_site","arrive_home"]}}}}}) as RecordTimeEntryOutput);
}

export interface SetLeadContactedInput {
  id: string;
  contacted: boolean;
}
export interface SetLeadContactedOutput {
  id: string;
  status: string;
}
export function setLeadContacted(input: SetLeadContactedInput): Promise<SetLeadContactedOutput> {
  const { id, ...rest } = input;
  return api.post<SetLeadContactedOutput>(`/api/public/leads/${encodeURIComponent(String(id))}/contact`, rest);
}
