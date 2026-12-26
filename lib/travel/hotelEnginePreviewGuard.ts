export function hotelEnginePreviewEnabled() {
  return process.env.VERCEL_ENV === 'preview' && ['preview-hotel-engine','preview-club-ux-20261225'].includes(process.env.VERCEL_GIT_COMMIT_REF || '') && process.env.HOTEL_ENGINE_PREVIEW_DISABLED !== 'true';
}


