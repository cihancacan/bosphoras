import { isNuiteeBookingLive } from './nuiteeLaunch';

/** Keep the feature and its rate endpoint aligned with the existing booking launch. */
export function isBosAlgoSelectEnabled() {
  return process.env.BOSALGO_SELECT_DISABLED !== 'true' && isNuiteeBookingLive();
}
