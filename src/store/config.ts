const env = import.meta.env

/** Firebase web keys from .env.local. Undefined means "store data in this browser". */
export const firebaseConfig =
  env.VITE_FIREBASE_API_KEY && env.VITE_FIREBASE_PROJECT_ID
    ? {
        apiKey: env.VITE_FIREBASE_API_KEY as string,
        projectId: env.VITE_FIREBASE_PROJECT_ID as string,
        authDomain: env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
        appId: env.VITE_FIREBASE_APP_ID as string | undefined,
      }
    : undefined

export const useEmulator = env.VITE_FIREBASE_EMULATOR === '1'

/** Address printed in QR codes. Set VITE_PUBLIC_URL when managing tables from localhost. */
export const publicUrl = ((env.VITE_PUBLIC_URL as string | undefined) || window.location.origin).replace(/\/+$/, '')
