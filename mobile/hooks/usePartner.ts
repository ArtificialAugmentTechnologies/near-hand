import { isActive, type PaymentMethod } from '@app/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { showToast } from '@/components/ui';
import { partnerApi } from '@/services/api';
import { errorCode } from '@/services/errors';
import { useSession } from '@/store/session';

const useUserId = () => useSession((state) => state.user?.id ?? '');

export function usePartnerSummary() {
  const userId = useUserId();
  return useQuery({
    queryKey: ['partner', userId, 'summary'],
    queryFn: () => partnerApi.summary(userId),
  });
}

export function usePartnerJobs() {
  const userId = useUserId();
  const { data: summary } = usePartnerSummary();
  return useQuery({
    queryKey: ['partner', userId, 'jobs'],
    queryFn: () => partnerApi.jobs(userId),
    // Online, or answering one: check for new call-outs and expiry.
    refetchInterval: ({ state }) =>
      summary?.online || state.data?.some(({ status }) => isActive(status)) ? 3000 : false,
  });
}

/** One job, from the same cache as the list. */
export function usePartnerJob(jobId: string) {
  const query = usePartnerJobs();
  return { ...query, job: query.data?.find(({ id }) => id === jobId) };
}

function usePartnerMutation<Input, Output>(run: (userId: string, input: Input) => Promise<Output>) {
  const { t } = useTranslation();
  const client = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: (input: Input) => run(userId, input),
    onError: (error) => showToast(t(`apiErrors.${errorCode(error)}`), 'error'),
    onSettled: () => client.invalidateQueries({ queryKey: ['partner', userId] }),
  });
}

export const useSetOnline = () =>
  usePartnerMutation((userId, online: boolean) => partnerApi.setOnline(userId, online));
export const useRespondToJob = (jobId: string) =>
  usePartnerMutation((userId, accept: boolean) => partnerApi.respond(userId, jobId, accept));
export const useAdvanceJob = (jobId: string) =>
  usePartnerMutation((userId, _: void) => partnerApi.advance(userId, jobId));
export const useSettleJob = (jobId: string) =>
  usePartnerMutation((userId, method: PaymentMethod) => partnerApi.settle(userId, jobId, method));
