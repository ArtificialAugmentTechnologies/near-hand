import { fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import CustomerHome from '@/app/customer/(tabs)/home';
import { Providers, setUpRoadside } from '@/test-utils/roadside';

// One test per file: after a search, the next test in the same file can't render the home
// screen again (expo-router keeps state between tests). Typing twice works in the app itself.

jest.mock('@gorhom/bottom-sheet', () => require('@gorhom/bottom-sheet/mock'));
jest.setTimeout(30_000);
setUpRoadside();

const routes = { 'customer/home': CustomerHome };
const typeInSearch = (text: string) =>
  fireEvent.changeText(screen.getByLabelText('Search services and shops'), text);

describe('home search', () => {
  it('narrows services and shops to what was typed', async () => {
    await renderRouter(routes, { initialUrl: '/customer/home', wrapper: Providers });
    await screen.findAllByText('Puncture');
    typeInSearch('air');
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: /^Tyre change, from ₹/ })).toBeNull(),
    );
    expect(screen.getByRole('button', { name: /^Air fill, from ₹/ })).toBeTruthy();
    expect(screen.getByText('Shops')).toBeTruthy();
  });
});
