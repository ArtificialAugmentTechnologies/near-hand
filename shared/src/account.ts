import { z } from 'zod';
import type { Role } from './roles';

/**
 * What every role shares: messages, notifications, the wallet, reviews and referrals.
 * Text the app writes (notifications, wallet lines) is a translation key plus values, so it shows
 * in the reader's language. Text people write (messages, reviews) is stored as written.
 */

export type PeerKind = 'business' | 'worker' | 'shop' | 'rider' | 'support';

export interface Conversation {
  id: string;
  peer: { name: string; kind: PeerKind; verified: boolean };
  lastText: string;
  lastAt: number;
  lastFromMe: boolean;
  unread: number;
}

export interface ChatMessage {
  id: string;
  fromMe: boolean;
  text: string;
  at: number;
}

export const MESSAGE_MAX = 1000;
export const chatMessageSchema = z.object({
  text: z.string().trim().min(1, 'errors.required').max(MESSAGE_MAX, 'errors.tooLong'),
});

export const NOTIFICATION_KINDS = [
  'job',
  'shift',
  'payment',
  'request',
  'review',
  'message',
  'system',
] as const;
export type NotificationKind = (typeof NOTIFICATION_KINDS)[number];

export const NOTIFICATION_KEYS = [
  'invite',
  'shiftToday',
  'paid',
  'reviewed',
  'welcome',
  'applicants',
  'confirmed',
  'payDue',
  'requestDone',
  'offer',
  'busyArea',
  'paidOut',
  'newMessage',
] as const;
export type NotificationKey = (typeof NOTIFICATION_KEYS)[number];

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  /** Under `notify.` in the app's translations; `params` fill its placeholders. */
  key: NotificationKey;
  params: Record<string, string | number>;
  at: number;
  read: boolean;
  /** Where tapping it goes, as an app path. */
  link?: string;
}

export const WALLET_LINE_KEYS = [
  'shiftPay',
  'withdrawal',
  'staffPay',
  'boost',
  'topUp',
  'cashback',
  'repair',
  'callOut',
] as const;
export type WalletLineKey = (typeof WALLET_LINE_KEYS)[number];

export interface WalletEntry {
  id: string;
  /** Rupees in (positive) or out (negative). */
  amount: number;
  /** Under `wallet.lines.` in the app's translations. */
  key: WalletLineKey;
  params: Record<string, string | number>;
  at: number;
}

export interface Wallet {
  balance: number;
  entries: WalletEntry[];
  /** Workers and shops are paid into it and take money out. */
  canWithdraw: boolean;
  /** Businesses and riders put money in to pay with. */
  canTopUp: boolean;
}

export const WITHDRAW_MIN = 100;
export const TOP_UP_AMOUNTS = [200, 500, 1000, 2000] as const;

export interface Review {
  id: string;
  author: string;
  stars: number;
  text: string;
  at: number;
}

export interface ReviewSummary {
  average: number;
  count: number;
  /** How many reviews gave 5, 4, 3, 2 and 1 stars, in that order. */
  breakdown: [number, number, number, number, number];
  reviews: Review[];
}

export interface Referral {
  code: string;
  invited: number;
  joined: number;
  earned: number;
  rewardPerFriend: number;
}

/** A friend earns the reward too, once they finish their first shift or job. */
export const REFERRAL_REWARD = 50;

/** Same code for the same phone number, so it can be shared again later. */
export function referralCode(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  let hash = 0;
  for (const digit of digits) hash = (hash * 31 + Number(digit)) % 1_000_000;
  return `NH${String(hash).padStart(6, '0')}`;
}

export interface AccountApi {
  conversations(userId: string, role: Role): Promise<Conversation[]>;
  messages(userId: string, role: Role, conversationId: string): Promise<ChatMessage[]>;
  send(userId: string, role: Role, conversationId: string, text: string): Promise<ChatMessage>;
  markRead(userId: string, role: Role, conversationId: string): Promise<void>;
  /** The help desk's conversation, started if there is none yet. */
  supportChat(userId: string, role: Role): Promise<Conversation>;
  notifications(userId: string, role: Role): Promise<AppNotification[]>;
  readNotifications(userId: string, role: Role): Promise<void>;
  wallet(userId: string, role: Role): Promise<Wallet>;
  withdraw(userId: string, role: Role, amount: number): Promise<Wallet>;
  topUp(userId: string, role: Role, amount: number): Promise<Wallet>;
  reviews(userId: string, role: Role): Promise<ReviewSummary>;
  referral(userId: string): Promise<Referral>;
  /** Removes everything stored for the user. */
  deleteAccount(userId: string): Promise<void>;
}

/** "Today" style grouping for lists sorted newest first. */
export function dayBucket(at: number, now: number): 'today' | 'yesterday' | 'earlier' {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  if (at >= start.getTime()) return 'today';
  return at >= start.getTime() - 86_400_000 ? 'yesterday' : 'earlier';
}

export function summarise(reviews: Review[]): ReviewSummary {
  const breakdown: ReviewSummary['breakdown'] = [0, 0, 0, 0, 0];
  for (const { stars } of reviews) breakdown[5 - stars] = (breakdown[5 - stars] ?? 0) + 1;
  const total = reviews.reduce((sum, { stars }) => sum + stars, 0);
  return {
    average: reviews.length ? Math.round((total / reviews.length) * 10) / 10 : 0,
    count: reviews.length,
    breakdown,
    reviews: [...reviews].sort((a, b) => b.at - a.at),
  };
}
