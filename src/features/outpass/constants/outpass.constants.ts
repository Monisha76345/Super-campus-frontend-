export const OUTPASS_STATUSES = [
  'PENDING',
  'APPROVED',
  'REJECTED',
  'ACTIVE',
  'COMPLETED',
  'CANCELLED',
  'OVERDUE',
] as const;

export const PASS_TYPES = ['OUTPASS', 'LEAVE'] as const;
export const REVIEW_DECISIONS = ['APPROVED', 'REJECTED'] as const;
export const GATE_SCAN_TYPES = ['EXIT', 'ENTRY'] as const;
export const ADMIN_OUTPASS_FILTERS = ['ALL', 'PENDING', 'APPROVED', 'REJECTED'] as const;

/** Outpasses must be back on campus before this hour (24h clock); later returns are LEAVE. */
export const OUTPASS_CURFEW_HOUR = 22;
/** Default return time suggested for a day outpass. */
export const DEFAULT_OUTPASS_RETURN = { hour: 21, minute: 30 } as const;
export const LATEST_OUTPASS_RETURN = { hour: 21, minute: 59 } as const;
export const DEFAULT_PICKER_TIME = { hour: 9, minute: 0 } as const;
export const REJECTION_PRESETS = ['Exams ongoing', 'Curfew hours active', 'Parent verification needed'] as const;
