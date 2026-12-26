import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  chatMessageSchema,
  REFERRAL_REWARD,
  referralCode,
  summarise,
  WITHDRAW_MIN,
  type AccountApi,
  type AppNotification,
  type ChatMessage,
  type Conversation,
  type PeerKind,
  type Review,
  type Role,
  type WalletEntry,
} from '@app/shared';
import { ApiError } from '../errors';
import { loadUser, wait } from './auth';

/** How long the other side takes to answer a message in the demo. */
export const REPLY_MS = 2500;

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

interface StoredConversation {
  id: string;
  peer: Conversation['peer'];
  messages: ChatMessage[];
  /** The last message the user has seen. */
  readAt: number;
  /** A demo reply waiting to arrive. */
  pendingReply: { at: number; text: string } | null;
  replies: number;
}

interface AccountState {
  conversations: StoredConversation[];
  notifications: AppNotification[];
  balance: number;
  entries: WalletEntry[];
  reviews: Review[];
  nextId: number;
}

const storageKey = (userId: string, role: Role) => `mock:account:${userId}:${role}`;

const SUPPORT = { name: 'NearHand Support', kind: 'support', verified: true } as const;

/** What the other side says back, in turn. Invented, like every name here. */
const REPLIES: Record<PeerKind, string[]> = {
  support: [
    'Thanks for writing to us. Someone from the team will look at this today.',
    'Got it. Is there anything else we can help with?',
  ],
  business: ['Thank you! See you at the venue.', 'Noted. Please reach 15 minutes early.'],
  worker: ['Okay sir, I will be there.', 'Thank you, noted.'],
  shop: ['Sure, we can do that.', 'Our mechanic will call you shortly.'],
  rider: ['Okay, thank you anna.', 'Fine, I am waiting near the signal.'],
};

function chat(
  id: string,
  peer: Conversation['peer'],
  lines: [fromMe: boolean, text: string, minutesAgo: number][],
  unread = 0,
): StoredConversation {
  const now = Date.now();
  const messages = lines.map(([fromMe, text, ago], index) => ({
    id: `${id}-m${index}`,
    fromMe,
    text,
    at: now - ago * MIN,
  }));
  const readUpTo = messages.at(-1 - unread)?.at ?? 0;
  return { id, peer, messages, readAt: unread ? readUpTo : now, pendingReply: null, replies: 0 };
}

function note(
  id: string,
  kind: AppNotification['kind'],
  key: AppNotification['key'],
  params: AppNotification['params'],
  minutesAgo: number,
  read: boolean,
  link?: string,
): AppNotification {
  return { id, kind, key, params, at: Date.now() - minutesAgo * MIN, read, link };
}

const line = (
  id: string,
  amount: number,
  key: WalletEntry['key'],
  params: WalletEntry['params'],
  daysAgo: number,
): WalletEntry => ({ id, amount, key, params, at: Date.now() - daysAgo * DAY - 3 * HOUR });

const review = (id: string, author: string, stars: number, text: string, daysAgo: number) => ({
  id,
  author,
  stars,
  text,
  at: Date.now() - daysAgo * DAY,
});

function freshState(role: Role): AccountState {
  const base = { nextId: 1 };
  switch (role) {
    case 'worker':
      return {
        ...base,
        conversations: [
          chat(
            'c-w1',
            { name: 'Vaigai Wedding Caterers', kind: 'business', verified: true },
            [
              [false, 'Hi Priya, you are confirmed for tonight’s wedding at Hotel Grand.', 95],
              [true, 'Thank you! What should I wear?', 90],
              [false, 'Black pant and white shirt please. Uniform cap we will give.', 30],
            ],
            1,
          ),
          chat('c-w2', { name: 'Nei Manam Sweets', kind: 'business', verified: true }, [
            [false, 'Can you come for Pongal packing next week?', 3 * 24 * 60],
            [true, 'Yes, I am free on the weekend.', 3 * 24 * 60 - 20],
          ]),
          chat('c-w0', SUPPORT, [
            [false, 'Welcome to NearHand! Ask us anything here.', 9 * 24 * 60],
          ]),
        ],
        notifications: [
          note(
            'n1',
            'job',
            'invite',
            { business: 'Vaigai Wedding Caterers' },
            12,
            false,
            '/worker/jobs',
          ),
          note('n2', 'shift', 'shiftToday', { role: 'Serving staff', time: '6:00 PM' }, 60, false),
          note(
            'n3',
            'payment',
            'paid',
            { amount: 800, business: 'Annapoorani Catering' },
            26 * 60,
            true,
            '/wallet',
          ),
          note(
            'n4',
            'review',
            'reviewed',
            { name: 'Annapoorani Catering', stars: 5 },
            27 * 60,
            true,
            '/reviews',
          ),
          note('n5', 'system', 'welcome', {}, 9 * 24 * 60, true),
        ],
        balance: 2300,
        entries: [
          line('e1', 800, 'shiftPay', { business: 'Annapoorani Catering' }, 1),
          line('e2', 900, 'shiftPay', { business: 'Mangalam Event Kitchens' }, 4),
          line('e3', -1000, 'withdrawal', {}, 6),
          line('e4', 600, 'shiftPay', { business: 'Laddu Veedu' }, 8),
          line('e5', 1000, 'shiftPay', { business: 'Vaigai Wedding Caterers' }, 12),
        ],
        reviews: [
          review('v1', 'Annapoorani Catering', 5, 'Very polite with guests and always on time.', 1),
          review(
            'v2',
            'Mangalam Event Kitchens',
            5,
            'Handled the buffet counter alone. Will call again.',
            4,
          ),
          review(
            'v3',
            'Laddu Veedu',
            4,
            'Good packing speed. Please keep the phone away at work.',
            8,
          ),
          review('v4', 'Vaigai Wedding Caterers', 5, 'Excellent!', 12),
        ],
      };
    case 'business':
      return {
        ...base,
        conversations: [
          chat(
            'c-b1',
            { name: 'Karthik Selvam', kind: 'worker', verified: true },
            [
              [true, 'Karthik, can you come at 4:30 instead of 5?', 50],
              [false, 'Yes sir, I will come by 4:30.', 42],
            ],
            1,
          ),
          chat('c-b2', { name: 'Divya Lakshmi', kind: 'worker', verified: true }, [
            [false, 'Sir, is billing counter work available on Sunday?', 2 * 24 * 60],
            [true, 'Yes, I will send you an invite.', 2 * 24 * 60 - 15],
          ]),
          chat('c-b0', SUPPORT, [
            [false, 'Welcome! Need help posting your first job? Ask here.', 10 * 24 * 60],
          ]),
        ],
        notifications: [
          note(
            'n1',
            'job',
            'applicants',
            { count: 6, role: 'Serving staff' },
            8,
            false,
            '/business/applicants',
          ),
          note('n2', 'shift', 'confirmed', { name: 'Karthik Selvam' }, 45, false),
          note('n3', 'payment', 'payDue', { amount: 2640 }, 20 * 60, true, '/wallet'),
          note(
            'n4',
            'review',
            'reviewed',
            { name: 'Arun Prakash', stars: 5 },
            30 * 60,
            true,
            '/reviews',
          ),
          note('n5', 'system', 'welcome', {}, 10 * 24 * 60, true),
        ],
        balance: 4261,
        entries: [
          line('e1', -2640, 'staffPay', { count: 3 }, 1),
          line('e2', -99, 'boost', {}, 3),
          line('e3', 5000, 'topUp', {}, 5),
          line('e4', 2000, 'topUp', {}, 14),
        ],
        reviews: [
          review('v1', 'Arun Prakash', 5, 'Paid on the same day. Good food for staff too.', 1),
          review('v2', 'Karthik Selvam', 4, 'Well organised. Shift ended a little late.', 6),
          review('v3', 'Divya Lakshmi', 5, 'Respectful team, safe place to work.', 9),
        ],
      };
    case 'customer':
      return {
        ...base,
        conversations: [
          chat('c-c1', { name: 'Jothi Puncture & Air', kind: 'shop', verified: true }, [
            [false, 'Thank you for choosing us. Drive safe!', 4 * 24 * 60],
          ]),
          chat('c-c0', SUPPORT, [
            [false, 'Welcome! Stuck on the road? We are here 24 hours.', 20 * 24 * 60],
          ]),
        ],
        notifications: [
          note(
            'n1',
            'request',
            'requestDone',
            { shop: 'Laddu Tyres' },
            4 * 24 * 60,
            true,
            '/customer/activity',
          ),
          note('n2', 'system', 'offer', { amount: 50 }, 2 * 24 * 60, false, '/referral'),
          note('n3', 'system', 'welcome', {}, 20 * 24 * 60, true),
        ],
        balance: 150,
        entries: [
          line('e1', 50, 'cashback', {}, 2),
          line('e2', -100, 'repair', { shop: 'Jothi Puncture & Air' }, 4),
          line('e3', 200, 'topUp', {}, 5),
        ],
        reviews: [
          review('v1', 'Jothi Puncture & Air', 5, 'Waited at the right spot. Easy to find.', 4),
          review('v2', 'Kongu Tubeless Centre', 4, 'Friendly rider.', 12),
        ],
      };
    case 'partner':
      return {
        ...base,
        conversations: [
          chat(
            'c-p1',
            { name: 'Karthikeyan M', kind: 'rider', verified: false },
            [[false, 'Anna, thank you for coming fast yesterday.', 20 * 60]],
            1,
          ),
          chat('c-p0', SUPPORT, [
            [false, 'Welcome! Turn on “online” to start getting call-outs.', 15 * 24 * 60],
          ]),
        ],
        notifications: [
          note(
            'n1',
            'request',
            'busyArea',
            { area: 'New Bus Stand' },
            30,
            false,
            '/partner/requests',
          ),
          note('n2', 'payment', 'paidOut', { amount: 1240 }, 26 * 60, true, '/wallet'),
          note(
            'n3',
            'review',
            'reviewed',
            { name: 'Karthikeyan M', stars: 5 },
            22 * 60,
            false,
            '/reviews',
          ),
          note('n4', 'system', 'welcome', {}, 15 * 24 * 60, true),
        ],
        balance: 1240,
        entries: [
          line('e1', 126, 'callOut', { name: 'Karthikeyan M' }, 1),
          line('e2', 153, 'callOut', { name: 'Ramya Sundar' }, 3),
          line('e3', -1500, 'withdrawal', {}, 7),
          line('e4', 153, 'callOut', { name: 'Vignesh K' }, 9),
        ],
        reviews: [
          review('v1', 'Karthikeyan M', 5, 'Came in 10 minutes. Very honest price.', 1),
          review('v2', 'Ramya Sundar', 5, 'Fixed my scooty tyre on the road itself.', 3),
          review('v3', 'Vignesh K', 4, 'Good work. Took a little time to find me.', 9),
        ],
      };
  }
}

const save = (userId: string, role: Role, state: AccountState) =>
  AsyncStorage.setItem(storageKey(userId, role), JSON.stringify(state));

/** Loads the state, delivering any demo reply whose time has come. */
async function load(userId: string, role: Role): Promise<AccountState> {
  const saved = await AsyncStorage.getItem(storageKey(userId, role));
  const state = saved ? (JSON.parse(saved) as AccountState) : freshState(role);
  const now = Date.now();
  let changed = !saved;
  for (const conversation of state.conversations) {
    const reply = conversation.pendingReply;
    if (reply && reply.at <= now) {
      conversation.messages.push({
        id: `${conversation.id}-r${conversation.replies}`,
        fromMe: false,
        text: reply.text,
        at: reply.at,
      });
      conversation.pendingReply = null;
      conversation.replies += 1;
      state.notifications.unshift({
        id: `n-msg-${state.nextId++}`,
        kind: 'message',
        key: 'newMessage',
        params: { name: conversation.peer.name },
        at: reply.at,
        read: false,
        link: `/chat/${conversation.id}`,
      });
      changed = true;
    }
  }
  if (changed) await save(userId, role, state);
  return state;
}

function summary(conversation: StoredConversation): Conversation {
  const last = conversation.messages.at(-1);
  return {
    id: conversation.id,
    peer: conversation.peer,
    lastText: last?.text ?? '',
    lastAt: last?.at ?? 0,
    lastFromMe: last?.fromMe ?? false,
    unread: conversation.messages.filter(({ fromMe, at }) => !fromMe && at > conversation.readAt)
      .length,
  };
}

function find(state: AccountState, conversationId: string) {
  const conversation = state.conversations.find(({ id }) => id === conversationId);
  if (!conversation) throw new ApiError('not_found');
  return conversation;
}

function wallet(state: AccountState, role: Role) {
  return {
    balance: state.balance,
    entries: [...state.entries].sort((a, b) => b.at - a.at),
    canWithdraw: role === 'worker' || role === 'partner',
    canTopUp: role === 'business' || role === 'customer',
  };
}

export const mockAccountApi: AccountApi = {
  async conversations(userId, role) {
    await wait();
    const state = await load(userId, role);
    return state.conversations.map(summary).sort((a, b) => b.lastAt - a.lastAt);
  },

  async messages(userId, role, conversationId) {
    await wait();
    const state = await load(userId, role);
    return find(state, conversationId).messages;
  },

  async send(userId, role, conversationId, text) {
    const { text: clean } = chatMessageSchema.parse({ text });
    const state = await load(userId, role);
    const conversation = find(state, conversationId);
    const now = Date.now();
    const message = {
      id: `${conversationId}-s${state.nextId++}`,
      fromMe: true,
      text: clean,
      at: now,
    };
    conversation.messages.push(message);
    conversation.readAt = now;
    const lines = REPLIES[conversation.peer.kind];
    conversation.pendingReply = conversation.pendingReply ?? {
      at: now + REPLY_MS,
      text: lines[conversation.replies % lines.length] ?? '',
    };
    await save(userId, role, state);
    return message;
  },

  async markRead(userId, role, conversationId) {
    const state = await load(userId, role);
    const conversation = find(state, conversationId);
    conversation.readAt = Date.now();
    state.notifications = state.notifications.map((item) =>
      item.link === `/chat/${conversationId}` ? { ...item, read: true } : item,
    );
    await save(userId, role, state);
  },

  async supportChat(userId, role) {
    await wait();
    const state = await load(userId, role);
    let support = state.conversations.find(({ peer }) => peer.kind === 'support');
    if (!support) {
      support = chat(`c-${role[0]}0`, SUPPORT, []);
      state.conversations.push(support);
      await save(userId, role, state);
    }
    return summary(support);
  },

  async notifications(userId, role) {
    await wait();
    const state = await load(userId, role);
    return [...state.notifications].sort((a, b) => b.at - a.at);
  },

  async readNotifications(userId, role) {
    const state = await load(userId, role);
    state.notifications = state.notifications.map((item) => ({ ...item, read: true }));
    await save(userId, role, state);
  },

  async wallet(userId, role) {
    await wait();
    return wallet(await load(userId, role), role);
  },

  async withdraw(userId, role, amount) {
    await wait();
    const state = await load(userId, role);
    if (role !== 'worker' && role !== 'partner') throw new ApiError('not_allowed');
    if (amount < WITHDRAW_MIN || amount > state.balance) throw new ApiError('low_balance');
    state.balance -= amount;
    state.entries.push({
      id: `e-w${state.nextId++}`,
      amount: -amount,
      key: 'withdrawal',
      params: {},
      at: Date.now(),
    });
    await save(userId, role, state);
    return wallet(state, role);
  },

  async topUp(userId, role, amount) {
    await wait();
    const state = await load(userId, role);
    if (role !== 'business' && role !== 'customer') throw new ApiError('not_allowed');
    if (amount <= 0) throw new ApiError('not_allowed');
    state.balance += amount;
    state.entries.push({
      id: `e-t${state.nextId++}`,
      amount,
      key: 'topUp',
      params: {},
      at: Date.now(),
    });
    await save(userId, role, state);
    return wallet(state, role);
  },

  async reviews(userId, role) {
    await wait();
    return summarise((await load(userId, role)).reviews);
  },

  async referral(userId) {
    await wait();
    const user = await loadUser(userId.replace('user-', ''));
    return {
      code: referralCode(user.phone),
      invited: 3,
      joined: 1,
      earned: REFERRAL_REWARD,
      rewardPerFriend: REFERRAL_REWARD,
    };
  },

  async deleteAccount(userId) {
    await wait();
    const phone = userId.replace('user-', '');
    const keys = await AsyncStorage.getAllKeys();
    const mine = keys.filter((key) => key.includes(userId) || key === `mock:user:${phone}`);
    await AsyncStorage.multiRemove(mine);
  },
};
