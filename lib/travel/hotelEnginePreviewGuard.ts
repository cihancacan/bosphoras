export function hotelEnginePreviewEnabled() {
  return process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_GIT_COMMIT_REF === 'preview-hotel-engine' && process.env.HOTEL_ENGINE_PREVIEW_DISABLED !== 'true';
}

