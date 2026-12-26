import { fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import CustomerHome from '@/app/customer/(tabs)/home';
import RequestService from '@/app/customer/request';
import Track from '@/app/customer/track/[id]';
import Requests from '@/app/partner/(tabs)/requests';
import Incoming from '@/app/partner/incoming/[id]';
import PartnerJob from '@/app/partner/job/[id]';
import { mockCustomerApi, STAGE_MS } from '@/services/mock/customer';
import { FIRST_REQUEST_MS, mockPartnerApi } from '@/services/mock/partner';
import { useSession } from '@/store/session';
import { advance, Providers, setUpRoadside, USER } from '@/test-utils/roadside';

// Sending a request from the form lives in requestFlow.test.tsx: its navigation leaves
// expo-router's global state behind, which would leak into the tests after it.

jest.mock('@gorhom/bottom-sheet', () => require('@gorhom/bottom-sheet/mock'));
jest.setTimeout(30_000);
setUpRoadside();

const customerRoutes = {
  'customer/home': CustomerHome,
  'customer/request': RequestService,
  'customer/track/[id]': Track,
};

async function placeRequest() {
  const [vehicle] = await mockCustomerApi.vehicles(USER);
  return mockCustomerApi.request(USER, {
    serviceTypeId: 'air_fill',
    vehicleId: vehicle?.id ?? '',
    localityId: 'fairlands',
    landmark: 'Opposite the post office',
  });
}

describe('rider screens', () => {
  it('home offers every service and the nearest shops', async () => {
    await renderRouter(customerRoutes, { initialUrl: '/customer/home', wrapper: Providers });
    expect(await screen.findByText('Shops near you')).toBeTruthy();
    expect(screen.getByRole('button', { name: /^Tubeless puncture, from ₹/ })).toBeTruthy();
    // Three nearby shops, each priced by its puncture fix rather than its cheapest air fill.
    expect(await screen.findAllByText('Puncture')).toHaveLength(3);
  });

  it('shows the mechanic on the way', async () => {
    const request = await placeRequest();
    advance(STAGE_MS.accepted + STAGE_MS.onTheWay + 1000);
    await renderRouter(customerRoutes, {
      initialUrl: `/customer/track/${request.id}`,
      wrapper: Providers,
    });
    expect(await screen.findByText(/is on the way$/)).toBeTruthy();
    expect(screen.getByText(/^About \d+ min away$/)).toBeTruthy();
    // The sheet mock always renders its contents, so the sheet's own button counts too.
    expect(screen.getAllByRole('button', { name: 'Cancel request' }).length).toBeGreaterThan(0);
  });

  it('asks for payment once the job is done', async () => {
    const request = await placeRequest();
    advance(Object.values(STAGE_MS).reduce((sum, ms) => sum + ms, 0));
    await renderRouter(customerRoutes, {
      initialUrl: `/customer/track/${request.id}`,
      wrapper: Providers,
    });
    expect(await screen.findByText('All done!')).toBeTruthy();
    const total = request.price + request.visitFee;
    expect(screen.getByRole('button', { name: `Pay ₹${total}` })).toBeTruthy();
  });
});

describe('shop screens', () => {
  const partnerRoutes = {
    'partner/requests': Requests,
    'partner/incoming/[id]': Incoming,
    'partner/job/[id]': PartnerJob,
  };
  beforeEach(() => useSession.setState({ activeRole: 'partner' }));

  it('starts offline, with the switch to go online', async () => {
    await renderRouter(partnerRoutes, { initialUrl: '/partner/requests', wrapper: Providers });
    expect(await screen.findByText("You're offline")).toBeTruthy();
    expect(screen.getByText('Recent jobs')).toBeTruthy();
  });

  it('accepts a call-out and moves it on a step', async () => {
    await mockPartnerApi.setOnline(USER, true);
    advance(FIRST_REQUEST_MS);
    const [job] = await mockPartnerApi.jobs(USER);
    const router = await renderRouter(partnerRoutes, {
      initialUrl: `/partner/incoming/${job?.id}`,
      wrapper: Providers,
    });
    expect(await screen.findByText(/^\d+ s to answer$/)).toBeTruthy();
    fireEvent.press(screen.getByRole('button', { name: 'Accept' }));
    await waitFor(() => expect(router.getPathname()).toBe(`/partner/job/${job?.id}`));
    fireEvent.press(await screen.findByRole('button', { name: 'Start trip' }));
    expect(await screen.findByRole('button', { name: "I've arrived" })).toBeTruthy();
  });
});
