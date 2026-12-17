/// <reference types="vite-plugin-pwa/react" />

/** Set in vite.config.ts when the app is built. */
declare const __APP_VERSION__: string
declare const __APP_BUILD_SHA__: string
declare const __APP_BUILD_DATE__: string

interface ImportMetaEnv {
  /** Address of the tutor backend, for example https://my-tutor.onrender.com. Not a secret. */
  readonly VITE_API_URL?: string
}
