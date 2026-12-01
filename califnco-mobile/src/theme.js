import React, { createContext, useContext, useState } from 'react';

export const LIGHT_COLORS = {
  navy: '#0B2240',
  navyDark: '#081A33',
  navyCard: '#0B2A4A',
  teal: '#0E7490',
  tealDark: '#0F766E',
  cyan: '#5CE1E6',
  cyanBright: '#67E8F9',
  cyanSoft: '#ECFEFF',
  mintBg: '#D7F3EA',
  mintLight: '#ECFDF5',
  blueSoft: '#EFF6FF',
  blueBorder: '#BFDBFE',
  bg: '#F8FAFC',
  white: '#FFFFFF',
  card: '#FFFFFF',
  text: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
  textLight: '#94A3B8',
  border: '#E2E8F0',
  borderSoft: '#F1F5F9',
  success: '#10B981',
  successBg: '#D1FAE5',
  warning: '#F59E0B',
  danger: '#EF4444'
};

export const DARK_COLORS = {
  ...LIGHT_COLORS,
  navy: '#38BDF8',
  navyDark: '#020617',
  navyCard: '#0F172A',
  teal: '#22D3EE',
  tealDark: '#2DD4BF',
  cyanSoft: '#083344',
  mintBg: '#064E3B',
  mintLight: '#064E3B',
  blueSoft: '#1E293B',
  blueBorder: '#334155',
  bg: '#020617',
  white: '#0F172A',
  card: '#0F172A',
  text: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  textLight: '#64748B',
  border: '#1E293B',
  borderSoft: '#1E293B',
  successBg: '#064E3B'
};

export const COLORS = LIGHT_COLORS;

const ThemeContext = createContext({
  isDark: false,
  colors: LIGHT_COLORS,
  toggleTheme: () => {}
});

export function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(false);
  const colors = isDark ? DARK_COLORS : LIGHT_COLORS;
  const toggleTheme = () => setIsDark((prev) => !prev);
  return (
    <ThemeContext.Provider value={{ isDark, colors, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

export const RAZORPAY_TEST_CONFIG = {
  keyId: 'rzp_test_AquaPure14999',
  merchantName: 'AquaPure by Califnco',
  currency: 'INR',
  themeColor: '#0B2240',
  testUpiId: 'success@razorpay'
};

export const NOTIFICATION_KEYS = {
  emailjsServiceId: process.env.EXPO_PUBLIC_EMAILJS_SERVICE_ID || '',
  emailjsTemplateId: process.env.EXPO_PUBLIC_EMAILJS_TEMPLATE_ID || '',
  emailjsPublicKey: process.env.EXPO_PUBLIC_EMAILJS_PUBLIC_KEY || '',
  textbeeApiKey: process.env.EXPO_PUBLIC_TEXTBEE_API_KEY || '',
  textbeeDeviceId: process.env.EXPO_PUBLIC_TEXTBEE_DEVICE_ID || ''
};
