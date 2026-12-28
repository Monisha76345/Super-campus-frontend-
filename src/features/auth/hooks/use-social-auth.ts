import * as AppleAuthentication from 'expo-apple-authentication';
import { useCallback, useRef, useState } from 'react';
import { Platform, TurboModuleRegistry } from 'react-native';

import { useAppAlert } from '@/components/ui';
import { authApi } from '@/features/auth/api/auth-api';
import { ALLOWED_GOOGLE_DOMAINS_HINT } from '@/features/auth/constants/auth.constants';
import { isAllowedCampusEmail } from '@/features/auth/schemas/auth.schema';
import { useAuthSession } from '@/features/auth/session/auth-session-provider';
import type { OtpDispatch, SocialProvider, UserSession } from '@/features/auth/types/auth.types';
import { useMutation } from '@/hooks/use-mutation';
import { errorMessage } from '@/lib/api/error-message';
import { publicEnv } from '@/lib/config/public-env';

type GoogleSignInModule = typeof import('@react-native-google-signin/google-signin');

type AppleSignInPayload = {
  identityToken: string;
  email?: string | null;
  fullName?: string | null;
};

function isNativeErrorMessage(err: unknown, fragment: string): boolean {
  return err instanceof Error && err.message.toLowerCase().includes(fragment.toLowerCase());
}

function formatAppleFullName(fullName: AppleAuthentication.AppleAuthenticationFullName | null): string | null {
  if (!fullName) return null;
  const parts = [fullName.givenName, fullName.middleName, fullName.familyName]
    .map((part) => part?.trim())
    .filter(Boolean);
  return parts.length ? parts.join(' ') : null;
}

function loadGoogleSignInModule(): GoogleSignInModule | null {
  if (Platform.OS === 'web') {
    return null;
  }
  // Check non-enforcing first so Expo Go or older native binaries do not crash on module evaluation.
  if (!TurboModuleRegistry.get('RNGoogleSignin')) {
    return null;
  }
  return require('@react-native-google-signin/google-signin') as GoogleSignInModule;
}

export function useSocialAuth() {
  const { signIn } = useAuthSession();
  const { showAlert } = useAppAlert();
  const googleConfiguredRef = useRef(false);

  const [loadingProvider, setLoadingProvider] = useState<SocialProvider | null>(null);
  const [socialError, setSocialError] = useState<string | null>(null);
  const [appleLinkToken, setAppleLinkToken] = useState<string | null>(null);

  const googleLogin = useMutation(authApi.loginWithGoogle, 'Could not sign in with Google');
  const appleLogin = useMutation(
    (payload: AppleSignInPayload) => authApi.loginWithApple(payload),
    'Could not sign in with Apple',
  );
  const appleOtpRequest = useMutation(
    (args: { linkToken: string; collegeEmail: string }) =>
      authApi.requestAppleLinkOtp(args.linkToken, args.collegeEmail),
    'Could not send the verification code',
  );
  const appleOtpVerify = useMutation(
    (args: { linkToken: string; collegeEmail: string; otp: string }) =>
      authApi.verifyAppleLink(args.linkToken, args.collegeEmail, args.otp),
    'Could not verify the code',
  );

  const ensureGoogleConfigured = useCallback(
    (googleModule: GoogleSignInModule): boolean => {
      const missingWeb = !publicEnv.googleWebClientId;
      const missingIos = Platform.OS === 'ios' && !publicEnv.googleIosClientId;

      if (missingWeb || missingIos) {
        const missingVars = [
          missingWeb ? 'EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID' : null,
          missingIos ? 'EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID' : null,
        ]
          .filter(Boolean)
          .join(' and ');

        const message = `Google Sign-In is not configured yet. Add ${missingVars} to .env and rebuild your dev client.`;
        setSocialError(message);
        showAlert('Google Sign-In Setup Needed', message, 'info');
        return false;
      }

      if (!googleConfiguredRef.current) {
        googleModule.GoogleSignin.configure({
          webClientId: publicEnv.googleWebClientId,
          ...(publicEnv.googleIosClientId ? { iosClientId: publicEnv.googleIosClientId } : {}),
          offlineAccess: false,
          scopes: ['email', 'profile'],
        });
        googleConfiguredRef.current = true;
      }

      return true;
    },
    [showAlert],
  );

  const signInWithGoogle = useCallback(
    async (rememberMe: boolean, onSuccess?: (user: UserSession) => void) => {
      if (loadingProvider) return;
      setSocialError(null);

      let googleModule: GoogleSignInModule | null = null;
      try {
        googleModule = loadGoogleSignInModule();
      } catch {
        googleModule = null;
      }

      if (!googleModule) {
        const nativeUnavailableMsg =
          Platform.OS === 'web'
            ? 'Google Sign-In is supported on the mobile app build.'
            : 'Google Sign-In needs a rebuilt native dev build (RNGoogleSignin is missing from this binary/Expo Go). Run npx expo run:ios or npx expo run:android.';
        setSocialError(nativeUnavailableMsg);
        showAlert('Development Build Required', nativeUnavailableMsg, 'info');
        return;
      }

      if (!ensureGoogleConfigured(googleModule)) {
        return;
      }

      const { GoogleSignin, isErrorWithCode, isSuccessResponse, statusCodes } = googleModule;

      setLoadingProvider('google');
      try {
        if (Platform.OS === 'android') {
          await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
        }

        const response = await GoogleSignin.signIn();
        if (!isSuccessResponse(response)) {
          return;
        }

        const email = response.data.user.email?.trim().toLowerCase() ?? '';
        if (!isAllowedCampusEmail(email)) {
          await GoogleSignin.signOut().catch(() => undefined);
          const restrictedMessage = `Only Google accounts ending with ${ALLOWED_GOOGLE_DOMAINS_HINT} are allowed.`;
          setSocialError(restrictedMessage);
          showAlert('College Account Required', restrictedMessage, 'error');
          return;
        }

        const idToken = response.data.idToken ?? (await GoogleSignin.getTokens()).idToken;
        if (!idToken) {
          await GoogleSignin.signOut().catch(() => undefined);
          const tokenMissingMessage = 'Google did not return an ID token. Check your Web Client ID configuration.';
          setSocialError(tokenMissingMessage);
          showAlert('Google Sign-In Error', tokenMissingMessage, 'error');
          return;
        }

        const session = await googleLogin.mutate(idToken);
        await signIn(session, rememberMe);
        onSuccess?.(session);
      } catch (err) {
        if (isErrorWithCode(err)) {
          if (err.code === statusCodes.SIGN_IN_CANCELLED) {
            return;
          }
          if (err.code === statusCodes.IN_PROGRESS) {
            return;
          }
          if (err.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
            const msg = 'Google Play Services is not available or needs updating on this device.';
            setSocialError(msg);
            showAlert('Google Play Services Required', msg, 'error');
            return;
          }
        }

        if (isNativeErrorMessage(err, 'RNGoogleSignin') || isNativeErrorMessage(err, 'TurboModule')) {
          const devBuildMsg =
            'Native Google Sign-In requires a custom development build (not Expo Go).';
          setSocialError(devBuildMsg);
          showAlert('Development Build Required', devBuildMsg, 'info');
          return;
        }

        await GoogleSignin.signOut().catch(() => undefined);
        const message = errorMessage(err, 'Could not sign in with Google');
        setSocialError(message);
        showAlert('Google Sign-In Failed', message, 'error');
      } finally {
        setLoadingProvider(null);
      }
    },
    [ensureGoogleConfigured, googleLogin, loadingProvider, showAlert, signIn],
  );

  const signInWithApple = useCallback(
    async (rememberMe: boolean, onSuccess?: (user: UserSession) => void) => {
      if (loadingProvider) return;
      setSocialError(null);

      if (Platform.OS !== 'ios') {
        showAlert('iOS Only', 'Sign in with Apple is only available on Apple devices.', 'info');
        return;
      }

      setLoadingProvider('apple');
      try {
        const available = await AppleAuthentication.isAvailableAsync();
        if (!available) {
          const unavailableMsg = 'Sign in with Apple is not available on this iOS device or OS version.';
          setSocialError(unavailableMsg);
          showAlert('Apple Sign-In Unavailable', unavailableMsg, 'info');
          return;
        }

        const credential = await AppleAuthentication.signInAsync({
          requestedScopes: [
            AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
            AppleAuthentication.AppleAuthenticationScope.EMAIL,
          ],
        });

        if (!credential.identityToken) {
          const missingTokenMsg = 'Apple did not return a valid identity token. Please try again.';
          setSocialError(missingTokenMsg);
          showAlert('Apple Sign-In Failed', missingTokenMsg, 'error');
          return;
        }

        const result = await appleLogin.mutate({
          identityToken: credential.identityToken,
          email: credential.email,
          fullName: formatAppleFullName(credential.fullName),
        });

        if (result.linked) {
          await signIn(result.session, rememberMe);
          onSuccess?.(result.session);
          return;
        }

        setAppleLinkToken(result.linkToken);
      } catch (err) {
        if (
          typeof err === 'object' &&
          err !== null &&
          'code' in err &&
          (err as { code?: string }).code === 'ERR_REQUEST_CANCELED'
        ) {
          return;
        }

        const message = errorMessage(err, 'Could not sign in with Apple');
        setSocialError(message);
        showAlert('Apple Sign-In Failed', message, 'error');
      } finally {
        setLoadingProvider(null);
      }
    },
    [appleLogin, loadingProvider, showAlert, signIn],
  );

  const requestAppleLinkCode = useCallback(
    async (collegeEmail: string): Promise<OtpDispatch> => {
      if (!appleLinkToken) {
        throw new Error('Your Apple sign-in link session expired. Please tap Apple Sign-In again.');
      }
      return await appleOtpRequest.mutate({
        linkToken: appleLinkToken,
        collegeEmail,
      });
    },
    [appleLinkToken, appleOtpRequest],
  );

  const verifyAppleLinkCode = useCallback(
    async (
      collegeEmail: string,
      otp: string,
      rememberMe: boolean,
      onSuccess?: (user: UserSession) => void,
    ): Promise<void> => {
      if (!appleLinkToken) {
        throw new Error('Your Apple sign-in link session expired. Please tap Apple Sign-In again.');
      }
      const session = await appleOtpVerify.mutate({
        linkToken: appleLinkToken,
        collegeEmail,
        otp,
      });
      setAppleLinkToken(null);
      await signIn(session, rememberMe);
      onSuccess?.(session);
    },
    [appleLinkToken, appleOtpVerify, signIn],
  );

  const dismissAppleLink = useCallback(() => {
    setAppleLinkToken(null);
  }, []);

  return {
    loadingProvider,
    socialError,
    clearSocialError: () => setSocialError(null),
    signInWithGoogle,
    signInWithApple,
    isAppleLinkVisible: Boolean(appleLinkToken),
    isAppleLinkPending: appleOtpRequest.isPending || appleOtpVerify.isPending,
    requestAppleLinkCode,
    verifyAppleLinkCode,
    dismissAppleLink,
  };
}
