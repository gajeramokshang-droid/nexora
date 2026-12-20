/**
 * Monorepo root App.js
 *
 * node_modules/expo/AppEntry.js (hoisted to monorepo root) resolves
 * "../../App" relative to its own path, landing here.
 *
 * We re-export expo-router's entry using require.resolve so Node finds
 * expo-router from apps/mobile/node_modules regardless of CWD.
 */
import './apps/mobile/node_modules/expo-router/entry';
