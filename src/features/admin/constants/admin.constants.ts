/** Column headers shown in the UI (template itself is empty Excel like CDRMS). */
export const DIRECTORY_TEMPLATE_HEADERS =
  'usn,fullName,collegeEmail,password,department,batch,program,hostelite,role,mobile,parentPhone';

export const DIRECTORY_EXCEL_TEMPLATE_FILENAME = 'campus-directory-template.xlsx';
export const DIRECTORY_TEMPLATE_DIALOG_TITLE = 'Campus directory template';
export const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
export const XLSX_UTI = 'org.openxmlformats.spreadsheetml.sheet';
export const CSV_MIME = 'text/csv';

export const DIRECTORY_IMPORT_PICKER_TYPES = [
  XLSX_MIME,
  'application/vnd.ms-excel',
  CSV_MIME,
  'text/comma-separated-values',
  'text/plain',
  '*/*',
] as const;

/** Files smaller than this cannot be a valid .xlsx archive. */
export const MIN_XLSX_BYTES = 100;
/** Base64 characters needed to read the 'PK' zip signature. */
export const ZIP_SIGNATURE_BASE64_LENGTH = 8;

export const PENDING_ALUMNI_PAGE_SIZE = 50;

/** Tenant id the API uses for platform-wide super admins. */
export const PLATFORM_TENANT_ID = 'all';

/** Prefix of the offline super-admin token; it cannot call real admin endpoints. */
export const MOCK_TOKEN_PREFIX = 'mock-';
