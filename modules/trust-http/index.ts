import { requireOptionalNativeModule } from 'expo';

type Native = {
  request(url: string, method: string, headers: Record<string, string>, body: string | null, timeoutSeconds: number):
    Promise<{ status: number; body: string }>;
};

// null when running in Expo Go (the native piece is only in a dev build).
export const TrustHttp = requireOptionalNativeModule<Native>('TrustHttp');
