import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  canCancel,
  isActive,
  localityById,
  pickShop,
  priceFor,
  SEED_SHOPS,
  serviceRequestSchema,
  shopCard,
  travelMinutes,
  vehicleSchema,
  VISIT_FEE,
  type CustomerApi,
  type LatLng,
  type PaymentMethod,
  type ServiceRequest,
  type ServiceRequestStatus,
  type ShopCard,
  type Vehicle,
} from '@app/shared';
import { ApiError } from '../errors';
import { loadUser, wait } from './auth';

const STAGES = ['accepted', 'onTheWay', 'arrived', 'fixing', 'completed'] as const;
type Stage = (typeof STAGES)[number];

/**
 * How long the demo shop takes to reach each stage after the one before. Much faster than real
 * life, so the whole flow can be tried in under a minute; the tracking screen says so.
 */
export const STAGE_MS: Record<Stage, number> = {
  accepted: 5000,
  onTheWay: 3000,
  arrived: 20_000,
  fixing: 4000,
  completed: 10_000,
};

interface StoredRequest {
  id: string;
  serviceTypeId: string;
  vehicle: Vehicle;
  localityId: string;
  landmark: string;
  location: LatLng;
  shopId: string;
  price: number;
  visitFee: number;
  createdAt: number;
  /** When each stage is reached: the demo shop's plan, made at booking. */
  times: Partial<Record<Stage, number>>;
  cancelledAt: number | null;
  paidWith: PaymentMethod | null;
  stars: number | null;
}

interface CustomerState {
  requests: StoredRequest[];
  vehicles: Vehicle[];
}

const storageKey = (userId: string) => `mock:customer:${userId}`;
const iso = (ms: number) => new Date(ms).toISOString();
const DAY_MS = 86_400_000;

async function profileOf(userId: string) {
  const profile = (await loadUser(userId.replace('user-', ''))).profiles.customer;
  if (!profile) throw new ApiError('not_allowed');
  return profile;
}

const centreOf = (localityId: string) => {
  const locality = localityById(localityId);
  if (!locality) throw new ApiError('not_found');
  return locality.centre;
};

/** Each stage `STAGE_MS` after the last, starting from `from`. */
function plan(from: number): Partial<Record<Stage, number>> {
  let at = from;
  return Object.fromEntries(STAGES.map((stage) => [stage, (at += STAGE_MS[stage])]));
}

/** The rider's own bike, and two past call-outs, so History and Vehicles start with something. */
async function freshState(userId: string): Promise<CustomerState> {
  const profile = await profileOf(userId);
  const vehicle: Vehicle = {
    id: 'v1',
    number: profile.vehicleNumber,
    model: profile.vehicleModel,
  };
  const location = centreOf(profile.localityId);
  const past = (
    id: string,
    shopId: string,
    serviceTypeId: string,
    daysAgo: number,
    extra: Partial<StoredRequest>,
  ): StoredRequest => {
    const shop = SEED_SHOPS.find((item) => item.id === shopId);
    const createdAt = Date.now() - daysAgo * DAY_MS;
    return {
      id,
      serviceTypeId,
      vehicle,
      localityId: profile.localityId,
      landmark: '',
      location,
      shopId,
      price: (shop && priceFor(shop, serviceTypeId)) ?? 0,
      visitFee: VISIT_FEE,
      createdAt,
      times: plan(createdAt),
      cancelledAt: null,
      paidWith: 'upi',
      stars: 5,
      ...extra,
    };
  };
  return {
    vehicles: profile.vehicleNumber ? [vehicle] : [],
    requests: [
      past('r-demo1', 's8', 'tubeless_puncture', 4, {}),
      past('r-demo2', 's1', 'air_fill', 12, { paidWith: 'cash', stars: 4 }),
      past('r-demo3', 's2', 'tube_puncture', 20, {
        times: {},
        cancelledAt: Date.now() - 20 * DAY_MS + 60_000,
        paidWith: null,
        stars: null,
      }),
    ],
  };
}

const save = (userId: string, state: CustomerState) =>
  AsyncStorage.setItem(storageKey(userId), JSON.stringify(state));

async function load(userId: string): Promise<CustomerState> {
  const saved = await AsyncStorage.getItem(storageKey(userId));
  if (saved) return JSON.parse(saved) as CustomerState;
  const state = await freshState(userId);
  await save(userId, state);
  return state;
}

/** Stages reached by `now`, or by the moment it was cancelled. */
function reached(request: StoredRequest, now: number): Stage[] {
  const until = request.cancelledAt ?? now;
  return STAGES.filter((stage) => {
    const at = request.times[stage];
    return at !== undefined && at <= until;
  });
}

function statusOf(request: StoredRequest, now: number): ServiceRequestStatus {
  if (request.cancelledAt !== null) return 'cancelled';
  return reached(request, now).at(-1) ?? 'requested';
}

const cardsFrom = (from: LatLng, now: number): ShopCard[] =>
  SEED_SHOPS.map((shop) => shopCard(shop, from, new Date(now))).sort(
    (a, b) => a.distanceM - b.distanceM,
  );

function view(request: StoredRequest, now: number): ServiceRequest {
  const status = statusOf(request, now);
  const stages = reached(request, now);
  const found = SEED_SHOPS.find(({ id }) => id === request.shopId);
  const shop = found && stages.length > 0 ? shopCard(found, request.location, new Date(now)) : null;
  const { onTheWay: departed, arrived } = request.times;
  return {
    id: request.id,
    serviceTypeId: request.serviceTypeId,
    vehicle: request.vehicle,
    localityId: request.localityId,
    landmark: request.landmark,
    location: request.location,
    status,
    history: [
      { status: 'requested', at: iso(request.createdAt) },
      ...stages.map((stage) => ({ status: stage, at: iso(request.times[stage] ?? now) })),
      ...(request.cancelledAt === null
        ? []
        : [{ status: 'cancelled' as const, at: iso(request.cancelledAt) }]),
    ],
    shop,
    price: request.price,
    visitFee: request.visitFee,
    route:
      shop && departed !== undefined && arrived !== undefined && stages.includes('onTheWay')
        ? {
            from: shop.location,
            to: request.location,
            departedAt: iso(departed),
            arrivesAt: iso(arrived),
            minutes: travelMinutes(shop.distanceM),
          }
        : null,
    payment:
      status === 'completed'
        ? {
            amount: request.price + request.visitFee,
            status: request.paidWith ? 'paid' : 'pending',
            method: request.paidWith,
          }
        : null,
    stars: request.stars,
    createdAt: iso(request.createdAt),
  };
}

/** Loads one request, changes it, and saves. `change` throws to refuse, and nothing is kept. */
async function change(
  userId: string,
  requestId: string,
  apply: (request: StoredRequest, status: ServiceRequestStatus) => void,
): Promise<void> {
  await wait();
  const state = await load(userId);
  const request = state.requests.find(({ id }) => id === requestId);
  if (!request) throw new ApiError('not_found');
  apply(request, statusOf(request, Date.now()));
  await save(userId, state);
}

export const mockCustomerApi: CustomerApi = {
  async shops(_userId, localityId) {
    await wait();
    return cardsFrom(centreOf(localityId), Date.now());
  },

  async request(userId, input) {
    await wait();
    const draft = serviceRequestSchema.parse(input);
    const state = await load(userId);
    const now = Date.now();
    if (state.requests.some((request) => isActive(statusOf(request, now)))) {
      throw new ApiError('not_allowed');
    }
    const vehicle = state.vehicles.find(({ id }) => id === draft.vehicleId);
    if (!vehicle) throw new ApiError('not_found');
    const location = centreOf(draft.localityId);
    const shop = pickShop(cardsFrom(location, now), draft.serviceTypeId);
    if (!shop) throw new ApiError('no_mechanic');

    const request: StoredRequest = {
      id: `r${now}`,
      serviceTypeId: draft.serviceTypeId,
      vehicle,
      localityId: draft.localityId,
      landmark: draft.landmark,
      location,
      shopId: shop.id,
      price: priceFor(shop, draft.serviceTypeId) ?? 0,
      visitFee: VISIT_FEE,
      createdAt: now,
      times: plan(now),
      cancelledAt: null,
      paidWith: null,
      stars: null,
    };
    state.requests = [request, ...state.requests];
    await save(userId, state);
    return view(request, now);
  },

  async requests(userId) {
    await wait();
    const now = Date.now();
    return (await load(userId)).requests
      .map((request) => view(request, now))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  cancel: (userId, requestId) =>
    change(userId, requestId, (request, status) => {
      if (!canCancel(status)) throw new ApiError('not_allowed');
      request.cancelledAt = Date.now();
    }),

  pay: (userId, requestId, method) =>
    change(userId, requestId, (request, status) => {
      if (status !== 'completed' || request.paidWith) throw new ApiError('not_allowed');
      request.paidWith = method;
    }),

  rate: (userId, requestId, stars) =>
    change(userId, requestId, (request, status) => {
      if (status !== 'completed') throw new ApiError('not_allowed');
      request.stars = stars;
    }),

  async vehicles(userId) {
    await wait();
    return (await load(userId)).vehicles;
  },

  async addVehicle(userId, input) {
    await wait();
    const { number, model } = vehicleSchema.parse(input);
    const state = await load(userId);
    // Adding the same number twice just finds the one already saved.
    const existing = state.vehicles.find((vehicle) => vehicle.number === number);
    if (existing) return existing;
    const vehicle: Vehicle = { id: `v${Date.now()}`, number, model };
    state.vehicles = [...state.vehicles, vehicle];
    await save(userId, state);
    return vehicle;
  },

  async removeVehicle(userId, vehicleId) {
    await wait();
    const state = await load(userId);
    await save(userId, {
      ...state,
      vehicles: state.vehicles.filter(({ id }) => id !== vehicleId),
    });
  },
};
