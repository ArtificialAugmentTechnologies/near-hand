import { fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import RequestService from '@/app/customer/request';
import Track from '@/app/customer/track/[id]';
import { Providers, setUpRoadside } from '@/test-utils/roadside';

// Kept to one test per file: navigating from the form leaves expo-router's global state behind.

jest.mock('@gorhom/bottom-sheet', () => require('@gorhom/bottom-sheet/mock'));
jest.setTimeout(30_000);
setUpRoadside();

it('sends a request and lands on tracking', async () => {
  const router = await renderRouter(
    { 'customer/request': RequestService, 'customer/track/[id]': Track },
    { initialUrl: '/customer/request?service=air_fill', wrapper: Providers },
  );
  expect(await screen.findByText(/is closest, about \d+ min away/)).toBeTruthy();
  fireEvent.changeText(screen.getByLabelText('Landmark'), 'Opposite the post office');
  fireEvent.press(screen.getByRole('button', { name: 'Find a mechanic' }));
  await waitFor(() => expect(router.getPathname()).toMatch(/^\/customer\/track\/r\d+$/));
  expect(await screen.findByText('Finding a mechanic')).toBeTruthy();
});
