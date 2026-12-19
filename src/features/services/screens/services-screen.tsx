import { useRouter } from 'expo-router';
import { useState } from 'react';

import { CampusCard } from '@/components/ui';
import { AlumniApprovalModal, CsvDirectoryImportModal, ParentPhoneEditModal } from '@/features/admin';
import { useAuthSession } from '@/features/auth';
import { SERVICES } from '@/features/services/constants/services.constants';
import { CampusScreen } from '@/layouts';
import { openService } from '@/lib/navigation/app-navigation';

const ADMIN_ROLES = ['admin', 'campus_admin', 'superadmin'];

export function ServicesScreen() {
  const router = useRouter();
  const { user } = useAuthSession();
  const [showCsvModal, setShowCsvModal] = useState(false);
  const [showAlumniModal, setShowAlumniModal] = useState(false);
  const [showParentPhoneModal, setShowParentPhoneModal] = useState(false);
  const role = (user?.role || '').toLowerCase();
  const isAdmin = ADMIN_ROLES.includes(role);
  const canEditParentPhone = isAdmin || role === 'warden';

  return (
    <CampusScreen title="Campus Services" subtitle="Your campus, in one place." activeTab="services">
      {isAdmin && (
        <>
          <CampusCard
            icon="school"
            title="Alumni Approvals"
            detail="Review and approve pending alumni USN and mobile registrations"
            accent="#10B981"
            meta="Admin"
            onPress={() => setShowAlumniModal(true)}
          />
          <CampusCard
            icon="shield-checkmark"
            title="Student Directory CSV Importer"
            detail="Batch onboard students, faculty & hostelites to campus DB"
            accent="#38BDF8"
            meta="Admin"
            onPress={() => setShowCsvModal(true)}
          />
        </>
      )}
      {canEditParentPhone && (
        <CampusCard
          icon="call"
          title="Parent Phone (Outpass SMS)"
          detail="Look up a student by USN and update official parent contact"
          accent="#F59E0B"
          meta={role === 'warden' ? 'Warden' : 'Admin'}
          onPress={() => setShowParentPhoneModal(true)}
        />
      )}
      {SERVICES.map((item) => (
        <CampusCard
          key={item.id}
          icon={item.icon}
          title={item.title}
          detail={item.detail}
          accent={item.accent}
          meta="Open"
          onPress={() => openService(router, item.id)}
        />
      ))}
      {showCsvModal ? <CsvDirectoryImportModal visible onClose={() => setShowCsvModal(false)} /> : null}
      {showAlumniModal ? <AlumniApprovalModal visible onClose={() => setShowAlumniModal(false)} /> : null}
      {showParentPhoneModal ? (
        <ParentPhoneEditModal visible onClose={() => setShowParentPhoneModal(false)} />
      ) : null}
    </CampusScreen>
  );
}
