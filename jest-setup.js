import '@testing-library/jest-native/extend-expect';

process.env.EXPO_PUBLIC_LONGA_API_URL =
  process.env.EXPO_PUBLIC_LONGA_API_URL || 'https://api.example.com';

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
  SafeAreaProvider: ({ children }) => children,
  SafeAreaView: ({ children }) => children,
}));

jest.mock('@/components/atoms/icon/material-icons-sharp', () => {
  const { View } = require('react-native');
  return View;
});

jest.mock('@expo/vector-icons/MaterialCommunityIcons', () => {
  const { View } = require('react-native');
  return View;
});

jest.mock('posthog-react-native', () => ({
  PostHogProvider: ({ children }) => children,
  usePostHog: () => null,
  default: jest.fn(),
}));

jest.mock('@sentry/react-native', () => ({
  init: jest.fn(),
  setTag: jest.fn(),
}));

jest.mock('@react-native-community/datetimepicker', () => {
  const { View } = require('react-native');
  return { __esModule: true, default: View };
});

jest.mock('react-native-reanimated', () => {
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: {
      View,
      createAnimatedComponent: (Comp) => Comp,
    },
    useSharedValue: (init) => ({ value: init }),
    useAnimatedStyle: (cb) => ({}),
    withSpring: (val) => val,
    withTiming: (val, opts, cb) => {
      if (typeof cb === 'function') cb();
      return val;
    },
    withRepeat: (val) => val,
    withSequence: (...args) => args[0],
    interpolate: (val, input, output) => output[input.indexOf(val)],
    FadeIn: { duration: () => ({}) },
    FadeOut: { duration: () => ({}) },
    runOnJS: (fn) => fn,
    Easing: {
      ease: 'ease',
      inOut: (e) => e,
    },
  };
});

jest.mock('react-content-loader/native', () => {
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: View,
    Rect: View,
    Circle: View,
    Path: View,
  };
});

const mockRouterPush = jest.fn();
const mockRouterBack = jest.fn();
const mockRouterReplace = jest.fn();

jest.mock('expo-notifications', () => ({
  requestPermissionsAsync: jest.fn().mockResolvedValue({ status: 'granted' }),
  getPermissionsAsync: jest.fn().mockResolvedValue({ status: 'granted' }),
}));

jest.mock('@react-native-community/netinfo', () => ({
  addEventListener: jest.fn(() => jest.fn()),
  fetch: jest.fn().mockResolvedValue({ isConnected: true }),
}));

jest.mock('expo-router', () => ({
  useRouter: () => ({
    back: mockRouterBack,
    push: mockRouterPush,
    replace: mockRouterReplace,
  }),
  useFocusEffect: (cb) => cb?.(),
  useLocalSearchParams: () => ({}),
  router: { push: jest.fn(), back: jest.fn(), replace: jest.fn() },
  useSegments: () => [],
  usePathname: () => '/',
}));
