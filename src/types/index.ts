export type Role = 'CUSTOMER' | 'STAFF' | 'MANAGER';

export type BookingState =
  | 'REQUESTED'
  | 'CONFIRMED'
  | 'REJECTED'
  | 'CANCELLED'
  | 'CHECKED_IN'
  | 'SEATED'
  | 'COMPLETED'
  | 'NO_SHOW';

export interface User {
  id: string;
  email: string;
  fullName: string;
  full_name?: string;
  phone?: string | null;
  role: Role;
  active: boolean;
  createdAt?: string;
}

export interface AuthTokens {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  user: User;
}

export interface Restaurant {
  id: string;
  name: string;
  timezone: string;
  address?: string;
  phone?: string;
  cancelBeforeMinutes?: number;
  noShowAfterMinutes?: number;
  checkinEarlyMinutes?: number;
}

export interface Area {
  id: string;
  name: string;
  active: boolean;
}

export interface Table {
  id: string;
  areaId: string;
  area?: string;
  name?: string;
  capacity: number;
  active: boolean;
  floor?: number;
  x?: number | null;
  y?: number | null;
  privateRoom?: boolean;
}

export interface PlanTable extends Table { available: boolean }

export interface Slot {
  code: string;
  date: string;
  startsAt: string;
  endsAt: string;
  bookingOpen: boolean;
}

export interface SlotConfig {
  code: string;
  startsAtLocal: string;
  endsAtLocal: string;
  active: boolean;
}

export interface Availability {
  date: string;
  slotCode: string;
  partySize: number;
  available: boolean;
  availableTableCount: number;
  bookingOpen?: boolean;
  tables?: PlanTable[];
  note?: string;
}

export interface Booking {
  depositRequired?: boolean;
  requestedTableIds?: string[];
  tableIds?: string[];
  bookingId: string;
  customerId: string;
  slotId: string;
  partySize: number;
  note?: string;
  contactPhone?: string;
  state: BookingState | null;
  version: number;
  tableId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BookingInput {
  requestedTableIds?: string[];
  slotId: string;
  partySize: number;
  note?: string;
  contactPhone?: string;
}

export interface BookingReceipt {
  bookingId: string;
  processingStatus: 'QUEUED';
  createdAt: string;
}

export interface CancellationReceipt {
  commandId: string;
  bookingId: string;
  status: 'PENDING';
}

export interface CancellationCommand {
  commandId: string;
  bookingId: string;
  customerId: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  reason?: string | null;
  createdAt: string;
  resolvedAt?: string | null;
}

export interface Reservation {
  depositRequired?: boolean;
  requestedTableIds?: string[];
  tableIds?: string[];
  bookingId: string;
  customerId: string;
  email?: string;
  slotId: string;
  partySize: number;
  note?: string;
  contactPhone?: string;
  state: BookingState;
  version: number;
  tableId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export type TransitionAction =
  | 'confirm'
  | 'reject'
  | 'check-in'
  | 'seat'
  | 'complete'
  | 'no-show'
  | 'cancel';

export interface TransitionInput {
  tableIds?: string[];
  expectedVersion: number;
  tableId?: string;
  reason?: string;
}

export interface TransitionResult {
  tableIds?: string[];
  bookingId: string;
  state: BookingState;
  version: number;
  tableId?: string | null;
}

export interface TimelineEntry {
  eventId: string;
  bookingId: string;
  previousState?: BookingState | null;
  state: BookingState;
  aggregateVersion: number;
  actorId?: string;
  reason?: string | null;
  occurredAt: string;
}

export interface Timeline {
  bookingId: string;
  currentState: BookingState;
  version: number;
  gapDetected: boolean;
  missingVersions?: number[];
  events: TimelineEntry[];
}

export interface NotificationItem {
  id: string;
  eventId?: string;
  bookingId: string;
  customerId?: string;
  type: string;
  title: string;
  message: string;
  readAt?: string | null;
  createdAt: string;
  deliveryStatus?: string;
}

export interface NotificationPreferences {
  emailEnabled: boolean;
  inAppEnabled: boolean;
}

export interface StatsSummary {
  date: string;
  total: number;
  requested: number;
  confirmed: number;
  checkedIn: number;
  seated?: number;
  rejected?: number;
  completed: number;
  cancelled: number;
  noShow: number;
}

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PageMeta;
  unreadCount?: number;
}

export interface ApiError {
  code: string;
  message: string;
  correlationId?: string;
  details?: Record<string, any>;
}

