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

export interface AddLeadActivityInput {
  id: string;
  kind: "note" | "call" | "email" | "whatsapp" | "meeting";
  text: string;
}
export interface AddLeadActivityOutput {
  id: string;
  code: string | null;
  name: string;
  company: boolean;
  phone: string | null;
  email: string | null;
  place: string | null;
  project: string | null;
  status: "nuovo" | "contattato" | "qualificato" | "proposta" | "negoziazione" | "vinto" | "perso" | "__unknown__";
  statusLabel: string;
  source: string | null;
  createdAt: string;
  details: {
    label: string;
    value: string;
  }[];
  siteAddress: string | null;
  message: string | null;
  activities: {
    id: string;
    kind: string;
    title: string | null;
    text: string | null;
    at: string;
  }[];
}
export function addLeadActivity(input: AddLeadActivityInput): Promise<AddLeadActivityOutput> {
  const { id, ...rest } = input;
  return api.post<AddLeadActivityOutput>(`/api/public/my-leads/${encodeURIComponent(String(id))}`, rest).then((data) => _knownEnums(data, {"props":{"status":{"enum":["nuovo","contattato","qualificato","proposta","negoziazione","vinto","perso"]}}}) as AddLeadActivityOutput);
}

export interface AddSitePhotoInput {
  id: string;
  phase: "prima" | "durante" | "dopo";
  imageBase64: string;
}
export interface AddSitePhotoOutput {
  id: string;
  url: string;
  phase: ("prima" | "durante" | "dopo" | "__unknown__") | null;
  createdAt: string;
}
export function addSitePhoto(input: AddSitePhotoInput): Promise<AddSitePhotoOutput> {
  const { id, ...rest } = input;
  return api.post<AddSitePhotoOutput>(`/api/public/worker-sites/${encodeURIComponent(String(id))}/photos`, rest).then((data) => _knownEnums(data, {"props":{"phase":{"anyOf":{"string":{"enum":["prima","durante","dopo"]}}}}}) as AddSitePhotoOutput);
}

export interface CreateMyLeadInput {
  name: string;
  phone: string;
  email?: string;
  city?: string;
  projectType?: string;
  notes?: string;
}
export interface CreateMyLeadOutput {
  id: string;
  code: string | null;
  name: string;
  company: boolean;
  phone: string | null;
  email: string | null;
  place: string | null;
  project: string | null;
  status: "nuovo" | "contattato" | "qualificato" | "proposta" | "negoziazione" | "vinto" | "perso" | "__unknown__";
  statusLabel: string;
  source: string | null;
  createdAt: string;
}
export function createMyLead(input: CreateMyLeadInput): Promise<CreateMyLeadOutput> {
  return api.post<CreateMyLeadOutput>(`/api/public/my-leads`, input).then((data) => _knownEnums(data, {"props":{"status":{"enum":["nuovo","contattato","qualificato","proposta","negoziazione","vinto","perso"]}}}) as CreateMyLeadOutput);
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
  hybrid: boolean;
  phone: string | null;
  quoteUrl: string | null;
}
export function getMe(): Promise<GetMeOutput> {
  return api.get<GetMeOutput>(`/api/public/me`).then((data) => _knownEnums(data, {"props":{"role":{"enum":["direzione","operaio","commerciale","nessuno"]}}}) as GetMeOutput);
}

export interface GetMyLeadInput {
  id: string;
}
export interface GetMyLeadOutput {
  id: string;
  code: string | null;
  name: string;
  company: boolean;
  phone: string | null;
  email: string | null;
  place: string | null;
  project: string | null;
  status: "nuovo" | "contattato" | "qualificato" | "proposta" | "negoziazione" | "vinto" | "perso" | "__unknown__";
  statusLabel: string;
  source: string | null;
  createdAt: string;
  details: {
    label: string;
    value: string;
  }[];
  siteAddress: string | null;
  message: string | null;
  activities: {
    id: string;
    kind: string;
    title: string | null;
    text: string | null;
    at: string;
  }[];
}
export function getMyLead(input: GetMyLeadInput): Promise<GetMyLeadOutput> {
  const { id, ...rest } = input;
  return api.get<GetMyLeadOutput>(`/api/public/my-leads/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest))).then((data) => _knownEnums(data, {"props":{"status":{"enum":["nuovo","contattato","qualificato","proposta","negoziazione","vinto","perso"]}}}) as GetMyLeadOutput);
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

export interface GetWorkerSiteInput {
  id: string;
}
export interface GetWorkerSiteOutput {
  id: string;
  title: string;
  client: string | null;
  phone: string | null;
  email: string | null;
  place: string | null;
  latitude: number | null;
  longitude: number | null;
  priority: string | null;
  statusLabel: string;
  phase: string;
  start: string | null;
  end: string | null;
  daysLeft: number | null;
  workerNotes: string | null;
  info: {
    title: string;
    rows: {
      label: string;
      value: string;
    }[];
  }[];
  accessories: {
    id: string;
    name: string;
    quantity: string | null;
  }[];
  attachments: {
    id: string;
    name: string;
    category: string | null;
    url: string;
  }[];
  equipment: {
    id: string;
    label: string;
    detail: string | null;
  }[];
  checklist: {
    id: string;
    label: string;
    done: boolean;
  }[];
  hours: {
    totalMinutes: number;
    todayMinutes: number;
    estimatedHours: number | null;
    days: {
      date: string;
      minutes: number;
    }[];
  };
}
export function getWorkerSite(input: GetWorkerSiteInput): Promise<GetWorkerSiteOutput> {
  const { id, ...rest } = input;
  return api.get<GetWorkerSiteOutput>(`/api/public/worker-sites/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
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

export interface ListMyCommissionsOutput {
  pending: number;
  paid: number;
  items: {
    id: string;
    customer: string;
    base: number;
    percentage: number;
    amount: number;
    state: "da_liquidare" | "liquidata" | "altro" | "__unknown__";
    stateLabel: string;
    paidAt: string | null;
    createdAt: string;
  }[];
}
export function listMyCommissions(): Promise<ListMyCommissionsOutput> {
  return api.get<ListMyCommissionsOutput>(`/api/public/commissions`).then((data) => _knownEnums(data, {"props":{"items":{"items":{"props":{"state":{"enum":["da_liquidare","liquidata","altro"]}}}}}}) as ListMyCommissionsOutput);
}

export interface ListMyLeadsOutput {
  leads: {
    id: string;
    code: string | null;
    name: string;
    company: boolean;
    phone: string | null;
    email: string | null;
    place: string | null;
    project: string | null;
    status: "nuovo" | "contattato" | "qualificato" | "proposta" | "negoziazione" | "vinto" | "perso" | "__unknown__";
    statusLabel: string;
    source: string | null;
    createdAt: string;
  }[];
}
export function listMyLeads(): Promise<ListMyLeadsOutput> {
  return api.get<ListMyLeadsOutput>(`/api/public/my-leads`).then((data) => _knownEnums(data, {"props":{"leads":{"items":{"props":{"status":{"enum":["nuovo","contattato","qualificato","proposta","negoziazione","vinto","perso"]}}}}}}) as ListMyLeadsOutput);
}

export interface ListNotificationsOutput {
  unread: number;
  items: {
    id: string;
    title: string;
    body: string | null;
    read: boolean;
    createdAt: string;
  }[];
}
export function listNotifications(): Promise<ListNotificationsOutput> {
  return api.get<ListNotificationsOutput>(`/api/public/notifications`);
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

export interface ListSiteChatInput {
  id: string;
}
export interface ListSiteChatOutput {
  messages: {
    id: string;
    mine: boolean;
    author: string | null;
    text: string;
    at: string;
  }[];
}
export function listSiteChat(input: ListSiteChatInput): Promise<ListSiteChatOutput> {
  const { id, ...rest } = input;
  return api.get<ListSiteChatOutput>(`/api/public/worker-sites/${encodeURIComponent(String(id))}/chat` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface ListSitePhotosInput {
  id: string;
}
export interface ListSitePhotosOutput {
  photos: {
    id: string;
    url: string;
    phase: ("prima" | "durante" | "dopo" | "__unknown__") | null;
    createdAt: string;
  }[];
}
export function listSitePhotos(input: ListSitePhotosInput): Promise<ListSitePhotosOutput> {
  const { id, ...rest } = input;
  return api.get<ListSitePhotosOutput>(`/api/public/worker-sites/${encodeURIComponent(String(id))}/photos` + "?input=" + encodeURIComponent(JSON.stringify(rest))).then((data) => _knownEnums(data, {"props":{"photos":{"items":{"props":{"phase":{"anyOf":{"string":{"enum":["prima","durante","dopo"]}}}}}}}}) as ListSitePhotosOutput);
}

export interface ListTimeOffOutput {
  requests: {
    id: string;
    kind: string;
    kindLabel: string;
    start: string;
    end: string;
    status: "pending" | "approved" | "rejected" | "__unknown__";
    decisionNote: string | null;
    createdAt: string;
  }[];
}
export function listTimeOff(): Promise<ListTimeOffOutput> {
  return api.get<ListTimeOffOutput>(`/api/public/time-off`).then((data) => _knownEnums(data, {"props":{"requests":{"items":{"props":{"status":{"enum":["pending","approved","rejected"]}}}}}}) as ListTimeOffOutput);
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
    client: string | null;
    clientPhone: string | null;
    product: string | null;
  }[];
}
export function listWorkerSites(): Promise<ListWorkerSitesOutput> {
  return api.get<ListWorkerSitesOutput>(`/api/public/worker-sites`).then((data) => _knownEnums(data, {"props":{"sites":{"items":{"props":{"when":{"enum":["oggi","in_arrivo","concluso"]}}}}}}) as ListWorkerSitesOutput);
}

export interface MarkNotificationsReadOutput {
  ok: boolean;
}
export function markNotificationsRead(): Promise<MarkNotificationsReadOutput> {
  return api.post<MarkNotificationsReadOutput>(`/api/public/notifications`);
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

export interface ReportSiteIssueInput {
  id: string;
  issueType: "materiale_mancante" | "problema_tecnico" | "ritardo" | "cliente_assente" | "altro";
  description?: string;
  imageBase64: string;
}
export interface ReportSiteIssueOutput {
  id: string;
}
export function reportSiteIssue(input: ReportSiteIssueInput): Promise<ReportSiteIssueOutput> {
  const { id, ...rest } = input;
  return api.post<ReportSiteIssueOutput>(`/api/public/worker-sites/${encodeURIComponent(String(id))}/issues`, rest);
}

export interface RequestTimeOffInput {
  kind: "ferie" | "malattia" | "permesso" | "indisponibile";
  start: string;
  end: string;
  note?: string;
}
export interface RequestTimeOffOutput {
  id: string;
  kind: string;
  kindLabel: string;
  start: string;
  end: string;
  status: "pending" | "approved" | "rejected" | "__unknown__";
  decisionNote: string | null;
  createdAt: string;
}
export function requestTimeOff(input: RequestTimeOffInput): Promise<RequestTimeOffOutput> {
  return api.post<RequestTimeOffOutput>(`/api/public/time-off`, input).then((data) => _knownEnums(data, {"props":{"status":{"enum":["pending","approved","rejected"]}}}) as RequestTimeOffOutput);
}

export interface SendSiteMessageInput {
  id: string;
  text: string;
}
export interface SendSiteMessageOutput {
  id: string;
  mine: boolean;
  author: string | null;
  text: string;
  at: string;
}
export function sendSiteMessage(input: SendSiteMessageInput): Promise<SendSiteMessageOutput> {
  const { id, ...rest } = input;
  return api.post<SendSiteMessageOutput>(`/api/public/worker-sites/${encodeURIComponent(String(id))}/chat`, rest);
}

export interface SetChecklistItemInput {
  id: string;
  itemId: string;
  done: boolean;
}
export interface SetChecklistItemOutput {
  id: string;
  done: boolean;
}
export function setChecklistItem(input: SetChecklistItemInput): Promise<SetChecklistItemOutput> {
  const { id, ...rest } = input;
  return api.post<SetChecklistItemOutput>(`/api/public/worker-sites/${encodeURIComponent(String(id))}/checklist`, rest);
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

export interface SetMyLeadStatusInput {
  id: string;
  status: "nuovo" | "contattato" | "qualificato" | "proposta" | "negoziazione" | "vinto" | "perso";
}
export interface SetMyLeadStatusOutput {
  id: string;
  code: string | null;
  name: string;
  company: boolean;
  phone: string | null;
  email: string | null;
  place: string | null;
  project: string | null;
  status: "nuovo" | "contattato" | "qualificato" | "proposta" | "negoziazione" | "vinto" | "perso" | "__unknown__";
  statusLabel: string;
  source: string | null;
  createdAt: string;
  details: {
    label: string;
    value: string;
  }[];
  siteAddress: string | null;
  message: string | null;
  activities: {
    id: string;
    kind: string;
    title: string | null;
    text: string | null;
    at: string;
  }[];
}
export function setMyLeadStatus(input: SetMyLeadStatusInput): Promise<SetMyLeadStatusOutput> {
  const { id, ...rest } = input;
  return api.patch<SetMyLeadStatusOutput>(`/api/public/my-leads/${encodeURIComponent(String(id))}`, rest).then((data) => _knownEnums(data, {"props":{"status":{"enum":["nuovo","contattato","qualificato","proposta","negoziazione","vinto","perso"]}}}) as SetMyLeadStatusOutput);
}
