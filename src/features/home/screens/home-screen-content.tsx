import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlassSheet } from '@/components/ui';
import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { FloatingTabBar, GlassSheetLayout } from '@/constants/theme';
import { AlumniApprovalModal, CsvDirectoryImportModal, ParentPhoneEditModal } from '@/features/admin';
import { isAdminRole, useAuthSession } from '@/features/auth';
import { useUnreadNotificationCount } from '@/features/notifications';
import { useActiveOutpass } from '@/features/outpass';
import { useMyProfile } from '@/features/profile';
import { AdminActionRow } from '@/features/home/components/admin-action-row';
import { CommunityHeroCard } from '@/features/home/components/community-hero-card';
import { FoodDiningSection } from '@/features/home/components/food-dining-section';
import { GreetingBanner } from '@/features/home/components/greeting-banner';
import { HomeHeader } from '@/features/home/components/home-header';
import { QuickActionCategories } from '@/features/home/components/quick-action-categories';
import { StatusCardsGrid } from '@/features/home/components/status-cards-grid';
import { HOME_GLASS, HOME_GRADIENT_LOCATIONS } from '@/features/home/constants/home-glass.constants';
import { tintTile } from '@/features/home/utils/tint';
import { AppBottomTabs } from '@/layouts';
import { openTab } from '@/lib/navigation/app-navigation';
import { useAppTheme, useThemedStyles } from '@/theme/app-theme';
import type { TabKey } from '@/types/navigation.types';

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
  const { scheme, colors } = useAppTheme();
  const isDark = scheme === 'dark';
  const glass = colors.campusGlass;
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const tabBarTop =
    Math.max(insets.bottom, FloatingTabBar.minBottomInset) + FloatingTabBar.bottomGap + FloatingTabBar.height;

  const { user } = useAuthSession();
  const { count: unreadCount, refresh: refreshUnread } = useUnreadNotificationCount();
  const { data: profile } = useMyProfile();
  const { activeOutpass, refetch: refetchOutpass } = useActiveOutpass();
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab] = useState<TabKey>('home');
  const [showCsvModal, setShowCsvModal] = useState(false);
  const [showAlumniModal, setShowAlumniModal] = useState(false);
  const [showParentPhoneModal, setShowParentPhoneModal] = useState(false);

  const isSuperAdmin = isAdminRole(user?.role);
  const canEditParentPhone = isSuperAdmin || user?.role === 'warden';

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refreshUnread(), refetchOutpass()]);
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

  const showPassBanner =
    activeOutpass && (activeOutpass.status === 'APPROVED' || activeOutpass.status === 'ACTIVE');
  const passIsOut = activeOutpass?.status === 'ACTIVE';
  const passTone = passIsOut ? colors.status.success : colors.accent.sky;
  const passTypeTone = activeOutpass?.passType === 'LEAVE' ? colors.accent.purple : colors.accent.sky;

  const parentPhoneAction = (
    <AdminActionRow
      icon="call"
      title="Parent Phone (Outpass SMS)"
      subtitle="Look up USN and update official parent contact"
      color={colors.accent.amber}
      onPress={() => setShowParentPhoneModal(true)}
    />
  );

  return (
    <View style={styles.root}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <LinearGradient
        colors={glass.gradient}
        locations={HOME_GRADIENT_LOCATIONS}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + 8, paddingBottom: tabBarTop + HOME_GLASS.tabBarClearance },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={glass.accent}
            colors={[glass.accent]}
            progressViewOffset={insets.top}
          />
        }>
        <HomeHeader
          campusName={campusDisplayName}
          userName={displayName}
          unreadCount={unreadCount}
          onProfilePress={() => router.push('/profile')}
          onNotificationPress={() => router.push('/notifications')}
        />

        <GreetingBanner userName={displayName} subtitle="Your people. Your campus. Your next step." />

        <GlassSheet style={styles.sheet}>
          {isSuperAdmin ? (
            <View style={styles.adminCard}>
              <View style={styles.adminHeaderRow}>
                <View style={styles.adminPill}>
                  <Ionicons name="shield-checkmark" size={13} color={glass.pillText} />
                  <Text style={styles.adminPillText}>
                    {user?.role === 'superadmin' ? 'SUPER ADMIN' : 'CAMPUS ADMIN'}
                  </Text>
                </View>
                <View style={[styles.scopeTag, tintTile(colors.accent.purple)]}>
                  <Ionicons name="globe-outline" size={12} color={colors.accent.purple} />
                  <Text style={[styles.scopeTagText, { color: colors.accent.purple }]}>
                    {user?.role === 'superadmin' ? 'Multi-Tenant Root' : 'Campus Console'}
                  </Text>
                </View>
              </View>

              <Text style={styles.adminTitle}>Campus administration</Text>
              <Text style={styles.adminSubtitle}>
                Manage campus members, approve pending alumni mobile claims, update parent phones for outpass SMS, and batch onboard directory entries.
              </Text>

              <View style={styles.adminActions}>
                <AdminActionRow
                  icon="school"
                  title="Alumni Approvals"
                  subtitle="Review & approve alumni USN mobile claims"
                  color={colors.accent.green}
                  onPress={() => setShowAlumniModal(true)}
                />
                {parentPhoneAction}
                <AdminActionRow
                  icon="cloud-upload-outline"
                  title="Import Directory Excel"
                  subtitle="Download template → fill → upload to campus DB"
                  color={colors.accent.sky}
                  onPress={() => setShowCsvModal(true)}
                />
              </View>
            </View>
          ) : null}

          {!isSuperAdmin && canEditParentPhone ? <View style={styles.wardenAction}>{parentPhoneAction}</View> : null}

          <CommunityHeroCard
            category="FROM YOUR COMMUNITY"
            title={`Around campus with ${displayName}`}
            campusName={campusDisplayName}
            description="Find your community, projects, and campus updates in one place."
          />

          <QuickActionCategories />

          {showPassBanner ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open active outpass"
              onPress={() => router.push('/outpass')}
              style={({ pressed }) => [styles.passBanner, { borderColor: tintTile(passTone).borderColor }, pressed && styles.pressed]}>
              <View style={[styles.passIconBox, tintTile(passTone)]}>
                <Ionicons name={passIsOut ? 'log-out' : 'qr-code'} size={22} color={passTone} />
              </View>

              <View style={styles.passInfo}>
                <View style={styles.passTagRow}>
                  <View style={[styles.passTag, { backgroundColor: tintTile(passTypeTone).backgroundColor }]}>
                    <Text style={[styles.passTagText, { color: passTypeTone }]}>
                      {activeOutpass.passType === 'LEAVE' ? 'HOSTEL LEAVE' : 'DAY OUTPASS'}
                    </Text>
                  </View>
                  <View style={[styles.passTag, styles.passStatusTag, { backgroundColor: tintTile(passTone).backgroundColor }]}>
                    <View style={[styles.passDot, { backgroundColor: passTone }]} />
                    <Text style={[styles.passTagText, { color: passTone }]}>
                      {passIsOut ? 'CHECKED OUT' : 'READY AT GATE'}
                    </Text>
                  </View>
                </View>

                <Text style={styles.passDestination} numberOfLines={1}>
                  {activeOutpass.destination}
                </Text>
                <Text style={styles.passReturnText}>Return by {formatPassTime(activeOutpass.returnTime)}</Text>
              </View>

              <View style={styles.passArrow}>
                <Ionicons name="chevron-forward" size={16} color={passTone} />
              </View>
            </Pressable>
          ) : null}

          <StatusCardsGrid refreshTrigger={refreshing} />

          <FoodDiningSection />

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Refresh campus live feed"
            onPress={onRefresh}
            style={({ pressed }) => [styles.refreshButton, pressed && styles.pressed]}>
            <Ionicons name="refresh" size={15} color={glass.pillText} />
            <Text style={styles.refreshButtonText}>Refresh campus live feed</Text>
          </Pressable>
        </GlassSheet>
      </ScrollView>

      <AppBottomTabs
        activeTab={activeTab}
        onTabChange={(tab) => openTab(router, tab)}
        onCenterActionPress={handleCenterScan}
      />

      {showCsvModal && <CsvDirectoryImportModal visible onClose={() => setShowCsvModal(false)} />}

      {showAlumniModal && <AlumniApprovalModal visible onClose={() => setShowAlumniModal(false)} />}

      {showParentPhoneModal && <ParentPhoneEditModal visible onClose={() => setShowParentPhoneModal(false)} />}
    </View>
  );
}

function createStyles(colors: ColorTokens) {
  const glass = colors.campusGlass;
  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: glass.canvas,
    },
    scrollContent: {
      paddingHorizontal: HOME_GLASS.screenPadding,
    },
    sheet: {
      marginHorizontal: GlassSheetLayout.screenInset - HOME_GLASS.screenPadding,
    },
    pressed: {
      opacity: 0.85,
      transform: [{ scale: 0.98 }],
    },
    adminCard: {
      padding: 16,
      marginBottom: 16,
      borderRadius: HOME_GLASS.cardRadius,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: glass.cardBorder,
      backgroundColor: glass.cardFill,
    },
    adminHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: 8,
      marginBottom: 12,
    },
    adminPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: HOME_GLASS.pillRadius,
      backgroundColor: glass.pillFill,
      borderWidth: 1,
      borderColor: glass.pillBorder,
    },
    adminPillText: {
      fontFamily: Typography.bold,
      fontSize: 10,
      color: glass.pillText,
      letterSpacing: 0.8,
    },
    scopeTag: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 8,
      borderWidth: 1,
    },
    scopeTagText: {
      fontFamily: Typography.semiBold,
      fontSize: 10,
    },
    adminTitle: {
      fontFamily: Typography.black,
      fontSize: 18,
      color: glass.textPrimary,
      letterSpacing: -0.3,
      marginBottom: 6,
    },
    adminSubtitle: {
      fontFamily: Typography.regular,
      fontSize: 12,
      lineHeight: 18,
      color: glass.textSecondary,
      marginBottom: 14,
    },
    adminActions: {
      gap: 10,
    },
    wardenAction: {
      marginBottom: 14,
    },
    passBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 12,
      marginBottom: 12,
      borderRadius: HOME_GLASS.tileRadius,
      overflow: 'hidden',
      borderWidth: 1,
      backgroundColor: glass.cardFill,
    },
    passIconBox: {
      width: 44,
      height: 44,
      borderRadius: 14,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    passInfo: {
      flex: 1,
      minWidth: 0,
    },
    passTagRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginBottom: 4,
    },
    passTag: {
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 6,
    },
    passStatusTag: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    passDot: {
      width: 5,
      height: 5,
      borderRadius: 2.5,
    },
    passTagText: {
      fontFamily: Typography.bold,
      fontSize: 9,
      letterSpacing: 0.5,
    },
    passDestination: {
      fontFamily: Typography.bold,
      fontSize: 14,
      color: glass.textPrimary,
      marginBottom: 2,
    },
    passReturnText: {
      fontFamily: Typography.medium,
      fontSize: 11,
      color: glass.textSecondary,
    },
    passArrow: {
      width: 30,
      height: 30,
      borderRadius: 15,
      backgroundColor: glass.chipFill,
      borderWidth: 1,
      borderColor: glass.borderSoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    refreshButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      paddingVertical: 12,
      marginTop: 4,
      borderRadius: HOME_GLASS.pillRadius,
      backgroundColor: glass.pillFill,
      borderWidth: 1,
      borderColor: glass.pillBorder,
    },
    refreshButtonText: {
      fontFamily: Typography.semiBold,
      fontSize: 13,
      color: glass.pillText,
    },
  });
}
