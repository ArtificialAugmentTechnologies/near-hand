import { Redirect } from 'expo-router';

/** Holds the centre button's place in the tab bar, which opens the request itself. */
export default function Help() {
  return <Redirect href="/customer/request" />;
}
