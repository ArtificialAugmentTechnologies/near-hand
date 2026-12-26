import {
  isActive,
  type PaymentMethod,
  type ServiceRequestDraft,
  type VehicleInput,
} from '@app/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { showToast } from '@/components/ui';
import { customerApi } from '@/services/api';
import { errorCode } from '@/services/errors';
import { useSession } from '@/store/session';

const useUserId = () => useSession((state) => state.user?.id ?? '');

/** Every shop, nearest first from `localityId`; defaults to the rider's own area. */
export function useShops(localityId?: string) {
  const userId = useUserId();
  const home = useSession((state) => state.user?.profiles.customer?.localityId ?? '');
  const from = localityId ?? home;
  return useQuery({
    queryKey: ['customer', userId, 'shops', from],
    queryFn: () => customerApi.shops(userId, from),
    enabled: from !== '',
    placeholderData: (previous) => previous,
  });
}

/** One shop, from the same cache as the list. */
export function useShop(shopId: string, localityId?: string) {
  const query = useShops(localityId);
  return { ...query, shop: query.data?.find(({ id }) => id === shopId) };
}

export function useRequests() {
  const userId = useUserId();
  return useQuery({
    queryKey: ['customer', userId, 'requests'],
    queryFn: () => customerApi.requests(userId),
    // While a mechanic is on the job, keep the tracking screen moving.
    refetchInterval: ({ state }) =>
      state.data?.some(({ status }) => isActive(status)) ? 2000 : false,
  });
}

/** One request, from the same cache as the list so both always agree. */
export function useRequest(requestId: string) {
  const query = useRequests();
  return { ...query, request: query.data?.find(({ id }) => id === requestId) };
}

/** The call-out in progress, if there is one. */
export function useActiveRequest() {
  const query = useRequests();
  return query.data?.find(({ status }) => isActive(status));
}

export function useVehicles() {
  const userId = useUserId();
  return useQuery({
    queryKey: ['customer', userId, 'vehicles'],
    queryFn: () => customerApi.vehicles(userId),
  });
}

function useCustomerMutation<Input, Output>(
  run: (userId: string, input: Input) => Promise<Output>,
  { quiet = false }: { quiet?: boolean } = {},
) {
  const { t } = useTranslation();
  const client = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: (input: Input) => run(userId, input),
    onError: (error) => {
      if (!quiet) showToast(t(`apiErrors.${errorCode(error)}`), 'error');
    },
    onSettled: () => client.invalidateQueries({ queryKey: ['customer', userId] }),
  });
}

/** Quiet, because the request screen explains "no mechanic" in place rather than in a toast. */
export const useRequestService = () =>
  useCustomerMutation((userId, draft: ServiceRequestDraft) => customerApi.request(userId, draft), {
    quiet: true,
  });
export const useCancelRequest = (requestId: string) =>
  useCustomerMutation((userId, _: void) => customerApi.cancel(userId, requestId));
export const usePayRequest = (requestId: string) =>
  useCustomerMutation((userId, method: PaymentMethod) =>
    customerApi.pay(userId, requestId, method),
  );
export const useRateMechanic = (requestId: string) =>
  useCustomerMutation((userId, stars: number) => customerApi.rate(userId, requestId, stars));
export const useAddVehicle = () =>
  useCustomerMutation((userId, vehicle: VehicleInput) => customerApi.addVehicle(userId, vehicle));
export const useRemoveVehicle = () =>
  useCustomerMutation((userId, vehicleId: string) => customerApi.removeVehicle(userId, vehicleId));
