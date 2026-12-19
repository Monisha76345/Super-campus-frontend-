export const PROJECT_STATUSES = ['OPEN', 'ACTIVE', 'COMPLETED', 'ARCHIVED'] as const;
export const PROJECT_CATEGORIES = ['Academic', 'Hackathon', 'Startup', 'Research', 'Social impact', 'Open source'] as const;
export const PROJECT_STAGES = ['Idea', 'Planning', 'Prototype', 'In Progress', 'Completed'] as const;
export const PROJECT_SUPPORT_TYPES = ['HIRE_STUDENTS', 'HIRE_MENTOR', 'COLLEGE_FUNDING', 'CROWDFUNDING'] as const;
export const PROJECT_VISIBILITIES = ['CAMPUS_ONLY', 'PUBLIC'] as const;
export const FUNDING_TYPES = ['COLLEGE_FUNDING', 'CROWDFUNDING'] as const;
export const CONTRIBUTION_STATUSES = ['PENDING', 'VERIFIED', 'FAILED'] as const;
export const APPLICATION_STATUSES = ['PENDING', 'ACCEPTED', 'REJECTED'] as const;

export const EXPECTED_DURATIONS = ['1-3 months', '3-6 months', '6-12 months', '12+ months'] as const;

export const PROJECT_FILTER_TABS = ['All', 'Open', 'Active', 'Completed'] as const;

export const PROJECT_DOMAIN_OPTIONS = [
  'All',
  'AI/ML',
  'Web Dev',
  'Mobile Apps',
  'Cloud & DevOps',
  'IoT & Embedded',
  'Cybersecurity',
  'Robotics',
  'Blockchain',
  'Data Science',
] as const;

/** Filter chip label → API `supportOffered` value. */
export const SUPPORT_OFFERED_FILTERS = {
  All: undefined,
  'Hire Students': 'HIRE_STUDENTS',
  'Hire Mentor': 'HIRE_MENTOR',
} as const;

/** Filter chip label → API `supportRequired` value. */
export const SUPPORT_REQUIRED_FILTERS = {
  All: undefined,
  'College Funding': 'COLLEGE_FUNDING',
  Crowdfunding: 'CROWDFUNDING',
} as const;

export const DEFAULT_PROJECT_PDF_NAME = 'Project_Document.pdf';
export const CAMPUS_PAYMENT_METHOD = 'CAMPUS_UPI';
export const DEFAULT_FUND_AMOUNT = '500';
export const DEFAULT_PROJECT_LOCATION = 'NMIT North Campus';
