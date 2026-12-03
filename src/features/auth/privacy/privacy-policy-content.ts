/**
 * In-app Privacy Policy copy — kept aligned with
 * docs/play-store/SuperCampus_Privacy_Policy.docx and privacy-policy.html
 * for Google Play User Data / Data safety requirements.
 */

export const PRIVACY_POLICY_META = {
  appName: 'SuperCampus',
  packageName: 'com.supercampus.app',
  effectiveDate: '3 December 2026',
  lastUpdated: '3 December 2026',
  privacyEmail: 'privacy@supercampus.live',
  supportEmail: 'support@supercampus.live',
} as const;

export type PrivacySection = {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
};

export const PRIVACY_POLICY_INTRO = [
  'This Privacy Policy explains how SuperCampus (“we”, “us”, or “our”) collects, uses, stores, shares, and protects personal information when you use the SuperCampus mobile application (Android package com.supercampus.app) and related backend services (together, the “Service”).',
  'By creating an account or using SuperCampus, you agree to this Policy. If you do not agree, please do not use the Service.',
];

export const PRIVACY_POLICY_SECTIONS: PrivacySection[] = [
  {
    title: '1. Who we are',
    paragraphs: [
      'SuperCampus is a campus companion app for students, faculty, alumni, and campus administrators of participating colleges.',
      'Each participating college (“Campus”) may act as an independent or joint controller for student directory data it supplies. SuperCampus processes that data to provide campus features to authorized users of that college only.',
    ],
  },
  {
    title: '2. Information we collect',
    paragraphs: ['Account and directory information may include:'],
    bullets: [
      'Full name',
      'College email address and/or University Seat Number (USN) / username',
      'Mobile phone number (for verification or alumni activation)',
      'Role (student, faculty, alumni, campus admin)',
      'Department, batch, programme, and related college directory fields',
      'Hostel / residency status when provided',
      'Password (stored in hashed form; we do not store plaintext passwords)',
    ],
  },
  {
    title: '2.1 Profile and content you submit',
    bullets: [
      'Profile photo and cover image',
      'Bio, skills, education, and experience entries',
      'Community posts, reactions, and media',
      'Chat / direct messages and attached images',
      'Marketplace listings and inquiries',
      'Project and internship related submissions / documents',
      'Outpass / gate-pass requests and related status history',
      'Sports booking requests and food browsing activity needed to render menus',
    ],
  },
  {
    title: '2.2 Device and technical information',
    bullets: [
      'Device type, OS version, and app version',
      'Push notification token (to deliver campus alerts)',
      'IP address and standard server logs (security, abuse prevention, diagnostics)',
      'Session authentication tokens stored securely on your device',
    ],
  },
  {
    title: '2.3 Permissions on your device',
    paragraphs: ['Depending on features you use, SuperCampus may request:'],
    bullets: [
      'Camera — profile photos, media capture, QR / scan related features',
      'Photos / files — selecting images or documents to upload',
      'Microphone — only if a media feature requires audio capture',
      'Notifications — campus alerts, messages, and outpass updates',
    ],
  },
  {
    title: '2.4 Information we do not intentionally collect',
    bullets: [
      'Precise continuous GPS tracking for advertising',
      'Payment card details (no in-app payments in the current release)',
      'Health or biometric templates',
      'Advertising IDs for personalized ads (no ads in the current release)',
    ],
  },
  {
    title: '3. How we use information',
    bullets: [
      'Create and authenticate your campus account',
      'Provide campus features (outpass, food, sports, marketplace, projects, community, messaging)',
      'Personalize your home experience and profile visibility preferences',
      'Send transactional and campus operational notifications',
      'Maintain security, prevent fraud/abuse, and troubleshoot errors',
      'Comply with legal obligations and college administration requirements',
      'Improve product reliability and user experience',
    ],
    paragraphs: [
      'We do not sell your personal information. We do not use your campus data for third-party advertising in the current release.',
    ],
  },
  {
    title: '4. How we share information',
    paragraphs: ['We may share information only as follows:'],
    bullets: [
      'Within your Campus: other authorized users may see profile or content based on visibility and role (e.g., faculty approving outpass).',
      'Campus administrators: directory imports, approvals, and operational management.',
      'Service providers / processors: hosting, databases, object storage, email/SMS OTP, and push notification delivery — bound by contractual confidentiality.',
      'Legal / safety: when required by law, court order, or to protect users, Campus, or SuperCampus.',
      'Business transfer: if SuperCampus assets are transferred, data may move under continuing privacy protections.',
    ],
  },
  {
    title: '5. Google Play Data safety summary',
    bullets: [
      'Data collected: account, personal identifiers, photos/files, messages, app activity needed for features',
      'Data shared with other companies for their own purposes: No',
      'Data sold: No',
      'Encryption in transit: Yes (HTTPS / TLS)',
      'Users can request deletion: Yes — in-app via Profile → Delete account (or email ' +
        PRIVACY_POLICY_META.privacyEmail +
        ')',
      'Designed for children: No — intended for college communities (generally 18+)',
    ],
  },
  {
    title: '6. Retention & controlled account deletion',
    paragraphs: [
      'We retain personal data while your account is active and as needed to provide the Service. Campus directory records may be retained according to the college’s policies. Operational logs are kept for a limited period for security and diagnostics.',
      'Account deletion does not mean permanently erasing every hostel outpass, payment transaction, disciplinary record, or administrative record associated with a student. SuperCampus distinguishes between (1) deleting a user’s account and personal profile, and (2) retaining records the institution legitimately needs for administration, security, financial, or legal purposes.',
      'When you delete your account in the app, login is disabled immediately. After a 30-day grace period, your personal account and profile data are permanently removed. Institutional records (including hostel outpass and related campus administration history) are retained under college policy.',
    ],
  },
  {
    title: '7. Security',
    bullets: [
      'TLS encryption for data in transit',
      'Token-based authentication; session tokens stored in the device secure store when “Remember me” is enabled',
      'Role-based access control on campus APIs',
      'Soft-delete and audit practices on server records where implemented',
      'Access to production systems limited to authorized personnel',
    ],
    paragraphs: [
      'No method of transmission or storage is 100% secure. Please protect your password and device lock screen.',
    ],
  },
  {
    title: '8. Your rights and choices',
    bullets: [
      'Access / update profile information in the app',
      'Adjust profile visibility settings where available',
      'Turn off push notifications in system settings',
      'Revoke camera / photos / microphone permissions in system settings',
      'Delete your account in-app: Profile → Delete account (login/profile removed; institutional records like outpass retained)',
      `Request a copy, correction, or deletion of your personal data by emailing ${PRIVACY_POLICY_META.privacyEmail}`,
      'Sign out to clear the local session from your device',
    ],
  },
  {
    title: '9. Children’s privacy',
    paragraphs: [
      `SuperCampus is designed for college / university communities and is not directed to children under 13 (or the equivalent minimum age in your jurisdiction). We do not knowingly collect personal information from children. If you believe a child has provided personal data, contact ${PRIVACY_POLICY_META.privacyEmail} and we will take appropriate steps.`,
    ],
  },
  {
    title: '10. Changes to this Policy',
    paragraphs: [
      'We may update this Privacy Policy to reflect product, legal, or Play policy changes. We will revise the “Last updated” date and, when changes are material, provide additional notice in the app or by email where appropriate. Continued use after the effective date means you accept the updated Policy.',
    ],
  },
  {
    title: '11. Contact us',
    bullets: [
      `Privacy: ${PRIVACY_POLICY_META.privacyEmail}`,
      `Support: ${PRIVACY_POLICY_META.supportEmail}`,
      `App: ${PRIVACY_POLICY_META.appName} (${PRIVACY_POLICY_META.packageName})`,
    ],
  },
];
