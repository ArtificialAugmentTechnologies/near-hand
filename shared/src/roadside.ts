import { z } from 'zod';
import { distanceMetres, type LatLng } from './geo';
import { DEFAULT_COMMISSION_RATE } from './money';
import { vehicleModel, vehicleNumber } from './profiles';
import { SERVICE_PROGRESS, type PaymentStatus, type ServiceRequestStatus } from './status';

/** Placeholder charge for a mechanic coming to the rider: to be decided before launch. */
export const VISIT_FEE = 30;
/** How long a shop has to accept a call-out before it goes to someone else. */
export const RESPOND_SECONDS = 60;

export const PAYMENT_METHODS = ['upi', 'cash'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export interface ShopService {
  serviceTypeId: string;
  price: number;
}

/** A puncture or bike shop that riders can find, and that can come out to them. */
export interface ServiceShop {
  id: string;
  name: string;
  /** Also the mechanic who comes out, for now: one-person shops are the norm. */
  ownerName: string;
  localityId: string;
  location: LatLng;
  address: string;
  rating: number;
  ratingCount: number;
  verified: boolean;
  jobsDone: number;
  services: ShopService[];
  /** Minutes after midnight. 0 and 1440 together mean open all day. */
  opensAt: number;
  closesAt: number;
  /** 0 means riders come to the shop. */
  serviceRadiusKm: number;
}

/** A shop as one rider sees it. */
export interface ShopCard extends ServiceShop {
  distanceM: number;
  open: boolean;
  /** Open, and the rider is inside its service area. */
  comesToYou: boolean;
}

export interface Vehicle {
  id: string;
  number: string;
  model: string;
}

export const vehicleSchema = z.object({
  number: vehicleNumber(true),
  model: vehicleModel,
});
export type VehicleInput = z.input<typeof vehicleSchema>;

export const serviceRequestSchema = z.object({
  serviceTypeId: z.string('errors.choose').min(1, 'errors.choose'),
  vehicleId: z.string('errors.chooseVehicle').min(1, 'errors.chooseVehicle'),
  localityId: z.string('errors.choose').min(1, 'errors.choose'),
  landmark: z.string('errors.landmark').trim().min(3, 'errors.landmark').max(120, 'errors.tooLong'),
});
export type ServiceRequestDraft = z.output<typeof serviceRequestSchema>;
export type ServiceRequestInput = z.input<typeof serviceRequestSchema>;

/** The mechanic's trip. Straight-line for now; real routes come with maps and live GPS. */
export interface Route {
  from: LatLng;
  to: LatLng;
  departedAt: string;
  arrivesAt: string;
  /** A real-world estimate, shown to the rider. */
  minutes: number;
}

export interface Payment {
  amount: number;
  status: PaymentStatus;
  method: PaymentMethod | null;
}

/** A call-out as the rider sees it. */
export interface ServiceRequest {
  id: string;
  serviceTypeId: string;
  vehicle: Vehicle;
  localityId: string;
  landmark: string;
  location: LatLng;
  status: ServiceRequestStatus;
  /** Every status reached, oldest first. Times are ISO strings. */
  history: { status: ServiceRequestStatus; at: string }[];
  /** Hidden until a shop accepts. */
  shop: ShopCard | null;
  price: number;
  visitFee: number;
  route: Route | null;
  /** Set when the job is done. */
  payment: Payment | null;
  /** Stars the rider gave the mechanic. */
  stars: number | null;
  createdAt: string;
}

export interface CustomerApi {
  /** Every shop, nearest first, from the middle of `localityId`. */
  shops(userId: string, localityId: string): Promise<ShopCard[]>;
  request(userId: string, draft: ServiceRequestDraft): Promise<ServiceRequest>;
  /** Newest first. */
  requests(userId: string): Promise<ServiceRequest[]>;
  cancel(userId: string, requestId: string): Promise<void>;
  pay(userId: string, requestId: string, method: PaymentMethod): Promise<void>;
  rate(userId: string, requestId: string, stars: number): Promise<void>;
  vehicles(userId: string): Promise<Vehicle[]>;
  addVehicle(userId: string, vehicle: VehicleInput): Promise<Vehicle>;
  removeVehicle(userId: string, vehicleId: string): Promise<void>;
}

/** A call-out as the shop sees it. No phone number: calls go through the platform later. */
export interface PartnerJob {
  id: string;
  serviceTypeId: string;
  customerName: string;
  vehicle: Pick<Vehicle, 'number' | 'model'>;
  localityId: string;
  landmark: string;
  distanceM: number;
  price: number;
  visitFee: number;
  status: ServiceRequestStatus;
  history: { status: ServiceRequestStatus; at: string }[];
  /** Only while waiting for an answer. */
  respondBy: string | null;
  payment: (Payment & Earning) | null;
  /** Stars the rider gave. */
  stars: number | null;
  createdAt: string;
}

export interface PartnerSummary {
  online: boolean;
  /** False when the shop's service area is 0 km: riders find it in Nearby shops instead. */
  takesCallOuts: boolean;
  earnedToday: number;
  earnedLast30Days: number;
  jobsToday: number;
  rating: number;
  ratingCount: number;
}

export interface PartnerApi {
  summary(userId: string): Promise<PartnerSummary>;
  setOnline(userId: string, online: boolean): Promise<void>;
  /** Waiting, in progress and done, newest first. Declined and missed ones are left out. */
  jobs(userId: string): Promise<PartnerJob[]>;
  respond(userId: string, jobId: string, accept: boolean): Promise<PartnerJob>;
  /** Moves an accepted job one step on, from setting off to done. */
  advance(userId: string, jobId: string): Promise<PartnerJob>;
  settle(userId: string, jobId: string, method: PaymentMethod): Promise<PartnerJob>;
}

export const minutesOfDay = (date: Date) => date.getHours() * 60 + date.getMinutes();

export const isOpenAt = (shop: Pick<ServiceShop, 'opensAt' | 'closesAt'>, date: Date) => {
  const now = minutesOfDay(date);
  return now >= shop.opensAt && now < shop.closesAt;
};

export const isAllDay = (shop: Pick<ServiceShop, 'opensAt' | 'closesAt'>) =>
  shop.opensAt === 0 && shop.closesAt >= 1440;

export const priceFor = (shop: Pick<ServiceShop, 'services'>, serviceTypeId: string) =>
  shop.services.find((service) => service.serviceTypeId === serviceTypeId)?.price ?? null;

export function shopCard(shop: ServiceShop, from: LatLng, now: Date): ShopCard {
  const distanceM = Math.round(distanceMetres(from, shop.location));
  const open = isOpenAt(shop, now);
  return {
    ...shop,
    distanceM,
    open,
    // A 0 km area means counter only, even for a rider at the door.
    comesToYou: open && shop.serviceRadiusKm > 0 && distanceM <= shop.serviceRadiusKm * 1000,
  };
}

/** Who gets a call-out: the nearest open shop that offers the service and covers the distance. */
export function pickShop(shops: readonly ShopCard[], serviceTypeId: string): ShopCard | undefined {
  return shops
    .filter((shop) => shop.comesToYou && priceFor(shop, serviceTypeId) !== null)
    .sort((a, b) => a.distanceM - b.distanceM)[0];
}

/** By bike in town traffic: about 15 km/h, plus a few minutes to set off. */
export const travelMinutes = (metres: number) => Math.max(5, Math.round(metres / 250) + 3);

/** How far along the trip is, from 0 to 1. */
export function routeProgress(route: Pick<Route, 'departedAt' | 'arrivesAt'>, now: number) {
  const start = Date.parse(route.departedAt);
  const end = Date.parse(route.arrivesAt);
  if (end <= start) return 1;
  return Math.min(1, Math.max(0, (now - start) / (end - start)));
}

export function positionOnRoute(route: Route, now: number): LatLng {
  const done = routeProgress(route, now);
  return {
    lat: route.from.lat + (route.to.lat - route.from.lat) * done,
    lng: route.from.lng + (route.to.lng - route.from.lng) * done,
  };
}

export interface Earning {
  /** What the rider paid. */
  amount: number;
  fee: number;
  /** What the shop keeps. */
  kept: number;
}

/**
 * Riders pay the price they were shown; the platform fee comes out of the shop's side.
 * A placeholder split, to be decided before launch.
 */
export function earningFor(amount: number, rate = DEFAULT_COMMISSION_RATE): Earning {
  const fee = Math.round(amount * rate);
  return { amount, fee, kept: amount - fee };
}

/** Where a call-out goes after `status`, or `null` if it has nowhere to go. */
export function nextStatus(status: ServiceRequestStatus): ServiceRequestStatus | null {
  if (status === 'cancelled' || status === 'requested') return null;
  return SERVICE_PROGRESS[SERVICE_PROGRESS.indexOf(status) + 1] ?? null;
}

/** Riders can cancel free of charge until the mechanic is with them. */
export const canCancel = (status: ServiceRequestStatus) =>
  status === 'requested' || status === 'accepted' || status === 'onTheWay';

export const isActive = (status: ServiceRequestStatus) =>
  status !== 'completed' && status !== 'cancelled';
