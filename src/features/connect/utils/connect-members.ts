import type { ConnectMember, IncomingConnectionRequest } from '@/features/connect/types/connect.types';

export const titleCaseRole = (role: string) =>
  role ? role.charAt(0).toUpperCase() + role.slice(1).toLowerCase() : '';

/** Requests carry enough of the requester to open their profile before it loads. */
export const requestToMember = (request: IncomingConnectionRequest): ConnectMember => ({
  userId: request.requesterUserId,
  fullName: request.fullName,
  role: request.role,
  batch: request.batch,
  department: request.department,
  initials: request.initials,
  photoKey: request.photoKey,
  usn: null,
  program: request.program,
  handle: request.handle,
  connectionId: request.connectionId,
  connectionStatus: 'INCOMING_REQUEST',
});

export function matchesMemberQuery(member: ConnectMember, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return [member.fullName, member.department, member.handle].some((field) => field?.toLowerCase().includes(needle));
}
