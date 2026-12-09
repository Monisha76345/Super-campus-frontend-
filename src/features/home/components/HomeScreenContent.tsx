import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { useAuthSession } from '@/features/auth';
import { outpassApi } from '@/features/campus/api/outpass-api';
import { openTab } from '@/features/campus/navigation';
import { OutpassItem } from '@/features/campus/types/outpass.types';
import { useUnreadNotificationCount } from '@/features/notifications/hooks/useUnreadNotificationCount';
import { profileApi } from '@/features/profile/api/profile-api';
import { CampusProfile } from '@/features/profile/types';
import { useColors } from '@/theme/app-theme';

import { AlumniApprovalModal } from '@/features/campus/components/admin/AlumniApprovalModal';
import { CsvDirectoryImportModal } from '@/features/campus/components/admin/CsvDirectoryImportModal';
import { ParentPhoneEditModal } from '@/features/campus/components/admin/ParentPhoneEditModal';
import { CommunityHeroCard } from './CommunityHeroCard';
import { FoodDiningSection } from './FoodDiningSection';
import { GreetingBanner } from './GreetingBanner';
import { HomeBottomTabs, TabKey } from './HomeBottomTabs';
import { HomeHeader } from './HomeHeader';
import { QuickActionCategories } from './QuickActionCategories';
import { StatusCardsGrid } from './StatusCardsGrid';

function formatPassTime(isoString: string): string {
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    const isToday = d.toDateString() === new Date().toDateString();
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const timeStr = `${hours}:${minutes}`;
    if (isToday) return `Today, ${timeStr}`;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${d.getDate()} ${months[d.getMonth()]}, ${timeStr}`;
  } catch {
    return isoString;
  }
}

export function HomeScreenContent() {
  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const router = useRouter();
  const { user } = useAuthSession();
  const { count: unreadCount, refresh: refreshUnread } = useUnreadNotificationCount();
  const [profile, setProfile] = useState<CampusProfile | null>(null);
  const [activeOutpass, setActiveOutpass] = useState<OutpassItem | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab] = useState<TabKey>('home');
  const [showCsvModal, setShowCsvModal] = useState(false);
  const [showAlumniModal, setShowAlumniModal] = useState(false);
  const [showParentPhoneModal, setShowParentPhoneModal] = useState(false);

  const roleNormalized = (user?.role || '').toLowerCase();
  const isSuperAdmin =
    roleNormalized === 'superadmin' ||
    roleNormalized === 'admin' ||
    roleNormalized === 'campus_admin';
  const canEditParentPhone = isSuperAdmin || roleNormalized === 'warden';

  const fetchData = useCallback(async () => {
    if (!user?.token || !user?.tenantId) return;
    try {
      const [profileData, outpassData] = await Promise.all([
        profileApi.getMine({ token: user.token, tenantId: user.tenantId }).catch(() => null),
        outpassApi.getMyRequests({ token: user.token, tenantId: user.tenantId }).catch(() => [] as OutpassItem[]),
      ]);
      if (profileData) {
        setProfile(profileData);
      }
      if (Array.isArray(outpassData)) {
        const sorted = outpassData.filter((o) =>
          ['ACTIVE', 'APPROVED', 'PENDING'].includes(o.status)
        );
        sorted.sort((a, b) => {
          const priority: Record<string, number> = { ACTIVE: 1, APPROVED: 2, PENDING: 3 };
          return (priority[a.status] || 99) - (priority[b.status] || 99);
        });
        setActiveOutpass(sorted[0] || null);
      }
    } catch {
      // Fallback silently to session details on network delay
    }
  }, [user?.token, user?.tenantId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const onRefresh = async () => {
    setRefreshing(true);
    void refreshUnread();
    await fetchData();
    setRefreshing(false);
  };

  const handleCenterScan = () => {
    router.push('/scan');
  };

  const displayName =
    (profile?.firstName ? `${profile.firstName} ${profile.lastName || ''}`.trim() : null) ||
    user?.fullName ||
    'Student';

  const campusDisplayName = user?.campusName || 'NMIT Bengaluru';
  const studentId = profile?.usn || (user?.email ? user.email.split('@')[0].toUpperCase() : 'STUDENT');
  const department =
    profile?.department ||
    (user?.role === 'admin'
      ? 'Administration'
      : user?.role === 'faculty'
        ? 'Faculty'
        : 'Engineering');
  const academicYear = profile?.batch || '2024';

  return (
    <View style={styles.root}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#818CF8"
            colors={['#818CF8']}
          />
        }>
        {/* Top Header Bar */}
        <HomeHeader
          campusName={campusDisplayName}
          userName={displayName}
          unreadCount={unreadCount}
          onProfilePress={() => router.push('/profile')}
          onNotificationPress={() => router.push('/notifications')}
        />

        {/* Super Admin Privileges: CSV Directory Import Hub */}
        {isSuperAdmin && (
          <View style={styles.superAdminCard}>
            <View style={styles.superAdminHeaderRow}>
              <View style={styles.superAdminPill}>
                <Ionicons name="shield-checkmark" size={13} color="#38BDF8" />
                <Text style={styles.superAdminPillText}>
                  {roleNormalized === 'superadmin' ? 'SUPER ADMIN PRIVILEGES' : 'CAMPUS ADMIN PRIVILEGES'}
                </Text>
              </View>
              <View style={styles.multiTenantTag}>
                <Ionicons name="globe-outline" size={12} color="#A78BFA" />
                <Text style={styles.multiTenantTagText}>
                  {roleNormalized === 'superadmin' ? 'Multi-Tenant Root' : 'Campus Console'}
                </Text>
              </View>
            </View>

            <Text style={styles.superAdminTitle}>Campus Administration & Governance</Text>
            <Text style={styles.superAdminSubtitle}>
              Manage campus members, approve pending alumni mobile claims, update parent phones for outpass SMS, and batch onboard directory entries.
            </Text>

            {/* Action 1: Alumni Approvals */}
            <Pressable
              onPress={() => setShowAlumniModal(true)}
              style={({ pressed }) => [styles.csvUploadButton, { marginBottom: 10, borderColor: 'rgba(16, 185, 129, 0.35)' }, pressed && styles.pressed]}>
              <View style={[styles.csvIconCircle, { backgroundColor: '#10B981' }]}>
                <Ionicons name="school" size={18} color="#FFFFFF" />
              </View>
              <View style={styles.csvButtonTextWrapper}>
                <Text style={styles.csvButtonTitle}>Alumni Approvals</Text>
                <Text style={styles.csvButtonSub}>Review & approve alumni USN mobile claims</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#10B981" />
            </Pressable>

            {/* Action 2: Parent Phone for outpass SMS */}
            <Pressable
              onPress={() => setShowParentPhoneModal(true)}
              style={({ pressed }) => [
                styles.csvUploadButton,
                { marginBottom: 10, borderColor: 'rgba(245, 158, 11, 0.35)' },
                pressed && styles.pressed,
              ]}>
              <View style={[styles.csvIconCircle, { backgroundColor: '#F59E0B' }]}>
                <Ionicons name="call" size={18} color="#FFFFFF" />
              </View>
              <View style={styles.csvButtonTextWrapper}>
                <Text style={styles.csvButtonTitle}>Parent Phone (Outpass SMS)</Text>
                <Text style={styles.csvButtonSub}>Look up USN and update official parent contact</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#F59E0B" />
            </Pressable>

            {/* Action 3: CSV Directory Importer */}
            <Pressable
              onPress={() => setShowCsvModal(true)}
              style={({ pressed }) => [styles.csvUploadButton, pressed && styles.pressed]}>
              <View style={styles.csvIconCircle}>
                <Ionicons name="cloud-upload-outline" size={18} color="#080B11" />
              </View>
              <View style={styles.csvButtonTextWrapper}>
                <Text style={styles.csvButtonTitle}>Import Directory Excel</Text>
                <Text style={styles.csvButtonSub}>Download template → fill → upload to campus DB</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#38BDF8" />
            </Pressable>
          </View>
        )}

        {/* Warden-only: parent phone editor when not shown in super-admin card */}
        {!isSuperAdmin && canEditParentPhone ? (
          <Pressable
            onPress={() => setShowParentPhoneModal(true)}
            style={({ pressed }) => [
              styles.csvUploadButton,
              {
                marginBottom: 12,
                borderColor: 'rgba(245, 158, 11, 0.35)',
                backgroundColor: '#0F172A',
              },
              pressed && styles.pressed,
            ]}>
            <View style={[styles.csvIconCircle, { backgroundColor: '#F59E0B' }]}>
              <Ionicons name="call" size={18} color="#FFFFFF" />
            </View>
            <View style={styles.csvButtonTextWrapper}>
              <Text style={styles.csvButtonTitle}>Parent Phone (Outpass SMS)</Text>
              <Text style={styles.csvButtonSub}>Look up USN and update official parent contact</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#F59E0B" />
          </Pressable>
        ) : null}

        {/* 1. Greeting Banner with Learn Build Belong motto */}
        <GreetingBanner
          userName={displayName}
          subtitle="Your people. Your campus. Your next step."
        />

        {/* 2. Community Spotlight Banner */}
        <CommunityHeroCard
          category="FROM YOUR COMMUNITY"
          title={`Around campus with ${displayName}`}
          campusName={campusDisplayName}
          description="Find your community, projects, and campus updates in one place."
        />

        {/* 3. Core Campus Services (Food, Marketplace, Sports, Outpass, Projects) */}
        <QuickActionCategories />

        {/* Live Upcoming / Active Outpass Gate Card */}
        {activeOutpass && (activeOutpass.status === 'APPROVED' || activeOutpass.status === 'ACTIVE') && (
          <Pressable
            onPress={() => router.push('/outpass')}
            style={({ pressed }) => [
              styles.activePassBanner,
              activeOutpass.status === 'ACTIVE' && styles.activePassBannerGreen,
              pressed && styles.pressed,
            ]}>
            <View
              style={[
                styles.activePassIconBox,
                activeOutpass.status === 'ACTIVE' && styles.activePassIconBoxGreen,
              ]}>
              <Ionicons
                name={activeOutpass.status === 'ACTIVE' ? 'log-out' : 'qr-code'}
                size={22}
                color={activeOutpass.status === 'ACTIVE' ? '#10B981' : '#38BDF8'}
              />
            </View>

            <View style={styles.activePassInfo}>
              <View style={styles.activePassHeaderRow}>
                <View
                  style={[
                    styles.passTypeTag,
                    activeOutpass.passType === 'LEAVE'
                      ? styles.passTypeTagLeave
                      : styles.passTypeTagOutpass,
                  ]}>
                  <Text
                    style={[
                      styles.passTypeTagText,
                      activeOutpass.passType === 'LEAVE'
                        ? styles.passTypeTagTextLeave
                        : styles.passTypeTagTextOutpass,
                    ]}>
                    {activeOutpass.passType === 'LEAVE' ? 'HOSTEL LEAVE' : 'DAY OUTPASS'}
                  </Text>
                </View>

                <View
                  style={[
                    styles.activePassStatusPill,
                    activeOutpass.status === 'ACTIVE' && styles.activePassStatusPillGreen,
                  ]}>
                  <View
                    style={[
                      styles.activePassPulseDot,
                      activeOutpass.status === 'ACTIVE' && { backgroundColor: '#10B981' },
                    ]}
                  />
                  <Text
                    style={[
                      styles.activePassStatusText,
                      activeOutpass.status === 'ACTIVE' && { color: '#10B981' },
                    ]}>
                    {activeOutpass.status === 'ACTIVE' ? 'CHECKED OUT' : 'READY AT GATE'}
                  </Text>
                </View>
              </View>

              <Text style={styles.activePassDest} numberOfLines={1}>
                {activeOutpass.destination}
              </Text>
              <Text style={styles.activePassReturnText}>
                Return by {formatPassTime(activeOutpass.returnTime)}
              </Text>
            </View>

            <View style={styles.activePassArrowBox}>
              <Ionicons name="chevron-forward" size={16} color="#38BDF8" />
            </View>
          </Pressable>
        )}

        {/* 4. Live Status Cards (Upcoming Booking & Outpass Status) */}
        <StatusCardsGrid refreshTrigger={refreshing} />

        {/* 5. Campus Bites & Cafeterias */}
        <FoodDiningSection />

        {/* Refresh Campus Updates Button */}
        <Pressable
          onPress={onRefresh}
          style={({ pressed }) => [styles.refreshButton, pressed && styles.pressed]}>
          <Ionicons name="refresh" size={15} color={Colors.text.accent} />
          <Text style={styles.refreshButtonText}>Refresh campus live feed</Text>
        </Pressable>
      </ScrollView>

      {/* Floating Frosted Glass Capsule Navigation Bar with Center Scan Action */}
      <HomeBottomTabs
        activeTab={activeTab}
        onTabChange={(tab) => openTab(router, tab)}
        onCenterActionPress={handleCenterScan}
      />

      {/* Super Admin Bulk Directory Import Modal */}
      <CsvDirectoryImportModal
        visible={showCsvModal}
        onClose={() => setShowCsvModal(false)}
      />

      {/* Super Admin / Campus Admin Alumni Approval Modal */}
      <AlumniApprovalModal
        visible={showAlumniModal}
        onClose={() => setShowAlumniModal(false)}
      />

      <ParentPhoneEditModal
        visible={showParentPhoneModal}
        onClose={() => setShowParentPhoneModal(false)}
      />
    </View>
  );
}

function createStyles(Colors: ColorTokens) {
  return StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background.canvas,
    position: 'relative',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 110,
  },
  refreshButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
    paddingVertical: 12,
    marginBottom: 16,
    borderRadius: 12,
    backgroundColor: Colors.background.surface,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  refreshButtonText: {
    fontFamily: Typography.semiBold,
    fontSize: 13,
    color: Colors.text.accent,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.7,
  },
  superAdminCard: {
    backgroundColor: '#0A0F1D',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.35)',
    padding: 16,
    marginBottom: 14,
    shadowColor: '#38BDF8',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 3,
  },
  superAdminHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  superAdminPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.3)',
  },
  superAdminPillText: {
    fontFamily: Typography.bold,
    fontSize: 10,
    fontWeight: '700',
    color: '#38BDF8',
    letterSpacing: 0.8,
  },
  multiTenantTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(167, 139, 250, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(167, 139, 250, 0.25)',
  },
  multiTenantTagText: {
    fontFamily: Typography.medium,
    fontSize: 10,
    color: '#C4B5FD',
    fontWeight: '500',
  },
  superAdminTitle: {
    fontFamily: Typography.bold,
    fontSize: 17,
    fontWeight: '700',
    color: '#F8FAFC',
    marginBottom: 6,
  },
  superAdminSubtitle: {
    fontFamily: Typography.regular,
    fontSize: 12,
    lineHeight: 18,
    color: '#94A3B8',
    marginBottom: 16,
  },
  csvUploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.25)',
    gap: 12,
  },
  csvIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#38BDF8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  csvButtonTextWrapper: {
    flex: 1,
  },
  csvButtonTitle: {
    fontFamily: Typography.bold,
    fontSize: 14,
    fontWeight: '700',
    color: '#F8FAFC',
    marginBottom: 2,
  },
  csvButtonSub: {
    fontFamily: Typography.regular,
    fontSize: 11,
    color: '#94A3B8',
  },
  activePassBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.35)',
    padding: 12,
    marginBottom: 10,
    gap: 12,
  },
  activePassBannerGreen: {
    borderColor: 'rgba(16, 185, 129, 0.4)',
    backgroundColor: '#0A1719',
  },
  activePassIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activePassIconBoxGreen: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
  },
  activePassInfo: {
    flex: 1,
  },
  activePassHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 3,
  },
  passTypeTag: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
  },
  passTypeTagLeave: {
    backgroundColor: 'rgba(167, 139, 250, 0.15)',
  },
  passTypeTagOutpass: {
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
  },
  passTypeTagText: {
    fontFamily: Typography.bold,
    fontSize: 9,
    letterSpacing: 0.5,
  },
  passTypeTagTextOutpass: {
    color: '#38BDF8',
  },
  passTypeTagTextLeave: {
    color: '#A78BFA',
  },
  activePassStatusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
  },
  activePassStatusPillGreen: {
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
  },
  activePassPulseDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#38BDF8',
  },
  activePassStatusText: {
    fontFamily: Typography.bold,
    fontSize: 9,
    color: '#38BDF8',
    letterSpacing: 0.5,
  },
  activePassDest: {
    fontFamily: Typography.bold,
    fontSize: 14,
    color: '#F8FAFC',
    marginBottom: 2,
  },
  activePassReturnText: {
    fontFamily: Typography.medium,
    fontSize: 11,
    color: '#94A3B8',
  },
  activePassArrowBox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
}
