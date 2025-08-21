'use client';

import ReduxProvider from 'src/redux/appProvider';
import { I18nProvider } from 'src/locales/i18n-provider';
import { AuthProvider as JwtAuthProvider } from 'src/auth/context/jwt';
import { AuthProvider as Auth0AuthProvider } from 'src/auth/context/auth0';
import { AuthProvider as AmplifyAuthProvider } from 'src/auth/context/amplify';
import { AuthProvider as SupabaseAuthProvider } from 'src/auth/context/supabase';
import { AuthProvider as FirebaseAuthProvider } from 'src/auth/context/firebase';
import { SettingsProvider, defaultSettings } from 'src/components/settings';
import { LocalizationProvider } from 'src/locales';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter';
import { themeConfig, ThemeProvider } from 'src/theme';
import { MotionLazy } from 'src/components/animate/motion-lazy';
import { CheckoutProvider } from 'src/sections/checkout/context';
import { Snackbar } from 'src/components/snackbar';
import { ProgressBar } from 'src/components/progress-bar';
import { SettingsDrawer } from 'src/components/settings';
import { CONFIG } from 'src/global-config';

const AuthProvider =
    (CONFIG.auth.method === 'amplify' && AmplifyAuthProvider) ||
    (CONFIG.auth.method === 'firebase' && FirebaseAuthProvider) ||
    (CONFIG.auth.method === 'supabase' && SupabaseAuthProvider) ||
    (CONFIG.auth.method === 'auth0' && Auth0AuthProvider) ||
    JwtAuthProvider;

export default function Providers({ children, appConfig }: { children: React.ReactNode; appConfig: any }) {
    return (
        <ReduxProvider>
            <I18nProvider lang={appConfig.i18nLang}>
                <AuthProvider>
                    <SettingsProvider
                        defaultSettings={defaultSettings}
                        cookieSettings={appConfig.cookieSettings}
                    >
                        <LocalizationProvider>
                            <AppRouterCacheProvider options={{ key: 'css' }}>
                                <ThemeProvider
                                    modeStorageKey={themeConfig.modeStorageKey}
                                    defaultMode={
                                        themeConfig.enableSystemMode ? 'system' : themeConfig.defaultMode
                                    }
                                >
                                    <MotionLazy>
                                        <CheckoutProvider>
                                            <Snackbar />
                                            <ProgressBar />
                                            <SettingsDrawer defaultSettings={defaultSettings} />
                                            {children}
                                        </CheckoutProvider>
                                    </MotionLazy>
                                </ThemeProvider>
                            </AppRouterCacheProvider>
                        </LocalizationProvider>
                    </SettingsProvider>
                </AuthProvider>
            </I18nProvider>
        </ReduxProvider>
    );
} 