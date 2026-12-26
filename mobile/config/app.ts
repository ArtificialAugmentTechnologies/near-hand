import identity from './identity.json';

/** The one place the app's name lives. Rename it in `identity.json`. */
export const APP_NAME = identity.appName;
export const APP_SCHEME = identity.scheme;

/** Screens run on local dummy data until the backend exists (Phase 7). */
export const USE_MOCK_API = process.env.EXPO_PUBLIC_USE_MOCK_API !== 'false';

/**
 * Invented shops, prices and ratings are on screen. Screens then show a "Demo" label, so no one
 * mistakes example reviews for real ones. Always on while the mock API is in use.
 */
export const DEMO_MODE = USE_MOCK_API || process.env.EXPO_PUBLIC_DEMO_MODE === 'true';
