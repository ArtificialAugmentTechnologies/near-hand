import type {
  AccountApi,
  AuthApi,
  BusinessApi,
  CustomerApi,
  JobsApi,
  PartnerApi,
} from '@app/shared';
import { USE_MOCK_API } from '@/config/app';
import { mockAccountApi } from './mock/account';
import { mockAuthApi } from './mock/auth';
import { mockBusinessApi } from './mock/business';
import { mockCustomerApi } from './mock/customer';
import { mockJobsApi } from './mock/jobs';
import { mockPartnerApi } from './mock/partner';

if (!USE_MOCK_API) {
  throw new Error('The real API arrives in Phase 7. Set EXPO_PUBLIC_USE_MOCK_API=true until then.');
}

/** Screens import from here only, so swapping the mock for the backend touches just this file. */
export const authApi: AuthApi = mockAuthApi;
export const jobsApi: JobsApi = mockJobsApi;
export const businessApi: BusinessApi = mockBusinessApi;
export const customerApi: CustomerApi = mockCustomerApi;
export const partnerApi: PartnerApi = mockPartnerApi;
export const accountApi: AccountApi = mockAccountApi;
