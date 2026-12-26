import AsyncStorage from '@react-native-async-storage/async-storage';
import { dayBucket, MESSAGE_MAX, referralCode, summarise, WITHDRAW_MIN } from '@app/shared';
import { ApiError } from '@/services/errors';
import { mockAccountApi as account, REPLY_MS } from '@/services/mock/account';
import { mockAuthApi } from '@/services/mock/auth';

const USER = 'user-9876543210';

/** The clock stands still unless a test moves it on, so reply times are exact. */
let clock = 0;
const advance = (ms: number) => {
  clock += ms;
  jest.spyOn(Date, 'now').mockReturnValue(clock);
};

beforeEach(async () => {
  clock = Date.now();
  advance(0);
  await AsyncStorage.clear();
});
afterEach(() => jest.restoreAllMocks());

describe('helpers', () => {
  it('makes a stable referral code from the phone number', () => {
    expect(referralCode('9876543210')).toMatch(/^NH\d{6}$/);
    expect(referralCode('98765 43210')).toBe(referralCode('9876543210'));
    expect(referralCode('9876543211')).not.toBe(referralCode('9876543210'));
  });

  it('groups times into today, yesterday and earlier', () => {
    const now = new Date(2026, 11, 26, 10, 0).getTime();
    expect(dayBucket(new Date(2026, 11, 26, 0, 5).getTime(), now)).toBe('today');
    expect(dayBucket(new Date(2026, 11, 25, 23, 0).getTime(), now)).toBe('yesterday');
    expect(dayBucket(new Date(2026, 11, 24, 12, 0).getTime(), now)).toBe('earlier');
  });

  it('averages reviews and counts each star', () => {
    const review = (stars: number, at: number) => ({
      id: `${at}`,
      author: 'A',
      stars,
      text: '',
      at,
    });
    const result = summarise([review(5, 1), review(4, 3), review(5, 2)]);
    expect(result.average).toBe(4.7);
    expect(result.breakdown).toEqual([2, 1, 0, 0, 0]);
    expect(result.reviews.map(({ at }) => at)).toEqual([3, 2, 1]);
    expect(summarise([]).average).toBe(0);
  });
});

describe('chat', () => {
  it('sends a message and the other side answers a little later', async () => {
    const [first] = await account.conversations(USER, 'worker');
    expect(first?.unread).toBe(1);

    await account.send(USER, 'worker', 'c-w1', '  See you there  ');
    let messages = await account.messages(USER, 'worker', 'c-w1');
    expect(messages.at(-1)).toMatchObject({ fromMe: true, text: 'See you there' });

    advance(REPLY_MS);
    messages = await account.messages(USER, 'worker', 'c-w1');
    expect(messages.at(-1)?.fromMe).toBe(false);

    const unread = (await account.conversations(USER, 'worker')).find(({ id }) => id === 'c-w1');
    expect(unread?.unread).toBe(1);
    const [note] = await account.notifications(USER, 'worker');
    expect(note).toMatchObject({ key: 'newMessage', read: false, link: '/chat/c-w1' });

    await account.markRead(USER, 'worker', 'c-w1');
    const read = (await account.conversations(USER, 'worker')).find(({ id }) => id === 'c-w1');
    expect(read?.unread).toBe(0);
    expect((await account.notifications(USER, 'worker'))[0]?.read).toBe(true);
  });

  it('refuses empty and over-long messages', async () => {
    await expect(account.send(USER, 'worker', 'c-w1', '   ')).rejects.toThrow();
    await expect(
      account.send(USER, 'worker', 'c-w1', 'a'.repeat(MESSAGE_MAX + 1)),
    ).rejects.toThrow();
  });

  it('finds the support chat and refuses unknown chats', async () => {
    expect((await account.supportChat(USER, 'customer')).peer.kind).toBe('support');
    await expect(account.messages(USER, 'customer', 'nope')).rejects.toEqual(
      new ApiError('not_found'),
    );
  });

  it('keeps each role separate', async () => {
    const worker = await account.conversations(USER, 'worker');
    const partner = await account.conversations(USER, 'partner');
    expect(worker.map(({ id }) => id)).not.toEqual(partner.map(({ id }) => id));
  });
});

describe('notifications', () => {
  it('marks everything read', async () => {
    expect((await account.notifications(USER, 'business')).some(({ read }) => !read)).toBe(true);
    await account.readNotifications(USER, 'business');
    expect((await account.notifications(USER, 'business')).every(({ read }) => read)).toBe(true);
  });
});

describe('wallet', () => {
  it('lets earners withdraw within their balance', async () => {
    const before = await account.wallet(USER, 'worker');
    expect(before).toMatchObject({ canWithdraw: true, canTopUp: false });

    const after = await account.withdraw(USER, 'worker', 500);
    expect(after.balance).toBe(before.balance - 500);
    expect(after.entries[0]).toMatchObject({ amount: -500, key: 'withdrawal' });

    const low = new ApiError('low_balance');
    await expect(account.withdraw(USER, 'worker', WITHDRAW_MIN - 1)).rejects.toEqual(low);
    await expect(account.withdraw(USER, 'worker', after.balance + 1)).rejects.toEqual(low);
    await expect(account.withdraw(USER, 'business', 500)).rejects.toEqual(
      new ApiError('not_allowed'),
    );
  });

  it('lets payers top up', async () => {
    const before = await account.wallet(USER, 'customer');
    const after = await account.topUp(USER, 'customer', 500);
    expect(after.balance).toBe(before.balance + 500);
    expect(after.entries[0]).toMatchObject({ amount: 500, key: 'topUp' });
    await expect(account.topUp(USER, 'partner', 500)).rejects.toEqual(new ApiError('not_allowed'));
  });
});

describe('account', () => {
  it('gives a referral code and deletes everything on request', async () => {
    await mockAuthApi.saveProfile(USER, 'customer', {
      name: 'Priya',
      localityId: 'fairlands',
      vehicleNumber: 'tn 30 ab 1234',
      vehicleModel: 'Honda Activa',
    });
    expect((await account.referral(USER)).code).toBe(referralCode('9876543210'));

    await account.wallet(USER, 'customer');
    await AsyncStorage.setItem('mock:other', 'keep');
    await account.deleteAccount(USER);

    expect(await AsyncStorage.getAllKeys()).toEqual(['mock:other']);
  });
});
