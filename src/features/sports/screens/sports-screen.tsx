import { Ionicons } from '@expo/vector-icons';
import { Image, type ImageSource } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
    Platform,
    Pressable,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    View
} from 'react-native';

import { SkeletonBox, SkeletonProvider } from '@/components/ui';
import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { useAuthSession } from '@/features/auth';
import { AppBottomTabs, AppStickyHeader } from '@/layouts';
import { useAppTheme } from '@/theme/app-theme';

import { AdminSportsControlsModal } from '@/features/sports/components/admin-sports-controls-modal';
import { BookingSuccessAnimationModal } from '@/features/sports/components/booking-success-animation-modal';
import { ChooseSportModal } from '@/features/sports/components/choose-sport-modal';
import { CourtPassModal } from '@/features/sports/components/court-pass-modal';
import { FindPlayersModal } from '@/features/sports/components/find-players-modal';
import { MyBookingsModal } from '@/features/sports/components/my-bookings-modal';
import { openTab } from '@/lib/navigation/app-navigation';
import { useCancelSportsBooking } from '@/features/sports/hooks/use-sports-booking-actions';
import { useMySportsBookings, useOpenGames } from '@/features/sports/hooks/use-sports-bookings';
import { useSportsFacilities } from '@/features/sports/hooks/use-sports-facilities';
import type { SportsBooking, SportType } from '@/features/sports/types/sports.types';

const SPORTS_HERO_IMAGE = require('../../../../assets/images/sports/hero.png');

type SportTileConfig = {
  key: string;
  sportType: SportType | 'MORE';
  label: string;
  gradient: readonly [string, string];
  image?: ImageSource;
};

const SPORT_TILES: readonly SportTileConfig[] = [
  {
    key: 'table-tennis',
    sportType: 'TABLE_TENNIS',
    label: 'Table Tennis',
    gradient: ['#FB923C', '#F59E0B'],
    image: require('../../../../assets/images/sports/table-tennis.png'),
  },
  {
    key: 'badminton',
    sportType: 'BADMINTON',
    label: 'Badminton',
    gradient: ['#2DD4BF', '#14B8A6'],
    image: require('../../../../assets/images/sports/badminton.png'),
  },
  {
    key: 'basketball',
    sportType: 'BASKETBALL',
    label: 'Basketball',
    gradient: ['#8B5CF6', '#7138E8'],
    image: require('../../../../assets/images/sports/basketball.png'),
  },
  {
    key: 'football',
    sportType: 'FOOTBALL',
    label: 'Football',
    gradient: ['#4ADE80', '#22C55E'],
    image: require('../../../../assets/images/sports/football.png'),
  },
  {
    key: 'pickleball',
    sportType: 'PICKLEBALL',
    label: 'Pickleball',
    gradient: ['#BEF264', '#A3E635'],
    image: require('../../../../assets/images/sports/pickleball.png'),
  },
  {
    key: 'more',
    sportType: 'MORE',
    label: '+ More',
    gradient: ['#4C2F8C', '#2E1A60'],
  },
];

const SPORT_ACCENT_COLOR: Record<string, string> = {
  TABLE_TENNIS: '#F59E0B',
  BADMINTON: '#14B8A6',
  BASKETBALL: '#7138E8',
  FOOTBALL: '#22C55E',
  PICKLEBALL: '#A3E635',
  TENNIS: '#2563EB',
};

const SPORT_IMAGE_MAP: Partial<Record<SportType, ImageSource>> = {
  TABLE_TENNIS: require('../../../../assets/images/sports/table-tennis.png'),
  BADMINTON: require('../../../../assets/images/sports/badminton.png'),
  BASKETBALL: require('../../../../assets/images/sports/basketball.png'),
  FOOTBALL: require('../../../../assets/images/sports/football.png'),
  PICKLEBALL: require('../../../../assets/images/sports/pickleball.png'),
};

function formatSportLabel(sport?: string | null): string {
  if (!sport) return 'SPORTS';
  return sport.replace(/_/g, ' ').toUpperCase();
}

function formatPlayersSummary(booking: SportsBooking): string | null {
  const players = booking.players;
  if (!Array.isArray(players) || players.length === 0) return null;
  const names = players.map((p) => p.userName?.trim()).filter((n): n is string => Boolean(n));
  if (names.length === 0) {
    return `${players.length} ${players.length === 1 ? 'player' : 'players'} joined`;
  }
  const shown = names.slice(0, 2);
  const extra = players.length - shown.length;
  return extra > 0 ? `Playing with ${shown.join(', ')} +${extra}` : `Playing with ${shown.join(', ')}`;
}

export function SportsScreen() {
  const router = useRouter();
  const { user } = useAuthSession();
  const { scheme, colors: Colors } = useAppTheme();
  const isDark = scheme === 'dark';
  const styles = useMemo(() => createStyles(Colors, isDark), [Colors, isDark]);

  const bookingsResource = useMySportsBookings();
  const openGamesResource = useOpenGames();
  const facilitiesResource = useSportsFacilities();
  const cancelBooking = useCancelSportsBooking();

  const myBookings = bookingsResource.data ?? [];
  const openGamesCount = openGamesResource.data?.length ?? 0;
  const facilities = facilitiesResource.data ?? [];

  const reloadAll = async () => {
    await Promise.all([
      bookingsResource.refetch(),
      openGamesResource.refetch(),
      facilitiesResource.refetch(),
    ]);
  };

  // Group real facilities by venue name + sportType so each venue shows its real court count
  const campusVenues = useMemo(() => {
    const grouped = new Map<
      string,
      { id: string; name: string; location: string; sportType: SportType; venueType: string; courtCount: number }
    >();
    for (const facility of facilities) {
      const key = `${facility.name}|${facility.sportType}`;
      const existing = grouped.get(key);
      if (existing) {
        existing.courtCount += 1;
      } else {
        grouped.set(key, {
          id: facility.id,
          name: facility.name,
          location: facility.location || (facility.venueType === 'INDOOR' ? 'Indoor' : 'Outdoor'),
          sportType: facility.sportType,
          venueType: facility.venueType,
          courtCount: 1,
        });
      }
    }
    return Array.from(grouped.values()).slice(0, 6);
  }, [facilities]);

  const roleNorm = (user?.role || '').toLowerCase();
  const isAdmin =
    roleNorm === 'admin' ||
    roleNorm === 'superadmin' ||
    roleNorm === 'campus_admin';

  // Modals & sport preselection
  const [chooseSportVisible, setChooseSportVisible] = useState(false);
  const [selectedSportForBooking, setSelectedSportForBooking] = useState<SportType | null>(null);
  const [findPlayersVisible, setFindPlayersVisible] = useState(false);
  const [myBookingsVisible, setMyBookingsVisible] = useState(false);
  const [adminControlsVisible, setAdminControlsVisible] = useState(false);
  const [activePassBooking, setActivePassBooking] = useState<SportsBooking | null>(null);
  const [celebrationBooking, setCelebrationBooking] = useState<SportsBooking | null>(null);

  const handleOpenSportBooking = (sport: SportType) => {
    setSelectedSportForBooking(sport);
    setChooseSportVisible(true);
  };

  const handleOpenAllSports = () => {
    setSelectedSportForBooking(null);
    setChooseSportVisible(true);
  };

  const handleCancelBooking = async (bookingId: string) => {
    await cancelBooking.mutate(bookingId);
    await reloadAll();
  };

  const confirmedBookings = myBookings.filter((b) => b.status === 'CONFIRMED');
  const latestBooking = confirmedBookings[0];
  const playersSummary = latestBooking ? formatPlayersSummary(latestBooking) : null;

  return (
    <View style={styles.screen}>
      <AppStickyHeader showBackButton includeTopInset={false} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollBody}
        refreshControl={
          <RefreshControl
            refreshing={bookingsResource.isRefreshing}
            onRefresh={() => void reloadAll()}
            tintColor="#7138E8"
            colors={['#7138E8', '#2563EB']}
          />
        }
      >
        {/* 1. Sports Header */}
        <View style={styles.titleSection}>
          <View style={styles.titleRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.mainTitle} accessibilityRole="header">
                Sports
              </Text>
              <Text style={styles.mainSubtitle}>Play. Compete. Connect. ⚡</Text>
            </View>
            {isAdmin && (
              <Pressable
                onPress={() => setAdminControlsVisible(true)}
                style={styles.adminNavBtn}
                accessibilityRole="button"
              >
                <Ionicons name="shield-checkmark" size={13} color="#60A5FA" />
                <Text style={styles.adminNavBtnText}>Admin Settings</Text>
              </Pressable>
            )}
          </View>
        </View>

        {/* 2. Hero Banner */}
        <View style={styles.heroShadowWrap}>
          <LinearGradient
            colors={['#5B21B6', '#7138E8', '#4338CA']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroCard}
          >
            {/* Subtle decorative glow orb */}
            <View style={styles.heroGlowOrb} pointerEvents="none" />

            {/* Live open games pill (only shown when real open games exist) */}
            {openGamesCount > 0 ? (
              <View style={styles.heroLivePill}>
                <Text style={styles.heroLiveText}>
                  🔥 {openGamesCount} {openGamesCount === 1 ? 'game' : 'games'} open
                </Text>
              </View>
            ) : null}

            {/* Right-side sports illustration */}
            <Image
              source={SPORTS_HERO_IMAGE}
              style={styles.heroIllustration}
              contentFit="contain"
              pointerEvents="none"
            />

            <View style={styles.heroCardContent}>
              <Text style={styles.heroCardTitle}>
                Same Campus.{'\n'}More Games. 🏓🏀⚽
              </Text>
              <Text style={styles.heroCardSubtitle}>Book. Play. Meet. Repeat.</Text>

              <Pressable
                onPress={handleOpenAllSports}
                style={({ pressed }) => [styles.heroButton, pressed && styles.pressed]}
                accessibilityRole="button"
                accessibilityLabel="Book a Court"
              >
                <Text style={styles.heroButtonText}>Book a Court</Text>
                <Ionicons name="arrow-forward" size={15} color="#4C1D95" />
              </Pressable>
            </View>
          </LinearGradient>
        </View>

        {/* 3. Choose Your Sport */}
        <Text style={styles.eyebrowHeading} accessibilityRole="header">
          CHOOSE YOUR SPORT
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.quickSportsRow}
        >
          {SPORT_TILES.map((tile) => (
            <Pressable
              key={tile.key}
              onPress={() =>
                tile.sportType === 'MORE'
                  ? handleOpenAllSports()
                  : handleOpenSportBooking(tile.sportType)
              }
              style={({ pressed }) => [styles.sportTilePress, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel={tile.label}
            >
              <LinearGradient
                colors={tile.gradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[
                  styles.sportTileBox,
                  tile.sportType === 'MORE' && styles.sportTileMoreBorder,
                ]}
              >
                {tile.image ? (
                  <Image source={tile.image} style={styles.sportTileImage} contentFit="contain" />
                ) : (
                  <Ionicons name="add" size={28} color="#E9D5FF" />
                )}
              </LinearGradient>
              <Text style={styles.sportTileLabel} numberOfLines={1}>
                {tile.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* 4. Upcoming Bookings */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle} accessibilityRole="header">
            Upcoming Bookings
          </Text>
          <Pressable onPress={() => setMyBookingsVisible(true)} hitSlop={8} style={styles.sectionLinkRow}>
            <Text style={styles.sectionLink}>
              {confirmedBookings.length > 0 ? `See all (${confirmedBookings.length})` : 'See all'}
            </Text>
            <Ionicons name="arrow-forward" size={14} color="#60A5FA" />
          </Pressable>
        </View>

        {bookingsResource.isLoading ? (
          <SkeletonProvider>
            <View style={[styles.infoCard, { gap: 8, alignItems: 'flex-start' }]}>
              <SkeletonBox width="45%" height={14} borderRadius={6} />
              <SkeletonBox width="72%" height={12} borderRadius={5} />
            </View>
          </SkeletonProvider>
        ) : bookingsResource.error && myBookings.length === 0 ? (
          <Pressable onPress={() => void reloadAll()} style={styles.infoCard} accessibilityRole="button">
            <Text style={styles.infoCardTitle}>{bookingsResource.error}</Text>
            <Text style={styles.infoCardSubtitle}>Tap to try again.</Text>
          </Pressable>
        ) : latestBooking ? (
          <Pressable
            onPress={() => setActivePassBooking(latestBooking)}
            style={({ pressed }) => [styles.activeBookingCard, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="View active booking QR pass"
          >
            <LinearGradient
              colors={isDark ? ['rgba(20, 184, 166, 0.14)', 'rgba(15, 23, 42, 0.92)'] : ['#ECFEFF', '#FFFFFF']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
              pointerEvents="none"
            />
            <View style={styles.activeBookingHeader}>
              <View style={styles.activeBadgeRow}>
                <View style={styles.activeBadgePill}>
                  <View style={styles.activeDot} />
                  <Text style={styles.activeBadgeText}>ACTIVE PASS</Text>
                </View>
                <Text style={styles.activeSportType}>
                  {formatSportLabel(latestBooking.sportType)}
                </Text>
              </View>
              <View style={styles.qrPassPill}>
                <Ionicons name="qr-code-outline" size={13} color="#60A5FA" />
                <Text style={styles.qrPassPillText}>View QR</Text>
              </View>
            </View>

            <Text style={styles.activeCourtTitle} numberOfLines={1}>
              {latestBooking.facilityName || 'Campus Court'}
            </Text>

            <View style={styles.activeTimeRow}>
              <Ionicons name="time-outline" size={14} color="#14B8A6" />
              <Text style={styles.activeTimeText}>
                {latestBooking.bookingDate} • {latestBooking.startTime?.slice(0, 5)} -{' '}
                {latestBooking.endTime?.slice(0, 5)}
              </Text>
            </View>

            {playersSummary ? (
              <View style={styles.playersRow}>
                <View style={styles.playerAvatarStack}>
                  <View style={[styles.playerMiniAvatar, { backgroundColor: '#7138E8', zIndex: 3 }]}>
                    <Ionicons name="person" size={10} color="#FFFFFF" />
                  </View>
                  <View style={[styles.playerMiniAvatar, { backgroundColor: '#14B8A6', marginLeft: -7, zIndex: 2 }]}>
                    <Ionicons name="person" size={10} color="#FFFFFF" />
                  </View>
                </View>
                <Text style={styles.playersText} numberOfLines={1}>
                  {playersSummary}
                </Text>
              </View>
            ) : null}
          </Pressable>
        ) : (
          <View style={styles.infoCard}>
            <Text style={styles.infoCardTitle}>Your next game starts here</Text>
            <Text style={styles.infoCardSubtitle}>
              Book a court or join a game with others on campus.
            </Text>
          </View>
        )}

        {/* 5. Find Teammates */}
        <Pressable
          onPress={() => setFindPlayersVisible(true)}
          style={({ pressed }) => [styles.teammateCard, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Join Game"
        >
          <LinearGradient
            colors={isDark ? ['rgba(37, 99, 235, 0.18)', 'rgba(113, 56, 232, 0.12)'] : ['#EEF2FF', '#F5F3FF']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />
          <View style={styles.teammateCardIconCircle}>
            <Ionicons name="people" size={20} color="#93C5FD" />
          </View>
          <View style={styles.teammateCardContent}>
            <Text style={styles.teammateCardTitle}>Looking for teammates? 🤝</Text>
            <Text style={styles.teammateCardSubtitle}>
              Join an open game or invite friends to yours.
              {openGamesCount > 0 ? `\n${openGamesCount} ${openGamesCount === 1 ? 'game' : 'games'} seeking players!` : ''}
            </Text>
          </View>
          <View style={styles.joinGameBtn}>
            <Text style={styles.joinGameBtnText}>Join Game</Text>
            <Ionicons name="arrow-forward" size={13} color="#FFFFFF" />
          </View>
        </Pressable>

        {/* 6. Campus Venues */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle} accessibilityRole="header">
            Campus Venues
          </Text>
          <Pressable onPress={handleOpenAllSports} hitSlop={8} style={styles.sectionLinkRow}>
            <Text style={styles.sectionLink}>Browse</Text>
            <Ionicons name="arrow-forward" size={14} color="#60A5FA" />
          </Pressable>
        </View>

        <View style={styles.venuesList}>
          {campusVenues.map((venue) => {
            const accent = SPORT_ACCENT_COLOR[venue.sportType] ?? '#2563EB';
            const sportImg = SPORT_IMAGE_MAP[venue.sportType];
            return (
              <Pressable
                key={venue.id}
                onPress={() => handleOpenSportBooking(venue.sportType)}
                style={({ pressed }) => [styles.venueRowCard, pressed && styles.pressed]}
                accessibilityRole="button"
                accessibilityLabel={venue.name}
              >
                <View style={[styles.venueIconBox, { backgroundColor: `${accent}24`, borderColor: `${accent}55` }]}>
                  {sportImg ? (
                    <Image source={sportImg} style={styles.venueIconImage} contentFit="contain" />
                  ) : (
                    <Ionicons name="trophy-outline" size={20} color={accent} />
                  )}
                </View>

                <View style={styles.venueRowText}>
                  <Text style={styles.venueRowTitle} numberOfLines={1}>
                    {venue.name}
                  </Text>
                  <Text style={styles.venueRowSubtitle} numberOfLines={1}>
                    {venue.courtCount} {venue.courtCount === 1 ? 'court' : 'courts'} available · {venue.location}
                  </Text>
                </View>

                <View style={styles.venueChevron}>
                  <Ionicons name="chevron-forward" size={16} color={Colors.text.secondary} />
                </View>
              </Pressable>
            );
          })}
        </View>

        {/* Bottom Refresh Button */}
        <Pressable onPress={() => void reloadAll()} style={styles.refreshSportsBtn}>
          <Ionicons name="refresh" size={15} color="#60A5FA" />
          <Text style={styles.refreshSportsText}>Refresh Sports</Text>
        </Pressable>
      </ScrollView>

      {/* Modals (delay incoming Modal on iOS so the outgoing Modal finishes dismissing) */}
      <ChooseSportModal
        visible={chooseSportVisible}
        onClose={() => {
          setChooseSportVisible(false);
          setSelectedSportForBooking(null);
        }}
        initialSport={selectedSportForBooking}
        onBookingSuccess={(newBooking) => {
          setChooseSportVisible(false);
          void reloadAll();
          setTimeout(() => setCelebrationBooking(newBooking), Platform.OS === 'ios' ? 350 : 0);
        }}
      />

      <FindPlayersModal
        visible={findPlayersVisible}
        onClose={() => setFindPlayersVisible(false)}
        onJoinSuccess={(joined) => {
          setFindPlayersVisible(false);
          void reloadAll();
          setTimeout(() => setCelebrationBooking(joined), Platform.OS === 'ios' ? 350 : 0);
        }}
      />

      <BookingSuccessAnimationModal
        visible={Boolean(celebrationBooking)}
        booking={celebrationBooking}
        onProceedToPass={() => {
          const bk = celebrationBooking;
          setCelebrationBooking(null);
          setTimeout(() => setActivePassBooking(bk), Platform.OS === 'ios' ? 350 : 0);
        }}
      />

      <MyBookingsModal
        visible={myBookingsVisible}
        onClose={() => setMyBookingsVisible(false)}
        bookings={myBookings}
        onSelectBooking={(bk) => {
          setMyBookingsVisible(false);
          setTimeout(() => setActivePassBooking(bk), Platform.OS === 'ios' ? 350 : 0);
        }}
      />

      <CourtPassModal
        visible={Boolean(activePassBooking)}
        booking={activePassBooking}
        onClose={() => setActivePassBooking(null)}
        onCancelBooking={handleCancelBooking}
      />

      <AdminSportsControlsModal
        visible={adminControlsVisible}
        onClose={() => setAdminControlsVisible(false)}
        onUpdated={() => void reloadAll()}
      />

      {/* Existing Bottom Navigation Bar */}
      <AppBottomTabs activeTab="services" onTabChange={(tab) => openTab(router, tab)} />
    </View>
  );
}

function createStyles(Colors: ColorTokens, isDark: boolean) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: 'transparent',
    },
    titleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 10,
    },
    adminNavBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 10,
      backgroundColor: 'rgba(37, 99, 235, 0.16)',
      borderWidth: 1,
      borderColor: 'rgba(96, 165, 250, 0.35)',
    },
    adminNavBtnText: {
      fontFamily: Typography.bold,
      fontSize: 11,
      fontWeight: '700',
      color: isDark ? '#60A5FA' : Colors.accent.blue,
    },
    scrollBody: {
      paddingHorizontal: 16,
      paddingTop: 8,
      paddingBottom: 110,
    },
    titleSection: {
      marginTop: 6,
      marginBottom: 16,
    },
    mainTitle: {
      fontFamily: Typography.black,
      fontSize: 32,
      fontWeight: '900',
      color: Colors.text.primary,
      letterSpacing: -0.6,
    },
    mainSubtitle: {
      fontFamily: Typography.medium,
      fontSize: 13.5,
      color: Colors.text.secondary,
      marginTop: 2,
    },
    pressed: {
      opacity: 0.88,
      transform: [{ scale: 0.98 }],
    },
    heroShadowWrap: {
      borderRadius: 24,
      marginBottom: 22,
      shadowColor: '#7138E8',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: isDark ? 0.38 : 0.22,
      shadowRadius: 20,
      elevation: 8,
    },
    heroCard: {
      minHeight: 190,
      borderRadius: 24,
      overflow: 'hidden',
      position: 'relative',
      borderWidth: 1,
      borderColor: 'rgba(196, 181, 253, 0.32)',
      justifyContent: 'center',
    },
    heroGlowOrb: {
      position: 'absolute',
      right: -30,
      top: -40,
      width: 200,
      height: 200,
      borderRadius: 100,
      backgroundColor: 'rgba(167, 139, 250, 0.24)',
    },
    heroLivePill: {
      position: 'absolute',
      top: 12,
      right: 12,
      zIndex: 4,
      backgroundColor: 'rgba(15, 23, 42, 0.58)',
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.2)',
      borderRadius: 999,
      paddingHorizontal: 10,
      paddingVertical: 4,
    },
    heroLiveText: {
      fontFamily: Typography.bold,
      fontSize: 10.5,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    heroIllustration: {
      position: 'absolute',
      right: -12,
      bottom: -4,
      width: 205,
      height: 145,
      zIndex: 1,
    },
    heroCardContent: {
      paddingVertical: 20,
      paddingHorizontal: 20,
      maxWidth: '68%',
      zIndex: 3,
    },
    heroCardTitle: {
      fontFamily: Typography.black,
      fontSize: 22,
      fontWeight: '900',
      color: '#FFFFFF',
      lineHeight: 27,
      letterSpacing: -0.3,
    },
    heroCardSubtitle: {
      fontFamily: Typography.medium,
      fontSize: 12.5,
      color: 'rgba(243, 232, 255, 0.92)',
      marginTop: 6,
      marginBottom: 16,
    },
    heroButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: '#FFFFFF',
      alignSelf: 'flex-start',
      paddingHorizontal: 18,
      paddingVertical: 11,
      borderRadius: 999,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.22,
      shadowRadius: 8,
      elevation: 4,
    },
    heroButtonText: {
      fontFamily: Typography.bold,
      color: '#4C1D95',
      fontSize: 13.5,
      fontWeight: '800',
    },
    eyebrowHeading: {
      fontFamily: Typography.bold,
      fontSize: 11.5,
      fontWeight: '700',
      color: isDark ? '#94A3B8' : Colors.text.secondary,
      letterSpacing: 0.9,
      marginBottom: 12,
    },
    quickSportsRow: {
      flexDirection: 'row',
      gap: 10,
      paddingBottom: 4,
      marginBottom: 22,
    },
    sportTilePress: {
      width: 68,
      alignItems: 'center',
    },
    sportTileBox: {
      width: 60,
      height: 60,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 7,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 5 },
      shadowOpacity: isDark ? 0.35 : 0.16,
      shadowRadius: 8,
      elevation: 4,
    },
    sportTileMoreBorder: {
      borderWidth: 1,
      borderColor: 'rgba(167, 139, 250, 0.4)',
    },
    sportTileImage: {
      width: 44,
      height: 44,
    },
    sportTileLabel: {
      fontFamily: Typography.semiBold,
      fontSize: 11,
      fontWeight: '600',
      color: Colors.text.primary,
      textAlign: 'center',
    },
    sectionHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    sectionTitle: {
      fontFamily: Typography.bold,
      fontSize: 18,
      fontWeight: '800',
      color: Colors.text.primary,
      letterSpacing: -0.2,
    },
    sectionLinkRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    sectionLink: {
      fontFamily: Typography.bold,
      fontSize: 13,
      fontWeight: '700',
      color: isDark ? '#60A5FA' : Colors.accent.blue,
    },
    infoCard: {
      backgroundColor: isDark ? 'rgba(15, 23, 42, 0.85)' : Colors.background.surface,
      borderRadius: 20,
      padding: 18,
      borderWidth: 1,
      borderColor: isDark ? '#1D3553' : Colors.border.subtle,
      marginBottom: 14,
    },
    infoCardTitle: {
      fontFamily: Typography.bold,
      fontSize: 15,
      fontWeight: '700',
      color: Colors.text.primary,
      marginBottom: 4,
    },
    infoCardSubtitle: {
      fontFamily: Typography.regular,
      fontSize: 13,
      color: Colors.text.secondary,
      lineHeight: 18,
    },
    activeBookingCard: {
      borderRadius: 20,
      padding: 16,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: isDark ? 'rgba(20, 184, 166, 0.42)' : 'rgba(20, 184, 166, 0.35)',
      backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
      marginBottom: 14,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: isDark ? 0.32 : 0.08,
      shadowRadius: 12,
      elevation: 4,
    },
    activeBookingHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 10,
    },
    activeBadgeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    activeBadgePill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      backgroundColor: 'rgba(34, 197, 94, 0.16)',
      borderWidth: 1,
      borderColor: 'rgba(34, 197, 94, 0.35)',
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 999,
    },
    activeDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: '#22C55E',
    },
    activeBadgeText: {
      fontFamily: Typography.bold,
      color: '#4ADE80',
      fontSize: 9.5,
      fontWeight: '800',
      letterSpacing: 0.4,
    },
    activeSportType: {
      fontFamily: Typography.bold,
      color: isDark ? '#CBD5E1' : Colors.text.secondary,
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 0.5,
    },
    qrPassPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      backgroundColor: isDark ? 'rgba(37, 99, 235, 0.22)' : 'rgba(37, 99, 235, 0.1)',
      borderWidth: 1,
      borderColor: isDark ? 'rgba(96, 165, 250, 0.35)' : 'rgba(37, 99, 235, 0.25)',
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 10,
    },
    qrPassPillText: {
      fontFamily: Typography.bold,
      color: isDark ? '#93C5FD' : '#2563EB',
      fontSize: 11,
      fontWeight: '700',
    },
    activeCourtTitle: {
      fontFamily: Typography.bold,
      fontSize: 17,
      fontWeight: '800',
      color: Colors.text.primary,
      marginBottom: 4,
    },
    activeTimeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    activeTimeText: {
      fontFamily: Typography.medium,
      fontSize: 12.5,
      color: isDark ? '#5EEAD4' : '#0D9488',
    },
    playersRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 12,
      paddingTop: 10,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(15, 23, 42, 0.08)',
    },
    playerAvatarStack: {
      flexDirection: 'row',
      alignItems: 'center',
      marginRight: 8,
    },
    playerMiniAvatar: {
      width: 22,
      height: 22,
      borderRadius: 11,
      borderWidth: 1.5,
      borderColor: isDark ? '#0F172A' : '#FFFFFF',
      alignItems: 'center',
      justifyContent: 'center',
    },
    playersText: {
      fontFamily: Typography.medium,
      fontSize: 12,
      color: Colors.text.secondary,
      flex: 1,
    },
    teammateCard: {
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: 20,
      padding: 15,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: isDark ? 'rgba(96, 165, 250, 0.28)' : 'rgba(79, 70, 229, 0.18)',
      backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
      marginBottom: 22,
    },
    teammateCardIconCircle: {
      width: 42,
      height: 42,
      borderRadius: 14,
      backgroundColor: 'rgba(37, 99, 235, 0.22)',
      borderWidth: 1,
      borderColor: 'rgba(96, 165, 250, 0.3)',
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },
    teammateCardContent: {
      flex: 1,
      marginRight: 10,
    },
    teammateCardTitle: {
      fontFamily: Typography.bold,
      fontSize: 14.5,
      fontWeight: '800',
      color: Colors.text.primary,
    },
    teammateCardSubtitle: {
      fontFamily: Typography.regular,
      fontSize: 11.5,
      lineHeight: 16,
      color: isDark ? '#CBD5E1' : Colors.text.secondary,
      marginTop: 2,
    },
    joinGameBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: '#2563EB',
      paddingHorizontal: 12,
      paddingVertical: 9,
      borderRadius: 12,
    },
    joinGameBtnText: {
      fontFamily: Typography.bold,
      fontSize: 12,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    venuesList: {
      gap: 10,
      marginBottom: 16,
    },
    venueRowCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: isDark ? 'rgba(15, 23, 42, 0.82)' : Colors.background.surface,
      borderRadius: 18,
      padding: 12,
      borderWidth: 1,
      borderColor: isDark ? '#1D3553' : Colors.border.subtle,
    },
    venueIconBox: {
      width: 48,
      height: 48,
      borderRadius: 14,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },
    venueIconImage: {
      width: 34,
      height: 34,
    },
    venueRowText: {
      flex: 1,
      minWidth: 0,
    },
    venueRowTitle: {
      fontFamily: Typography.bold,
      fontSize: 14.5,
      fontWeight: '700',
      color: Colors.text.primary,
    },
    venueRowSubtitle: {
      fontFamily: Typography.regular,
      fontSize: 12,
      color: Colors.text.secondary,
      marginTop: 2,
    },
    venueChevron: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(15, 23, 42, 0.05)',
      alignItems: 'center',
      justifyContent: 'center',
      marginLeft: 8,
    },
    refreshSportsBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingVertical: 14,
      marginTop: 4,
      marginBottom: 16,
    },
    refreshSportsText: {
      fontFamily: Typography.bold,
      color: isDark ? '#60A5FA' : Colors.accent.blue,
      fontSize: 13.5,
      fontWeight: '700',
    },
  });
}
