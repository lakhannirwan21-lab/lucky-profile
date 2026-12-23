/// <reference types="next" />
/// <reference types="next/image-types/global" />

interface ImportMetaEnv {
  /**
   * Owner PIN for the /lucky console.
   * Documented in .env.example. Keep the value out of git (.env is ignored).
   */
  readonly VITE_OWNER_PIN?: string;
}
