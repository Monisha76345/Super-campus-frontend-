export enum OutpassStatus {
  Pending = 'PENDING',
  Approved = 'APPROVED',
  Rejected = 'REJECTED',
  Active = 'ACTIVE',
  Completed = 'COMPLETED',
  Cancelled = 'CANCELLED',
  Overdue = 'OVERDUE',
}

export enum PassType {
  Outpass = 'OUTPASS',
  Leave = 'LEAVE',
}

export enum GateScanAction {
  Exit = 'EXIT',
  Entry = 'ENTRY',
}
