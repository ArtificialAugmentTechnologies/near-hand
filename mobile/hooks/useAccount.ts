import type { Role } from '@app/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { showToast } from '@/components/ui';
import { accountApi } from '@/services/api';
import { errorCode } from '@/services/errors';
import { useSession } from '@/store/session';

/** Everything here belongs to the role on screen: a worker's inbox is not their shop's. */
function useWho() {
  const userId = useSession((state) => state.user?.id ?? '');
  const role = useSession((state) => state.activeRole) ?? ('worker' satisfies Role);
  return { userId, role, key: ['account', userId, role] as const };
}

export function useConversations() {
  const { userId, role, key } = useWho();
  return useQuery({
    queryKey: [...key, 'conversations'],
    queryFn: () => accountApi.conversations(userId, role),
    refetchInterval: 5000,
  });
}

export function useMessages(conversationId: string) {
  const { userId, role, key } = useWho();
  return useQuery({
    queryKey: [...key, 'messages', conversationId],
    queryFn: () => accountApi.messages(userId, role, conversationId),
    // Often enough that a demo reply shows up a moment after it is due.
    refetchInterval: 1500,
  });
}

export function useNotifications() {
  const { userId, role, key } = useWho();
  return useQuery({
    queryKey: [...key, 'notifications'],
    queryFn: () => accountApi.notifications(userId, role),
    refetchInterval: 10_000,
  });
}

export function useUnreadCount() {
  const { data } = useNotifications();
  return data?.filter(({ read }) => !read).length ?? 0;
}

export function useWallet() {
  const { userId, role, key } = useWho();
  return useQuery({ queryKey: [...key, 'wallet'], queryFn: () => accountApi.wallet(userId, role) });
}

export function useReviews() {
  const { userId, role, key } = useWho();
  return useQuery({
    queryKey: [...key, 'reviews'],
    queryFn: () => accountApi.reviews(userId, role),
  });
}

export function useReferral() {
  const { userId } = useWho();
  return useQuery({
    queryKey: ['account', userId, 'referral'],
    queryFn: () => accountApi.referral(userId),
  });
}

function useAccountMutation<Input, Output>(
  run: (who: { userId: string; role: Role }, input: Input) => Promise<Output>,
  { quiet = false } = {},
) {
  const { t } = useTranslation();
  const client = useQueryClient();
  const { userId, role, key } = useWho();
  return useMutation({
    mutationFn: (input: Input) => run({ userId, role }, input),
    onError: quiet ? undefined : (error) => showToast(t(`apiErrors.${errorCode(error)}`), 'error'),
    onSettled: () => client.invalidateQueries({ queryKey: key }),
  });
}

export const useSendMessage = (conversationId: string) =>
  useAccountMutation(({ userId, role }, text: string) =>
    accountApi.send(userId, role, conversationId, text),
  );

export const useMarkChatRead = (conversationId: string) =>
  useAccountMutation(
    ({ userId, role }, _: void) => accountApi.markRead(userId, role, conversationId),
    { quiet: true },
  );

export const useOpenSupport = () =>
  useAccountMutation(({ userId, role }, _: void) => accountApi.supportChat(userId, role));

export const useReadNotifications = () =>
  useAccountMutation(({ userId, role }, _: void) => accountApi.readNotifications(userId, role), {
    quiet: true,
  });

export const useWithdraw = () =>
  useAccountMutation(({ userId, role }, amount: number) =>
    accountApi.withdraw(userId, role, amount),
  );

export const useTopUp = () =>
  useAccountMutation(({ userId, role }, amount: number) => accountApi.topUp(userId, role, amount));

/** Deletes everything, then signs out. */
export function useDeleteAccount() {
  const { t } = useTranslation();
  const client = useQueryClient();
  const userId = useSession((state) => state.user?.id ?? '');
  const signOut = useSession((state) => state.signOut);
  return useMutation({
    mutationFn: async () => {
      await accountApi.deleteAccount(userId);
      await signOut();
    },
    onSuccess: () => client.clear(),
    onError: (error) => showToast(t(`apiErrors.${errorCode(error)}`), 'error'),
  });
}
