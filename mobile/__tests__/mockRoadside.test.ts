import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  earningFor,
  isOpenAt,
  nextStatus,
  pickShop,
  positionOnRoute,
  SEED_SHOPS,
  serviceRequestSchema,
  shopCard,
  type PartnerJob,
  type Profile,
} from '@app/shared';
import { ApiError } from '@/services/errors';
import { mockAuthApi } from '@/services/mock/auth';
import { mockCustomerApi as customer, STAGE_MS } from '@/services/mock/customer';
import {
  FIRST_REQUEST_MS,
  mockPartnerApi as partner,
  NEXT_REQUEST_MS,
} from '@/services/mock/partner';

const USER = 'user-9876543210';
const refuse = new ApiError('not_allowed');

const shopProfile: Profile<'partner'> = {
  shopName: 'Test Tyres',
  ownerName: 'Selvam',
  address: '1 Cherry Road, Salem',
  localityId: 'hasthampatti',
  services: [
    { serviceTypeId: 'tubeless_puncture', price: 140 },
    { serviceTypeId: 'air_fill', price: 20 },
  ],
  opensAt: 0,
  closesAt: 1440,
  serviceRadiusKm: 6,
};

/** The clock stands still unless a test moves it on, so stage times are exact. */
let clock = 0;
const advance = (ms: number) => {
  clock += ms;
  jest.spyOn(Date, 'now').mockReturnValue(clock);
};

beforeEach(async () => {
  clock = Date.now();
  advance(0);
  await AsyncStorage.clear();
  await mockAuthApi.saveProfile(USER, 'customer', {
    name: 'Priya',
    localityId: 'fairlands',
    vehicleNumber: 'tn 30 ab 1234',
    vehicleModel: 'Honda Activa',
  });
  await mockAuthApi.saveProfile(USER, 'partner', shopProfile);
});
afterEach(() => jest.restoreAllMocks());

describe('shops', () => {
  const at = (hours: number) => new Date(2026, 11, 26, hours, 0);

  it('knows opening hours, and that all-day shops never close', () => {
    const shop = { opensAt: 8 * 60, closesAt: 21 * 60 };
    expect([7, 8, 20, 21].map((hour) => isOpenAt(shop, at(hour)))).toEqual([
      false,
      true,
      true,
      false,
    ]);
    expect(isOpenAt({ opensAt: 0, closesAt: 1440 }, at(3))).toBe(true);
  });

  it('sends the nearest open shop that offers the service and reaches the rider', () => {
    const rider = { lat: 11.6735, lng: 78.142 };
    // 3 AM: only the two all-day shops are open.
    const cards = SEED_SHOPS.map((shop) => shopCard(shop, rider, at(3)));
    const chosen = pickShop(cards, 'tube_puncture');
    expect(chosen && [chosen.opensAt, chosen.closesAt]).toEqual([0, 1440]);
    expect(cards.filter((card) => card.open)).toHaveLength(2);
  });

  it('never sends a shop that only serves at its counter', () => {
    const counterOnly = SEED_SHOPS.filter((shop) => shop.serviceRadiusKm === 0);
    expect(counterOnly.length).toBeGreaterThan(0);
    for (const shop of counterOnly) {
      expect(shopCard(shop, shop.location, at(12)).comesToYou).toBe(false);
    }
  });

  it('lists shops nearest first', async () => {
    const shops = await customer.shops(USER, 'fairlands');
    const distances = shops.map(({ distanceM }) => distanceM);
    expect(distances).toEqual([...distances].sort((a, b) => a - b));
    expect(shops[0]?.localityId).toBe('fairlands');
  });
});

describe('a call-out, as the rider sees it', () => {
  const draft = async () => {
    const [vehicle] = await customer.vehicles(USER);
    return serviceRequestSchema.parse({
      serviceTypeId: 'air_fill',
      vehicleId: vehicle?.id,
      localityId: 'fairlands',
      landmark: 'Opposite the post office',
    });
  };
  const current = async () => (await customer.requests(USER))[0];

  it('starts with the rider’s bike and some history', async () => {
    expect(await customer.vehicles(USER)).toMatchObject([{ number: 'TN30AB1234' }]);
    const history = await customer.requests(USER);
    expect(history.map(({ status }) => status)).toEqual(['completed', 'completed', 'cancelled']);
  });

  it('goes from searching to done, with the mechanic moving towards the rider', async () => {
    const request = await customer.request(USER, await draft());
    expect(request).toMatchObject({ status: 'requested', shop: null, route: null });
    expect(request.price).toBeGreaterThan(0);

    advance(STAGE_MS.accepted);
    expect((await current())?.status).toBe('accepted');
    expect((await current())?.shop).not.toBeNull();

    advance(STAGE_MS.onTheWay + STAGE_MS.arrived / 2);
    const moving = await current();
    expect(moving?.status).toBe('onTheWay');
    const route = moving?.route;
    if (!route) throw new Error('No route');
    const halfway = positionOnRoute(route, Date.now());
    expect(halfway.lat).toBeCloseTo((route.from.lat + route.to.lat) / 2, 6);

    advance(STAGE_MS.arrived / 2 + STAGE_MS.fixing + STAGE_MS.completed);
    const done = await current();
    expect(done?.status).toBe('completed');
    expect(done?.history.map(({ status }) => status)).toEqual([
      'requested',
      'accepted',
      'onTheWay',
      'arrived',
      'fixing',
      'completed',
    ]);
    expect(done?.payment).toEqual({
      amount: request.price + request.visitFee,
      status: 'pending',
      method: null,
    });

    await customer.pay(USER, request.id, 'upi');
    await customer.rate(USER, request.id, 5);
    expect(await current()).toMatchObject({ stars: 5, payment: { status: 'paid', method: 'upi' } });
    await expect(customer.pay(USER, request.id, 'cash')).rejects.toEqual(refuse);
  });

  it('allows one call-out at a time', async () => {
    await customer.request(USER, await draft());
    await expect(customer.request(USER, await draft())).rejects.toEqual(refuse);
  });

  it('can be cancelled until the mechanic arrives, and not after', async () => {
    const first = await customer.request(USER, await draft());
    advance(STAGE_MS.accepted);
    await customer.cancel(USER, first.id);
    expect(await current()).toMatchObject({ status: 'cancelled', payment: null });

    advance(1);
    const second = await customer.request(USER, await draft());
    advance(STAGE_MS.accepted + STAGE_MS.onTheWay + STAGE_MS.arrived);
    await expect(customer.cancel(USER, second.id)).rejects.toEqual(refuse);
    await expect(customer.pay(USER, second.id, 'upi')).rejects.toEqual(refuse);
  });

  it('asks for a landmark, and checks vehicle numbers', async () => {
    const result = serviceRequestSchema.safeParse({ ...(await draft()), landmark: ' ' });
    expect(result.error?.issues[0]?.message).toBe('errors.landmark');
    await expect(customer.addVehicle(USER, { number: 'ABC', model: '' })).rejects.toThrow();
    const added = await customer.addVehicle(USER, { number: 'tn-54 q 2210', model: 'Pulsar' });
    expect(added.number).toBe('TN54Q2210');
    await customer.removeVehicle(USER, added.id);
    expect(await customer.vehicles(USER)).toHaveLength(1);
  });
});

describe('a call-out, as the shop sees it', () => {
  const incoming = async () =>
    (await partner.jobs(USER)).find(({ status }) => status === 'requested');
  const goOnlineAndWait = async () => {
    await partner.setOnline(USER, true);
    advance(FIRST_REQUEST_MS);
    const job = await incoming();
    if (!job) throw new Error('No call-out arrived');
    return job;
  };

  it('starts offline, with some earnings already', async () => {
    const summary = await partner.summary(USER);
    expect(summary).toMatchObject({ online: false, takesCallOuts: true });
    expect(summary.earnedLast30Days).toBeGreaterThan(0);
    expect(await incoming()).toBeUndefined();
  });

  it('gets call-outs only while online, for services the shop offers', async () => {
    const job = await goOnlineAndWait();
    expect(shopProfile.services.map((s) => s.serviceTypeId)).toContain(job.serviceTypeId);
    expect(job.distanceM).toBeLessThanOrEqual(shopProfile.serviceRadiusKm * 1000);
  });

  it('goes through every step and pays the shop less the platform fee', async () => {
    const job = await goOnlineAndWait();
    const before = (await partner.summary(USER)).earnedToday;
    await partner.respond(USER, job.id, true);
    let step: PartnerJob = job;
    for (const status of ['onTheWay', 'arrived', 'fixing', 'completed'] as const) {
      step = await partner.advance(USER, job.id);
      expect(step.status).toBe(status);
    }
    await expect(partner.advance(USER, job.id)).rejects.toEqual(refuse);
    const paid = await partner.settle(USER, job.id, 'cash');
    const earning = earningFor(job.price + job.visitFee);
    expect(paid.payment).toMatchObject({ ...earning, status: 'paid', method: 'cash' });
    expect((await partner.summary(USER)).earnedToday).toBe(before + earning.kept);
  });

  it('drops a call-out that is declined or not answered in time, and sends another later', async () => {
    const job = await goOnlineAndWait();
    await partner.respond(USER, job.id, false);
    expect(await incoming()).toBeUndefined();

    advance(NEXT_REQUEST_MS);
    const next = await incoming();
    expect(next?.id).not.toBe(job.id);

    advance(61_000);
    await expect(partner.respond(USER, next?.id ?? '', true)).rejects.toEqual(
      new ApiError('not_found'),
    );
  });

  it('sends nothing to a shop that only serves at its counter', async () => {
    await mockAuthApi.saveProfile(USER, 'partner', { ...shopProfile, serviceRadiusKm: 0 });
    await partner.setOnline(USER, true);
    advance(FIRST_REQUEST_MS * 3);
    expect(await incoming()).toBeUndefined();
    expect((await partner.summary(USER)).takesCallOuts).toBe(false);
  });

  it('knows the order of the steps', () => {
    expect(nextStatus('accepted')).toBe('onTheWay');
    expect(nextStatus('completed')).toBeNull();
    expect(nextStatus('requested')).toBeNull();
  });
});
