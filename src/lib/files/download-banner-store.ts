export type DownloadBannerVariant = 'progress' | 'complete';

export type DownloadBannerState = {
  variant: DownloadBannerVariant;
  fileName: string;
  /** 0–100; `null` when the server does not send a file size. */
  percent: number | null;
  /** Local file to open when the completed banner is tapped. */
  fileUri?: string;
  mimeType?: string;
};

type DownloadBannerListener = (state: DownloadBannerState | null) => void;

const COMPLETE_BANNER_VISIBLE_MS = 12_000;

const listeners = new Set<DownloadBannerListener>();
let current: DownloadBannerState | null = null;
let hideTimer: ReturnType<typeof setTimeout> | null = null;

function publish(state: DownloadBannerState | null) {
  current = state;
  listeners.forEach((listener) => listener(state));
}

function clearHideTimer() {
  if (hideTimer) {
    clearTimeout(hideTimer);
    hideTimer = null;
  }
}

/** Several hosts may listen: native modals cover the root host, so screens inside a `Modal` mount their own. */
export function subscribeDownloadBanner(listener: DownloadBannerListener): () => void {
  listeners.add(listener);
  listener(current);
  return () => {
    listeners.delete(listener);
  };
}

export function showDownloadBanner(state: DownloadBannerState) {
  clearHideTimer();
  publish(state);
  if (state.variant === 'complete') {
    hideTimer = setTimeout(hideDownloadBanner, COMPLETE_BANNER_VISIBLE_MS);
  }
}

export function hideDownloadBanner() {
  clearHideTimer();
  publish(null);
}
