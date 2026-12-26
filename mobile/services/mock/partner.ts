import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  addDays,
  dayKey,
  distanceMetres,
  earningFor,
  isActive,
  localityById,
  nextStatus,
  RESPOND_SECONDS,
  SEED_RIDERS,
  VISIT_FEE,
  type PartnerApi,
  type PartnerJob,
  type PaymentMethod,
  type Profile,
  type SeedRider,
  type ServiceRequestStatus,
} from '@app/shared';
import { ApiError } from '../errors';
import { loadUser, wait } from './auth';

/** How soon after going online the first demo call-out arrives, and the next after each one. */
export const FIRST_REQUEST_MS = 4000;
export const NEXT_REQUEST_MS = 20_000;

interface StoredJob {
  id: string;
  serviceTypeId: string;
  customerName: string;
  vehicle: SeedRider['vehicle'];
  localityId: string;
  landmark: string;
  distanceM: number;
  price: number;
  visitFee: number;
  status: ServiceRequestStatus;
  history: { status: ServiceRequestStatus; at: string }[];
  respondBy: number | null;
  paidWith: PaymentMethod | null;
  stars: number | null;
  createdAt: number;
  /** Declined or missed: kept for the record, never shown. */
  hidden: boolean;
}

interface PartnerState {
  online: boolean;
  jobs: StoredJob[];
  /** When the next demo call-out arrives, while online. */
  nextAt: number | null;
  /** Which demo rider sends the next one. */
  turn: number;
}

const storageKey = (userId: string) => `mock:partner:${userId}`;
const iso = (ms: number) => new Date(ms).toISOString();
const HOUR_MS = 3_600_000;

async function profileOf(userId: string): Promise<Profile<'partner'>> {
  const profile = (await loadUser(userId.replace('user-', ''))).profiles.partner;
  if (!profile) throw new ApiError('not_allowed');
  return profile;
}

/** Metres from the shop's area to the rider's. Riders in the same area are still a short ride away. */
function distanceTo(profile: Profile<'partner'>, localityId: string) {
  const shop = localityById(profile.localityId);
  const rider = localityById(localityId);
  return Math.round((shop && rider ? distanceMetres(shop.centre, rider.centre) : 0) + 350);
}

/**
 * A call-out from the next demo rider, changed where needed to fit this shop: a service it
 * offers, and a place inside its service area.
 */
function callOut(profile: Profile<'partner'>, turn: number, at: number): StoredJob {
  const rider = SEED_RIDERS[turn % SEED_RIDERS.length] ?? SEED_RIDERS[0];
  if (!rider) throw new ApiError('unknown');
  const offered = profile.services.find((s) => s.serviceTypeId === rider.serviceTypeId);
  const service = offered ?? profile.services[0];
  if (!service) throw new ApiError('not_allowed');
  const inRange = distanceTo(profile, rider.localityId) <= profile.serviceRadiusKm * 1000;
  const localityId = inRange ? rider.localityId : profile.localityId;
  return {
    id: `pj${at}`,
    serviceTypeId: service.serviceTypeId,
    customerName: rider.name,
    vehicle: rider.vehicle,
    localityId,
    landmark: inRange ? rider.landmark : '',
    distanceM: distanceTo(profile, localityId),
    price: service.price,
    visitFee: VISIT_FEE,
    status: 'requested',
    history: [{ status: 'requested', at: iso(at) }],
    respondBy: at + RESPOND_SECONDS * 1000,
    paidWith: null,
    stars: null,
    createdAt: at,
    hidden: false,
  };
}

/** Three finished jobs, one of them today, so Earnings starts with something. */
function freshState(profile: Profile<'partner'>): PartnerState {
  const done = (turn: number, hoursAgo: number, paidWith: PaymentMethod, stars: number) => {
    const end = Date.now() - hoursAgo * HOUR_MS;
    const job = callOut(profile, turn, end - HOUR_MS);
    const steps: ServiceRequestStatus[] = [
      'accepted',
      'onTheWay',
      'arrived',
      'fixing',
      'completed',
    ];
    return {
      ...job,
      id: `pj-demo${turn}`,
      status: 'completed' as const,
      history: [
        ...job.history,
        ...steps.map((status, index) => ({
          status,
          at: iso(end - (steps.length - 1 - index) * 10 * 60_000),
        })),
      ],
      respondBy: null,
      paidWith,
      stars,
    };
  };
  const now = new Date();
  // Earlier today if the day is old enough, otherwise just now.
  const todayHours = Math.min(2, now.getHours() + now.getMinutes() / 60 - 0.1);
  return {
    online: false,
    nextAt: null,
    turn: 3,
    jobs: [
      done(0, Math.max(0.05, todayHours), 'upi', 5),
      done(1, 26, 'cash', 5),
      done(2, 75, 'upi', 4),
    ],
  };
}

const save = (userId: string, state: PartnerState) =>
  AsyncStorage.setItem(storageKey(userId), JSON.stringify(state));

const busy = (state: PartnerState) => state.jobs.some((job) => !job.hidden && isActive(job.status));

async function load(userId: string): Promise<{ state: PartnerState; profile: Profile<'partner'> }> {
  const profile = await profileOf(userId);
  const saved = await AsyncStorage.getItem(storageKey(userId));
  const state = saved ? (JSON.parse(saved) as PartnerState) : freshState(profile);
  const now = Date.now();

  for (const job of state.jobs) {
    if (
      job.status === 'requested' &&
      !job.hidden &&
      job.respondBy !== null &&
      job.respondBy < now
    ) {
      job.hidden = true;
      job.status = 'cancelled';
      state.nextAt = now + NEXT_REQUEST_MS;
    }
  }
  const takesCallOuts = profile.serviceRadiusKm > 0 && profile.services.length > 0;
  if (
    state.online &&
    takesCallOuts &&
    !busy(state) &&
    state.nextAt !== null &&
    state.nextAt <= now
  ) {
    state.jobs = [callOut(profile, state.turn, now), ...state.jobs];
    state.turn += 1;
    state.nextAt = null;
  }
  await save(userId, state);
  return { state, profile };
}

function view({ respondBy, paidWith, hidden: _hidden, createdAt, ...job }: StoredJob): PartnerJob {
  const amount = job.price + job.visitFee;
  return {
    ...job,
    respondBy: respondBy === null ? null : iso(respondBy),
    payment:
      job.status === 'completed'
        ? { ...earningFor(amount), status: paidWith ? 'paid' : 'pending', method: paidWith }
        : null,
    createdAt: iso(createdAt),
  };
}

const moveTo = (job: StoredJob, status: ServiceRequestStatus) => {
  job.status = status;
  job.history = [...job.history, { status, at: iso(Date.now()) }];
};

/** Loads one job, changes it, and saves. `apply` throws to refuse, and nothing is kept. */
async function change(
  userId: string,
  jobId: string,
  apply: (job: StoredJob, state: PartnerState) => void,
): Promise<PartnerJob> {
  await wait();
  const { state } = await load(userId);
  const job = state.jobs.find(({ id, hidden }) => id === jobId && !hidden);
  if (!job) throw new ApiError('not_found');
  apply(job, state);
  await save(userId, state);
  return view(job);
}

/** The next demo call-out comes a little after the last one is dealt with. */
const queueNext = (state: PartnerState) => {
  if (state.online) state.nextAt = Date.now() + NEXT_REQUEST_MS;
};

const completedAt = (job: StoredJob) =>
  job.history.find(({ status }) => status === 'completed')?.at ?? iso(job.createdAt);

export const mockPartnerApi: PartnerApi = {
  async summary(userId) {
    await wait();
    const { state, profile } = await load(userId);
    const today = dayKey(new Date());
    const monthAgo = iso(addDays(new Date(), -30).getTime());
    const paid = state.jobs.filter((job) => !job.hidden && job.paidWith);
    const kept = (jobs: StoredJob[]) =>
      jobs.reduce((sum, job) => sum + earningFor(job.price + job.visitFee).kept, 0);
    const todays = paid.filter((job) => dayKey(new Date(completedAt(job))) === today);
    const rated = state.jobs.flatMap(({ stars }) => (stars ? [stars] : []));
    return {
      online: state.online,
      takesCallOuts: profile.serviceRadiusKm > 0 && profile.services.length > 0,
      earnedToday: kept(todays),
      earnedLast30Days: kept(paid.filter((job) => completedAt(job) >= monthAgo)),
      jobsToday: todays.length,
      rating: rated.length
        ? Math.round((rated.reduce((sum, stars) => sum + stars, 0) / rated.length) * 10) / 10
        : 0,
      ratingCount: rated.length,
    };
  },

  async setOnline(userId, online) {
    await wait();
    const { state } = await load(userId);
    state.online = online;
    state.nextAt = online ? Date.now() + FIRST_REQUEST_MS : null;
    await save(userId, state);
  },

  async jobs(userId) {
    await wait();
    const { state } = await load(userId);
    return state.jobs
      .filter((job) => !job.hidden)
      .sort((a, b) => b.createdAt - a.createdAt)
      .map(view);
  },

  respond: (userId, jobId, accept) =>
    change(userId, jobId, (job, state) => {
      if (job.status !== 'requested') throw new ApiError('not_allowed');
      if (job.respondBy !== null && job.respondBy < Date.now()) {
        throw new ApiError('request_expired');
      }
      job.respondBy = null;
      if (accept) {
        moveTo(job, 'accepted');
      } else {
        moveTo(job, 'cancelled');
        job.hidden = true;
        queueNext(state);
      }
    }),

  advance: (userId, jobId) =>
    change(userId, jobId, (job) => {
      const next = nextStatus(job.status);
      if (!next) throw new ApiError('not_allowed');
      moveTo(job, next);
    }),

  settle: (userId, jobId, method) =>
    change(userId, jobId, (job, state) => {
      if (job.status !== 'completed' || job.paidWith) throw new ApiError('not_allowed');
      job.paidWith = method;
      // Demo riders rate the shop as soon as they have paid.
      job.stars = job.createdAt % 3 === 0 ? 4 : 5;
      queueNext(state);
    }),
};
