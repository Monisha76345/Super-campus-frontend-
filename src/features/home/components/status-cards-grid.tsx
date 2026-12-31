import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useEffectEvent, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { SkeletonBox, SkeletonProvider, useAppAlert } from '@/components/ui';
import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { HOME_GLASS } from '@/features/home/constants/home-glass.constants';
import { tintTile } from '@/features/home/utils/tint';
import { useActiveOutpass } from '@/features/outpass';
import {
  CourtPassModal,
  type SportsBooking,
  useCancelSportsBooking,
  useMySportsBookings,
} from '@/features/sports';
import { errorMessage } from '@/lib/api/error-message';
import { useColors, useThemedStyles } from '@/theme/app-theme';

type StatusCardsGridProps = {
  refreshTrigger?: boolean;
};

const todayIsoDate = () => new Date().toISOString().slice(0, 10);

function pickUpcomingBooking(bookings: SportsBooking[]): SportsBooking | null {
  const today = todayIsoDate();
  const confirmed = bookings.filter((booking) => booking.status === 'CONFIRMED' && booking.bookingDate >= today);
  confirmed.sort(
    (a, b) => a.bookingDate.localeCompare(b.bookingDate) || a.startTime.localeCompare(b.startTime),
  );
  return confirmed[0] ?? null;
}

export function StatusCardsGrid({ refreshTrigger }: StatusCardsGridProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useColors();
  const router = useRouter();
  const { showAlert } = useAppAlert();

  const bookings = useMySportsBookings();
  const { activeOutpass, refetch: refetchOutpass } = useActiveOutpass();
  const cancelBooking = useCancelSportsBooking();
  const upcomingBooking = bookings.data ? pickUpcomingBooking(bookings.data) : null;
  const loading = bookings.isLoading;
  const [passModalBooking, setPassModalBooking] = useState<SportsBooking | null>(null);

  const refreshAll = useEffectEvent(() => {
    void bookings.revalidate();
    void refetchOutpass();
  });

  useEffect(() => {
    if (refreshTrigger) refreshAll();
  }, [refreshTrigger]);

  const handleCancelBooking = async (bookingId: string) => {
    try {
      await cancelBooking.mutate(bookingId);
      setPassModalBooking(null);
      await bookings.revalidate();
    } catch (err) {
      showAlert('Cancel Failed', errorMessage(err, 'Could not cancel booking.'), 'error');
    }
  };

  const getSportIcon = (sportType?: string | null): keyof typeof Ionicons.glyphMap => {
    switch (sportType) {
      case 'BASKETBALL':
        return 'basketball-outline';
      case 'PICKLEBALL':
        return 'tennisball';
      case 'TABLE_TENNIS':
        return 'disc-outline';
      case 'BADMINTON':
      default:
        return 'tennisball-outline';
    }
  };

  const isToday = upcomingBooking?.bookingDate === todayIsoDate();
  const dateLabel = isToday ? 'Today' : upcomingBooking?.bookingDate;

  const formatPassTime = (isoString?: string | null): string => {
    if (!isoString) return '';
    try {
      const d = new Date(isoString);
      if (isNaN(d.getTime())) return isoString;
      const isPassToday = d.toDateString() === new Date().toDateString();
      const hours = String(d.getHours()).padStart(2, '0');
      const minutes = String(d.getMinutes()).padStart(2, '0');
      const timeStr = `${hours}:${minutes}`;
      if (isPassToday) {
        return `Today, ${timeStr}`;
      }
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return `${d.getDate()} ${months[d.getMonth()]}, ${timeStr}`;
    } catch {
      return isoString;
    }
  };

  const bookingTone = upcomingBooking ? colors.accent.sky : colors.accent.indigo;

  const outpassStatus = activeOutpass?.status;
  const outpassTone =
    outpassStatus === 'ACTIVE'
      ? colors.status.success
      : outpassStatus === 'APPROVED'
        ? colors.accent.sky
        : outpassStatus === 'PENDING'
          ? colors.status.warning
          : colors.accent.purple;
  const outpassIcon: keyof typeof Ionicons.glyphMap =
    outpassStatus === 'ACTIVE' ? 'log-out-outline' : outpassStatus === 'APPROVED' ? 'qr-code-outline' : 'timer-outline';
  const outpassBadge =
    outpassStatus === 'ACTIVE'
      ? { icon: 'radio-button-on' as const, label: 'Out' }
      : outpassStatus === 'APPROVED'
        ? { icon: 'checkmark-circle' as const, label: 'Ready' }
        : outpassStatus === 'PENDING'
          ? { icon: 'hourglass-outline' as const, label: 'Review' }
          : null;
  const outpassStatusLabel =
    outpassStatus === 'ACTIVE' ? 'Checked out' : outpassStatus === 'APPROVED' ? 'Gate pass ready' : 'Pending warden';

  return (
    <View style={styles.gridContainer}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={upcomingBooking ? 'Open court pass' : 'Book a court'}
        onPress={() => {
          if (upcomingBooking) {
            setPassModalBooking(upcomingBooking);
          } else {
            router.push('/sports');
          }
        }}
        style={({ pressed }) => [styles.widgetCard, pressed && styles.pressed]}>
        <View style={styles.cardHeaderRow}>
          <View style={[styles.iconBox, tintTile(bookingTone)]}>
            <Ionicons name={getSportIcon(upcomingBooking?.sportType)} size={18} color={bookingTone} />
          </View>
          {upcomingBooking ? (
            <View style={[styles.badge, tintTile(colors.accent.sky)]}>
              <Ionicons name="qr-code-outline" size={11} color={colors.accent.sky} />
              <Text style={[styles.badgeText, { color: colors.accent.sky }]}>Pass</Text>
            </View>
          ) : null}
        </View>

        <Text style={styles.widgetTitle}>Upcoming booking</Text>

        {loading && !upcomingBooking ? (
          <SkeletonProvider>
            <View style={{ gap: 6, marginTop: 4 }}>
              <SkeletonBox width="62%" height={12} borderRadius={5} />
              <SkeletonBox width="85%" height={14} borderRadius={6} />
              <SkeletonBox width="50%" height={11} borderRadius={5} />
            </View>
          </SkeletonProvider>
        ) : upcomingBooking ? (
          <View>
            <View style={styles.statusRow}>
              <View style={[styles.statusDot, { backgroundColor: colors.status.success }]} />
              <Text style={[styles.statusText, { color: colors.status.success }]}>Active pass</Text>
            </View>
            <Text style={styles.primaryLine} numberOfLines={1}>
              {upcomingBooking.facilityName || 'Campus Court'}
            </Text>
            <Text style={styles.accentLine}>
              {dateLabel} · {upcomingBooking.startTime.slice(0, 5)} - {upcomingBooking.endTime?.slice(0, 5)}
            </Text>
          </View>
        ) : (
          <View>
            <View style={styles.statusRow}>
              <View style={[styles.statusDot, styles.statusDotMuted]} />
              <Text style={styles.mutedText}>No upcoming game</Text>
            </View>
            <Text style={styles.mutedText}>Tap to book a court slot.</Text>
          </View>
        )}
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open outpass"
        onPress={() => router.push('/outpass')}
        style={({ pressed }) => [styles.widgetCard, pressed && styles.pressed]}>
        <View style={styles.cardHeaderRow}>
          <View style={[styles.iconBox, tintTile(outpassTone)]}>
            <Ionicons name={outpassIcon} size={18} color={outpassTone} />
          </View>
          {outpassBadge ? (
            <View style={[styles.badge, tintTile(outpassTone)]}>
              <Ionicons name={outpassBadge.icon} size={11} color={outpassTone} />
              <Text style={[styles.badgeText, { color: outpassTone }]}>{outpassBadge.label}</Text>
            </View>
          ) : null}
        </View>

        <Text style={styles.widgetTitle}>
          {activeOutpass?.passType === 'LEAVE' ? 'Hostel leave' : 'Hostel outpass'}
        </Text>

        {activeOutpass ? (
          <View>
            <View style={styles.statusRow}>
              <View style={[styles.statusDot, { backgroundColor: outpassTone }]} />
              <Text style={[styles.statusText, { color: outpassTone }]}>{outpassStatusLabel}</Text>
            </View>
            <Text style={styles.primaryLine} numberOfLines={1}>
              {activeOutpass.destination || 'Campus Exit'}
            </Text>
            <Text style={styles.accentLine} numberOfLines={1}>
              Return by {formatPassTime(activeOutpass.returnTime)}
            </Text>
          </View>
        ) : (
          <View>
            <View style={styles.statusRow}>
              <View style={[styles.statusDot, styles.statusDotMuted]} />
              <Text style={styles.mutedText}>No active request</Text>
            </View>
            <Text style={styles.mutedText}>Apply for outpass leave.</Text>
          </View>
        )}
      </Pressable>

      <CourtPassModal
        visible={Boolean(passModalBooking)}
        booking={passModalBooking}
        onClose={() => setPassModalBooking(null)}
        onCancelBooking={handleCancelBooking}
      />
    </View>
  );
}

function createStyles(colors: ColorTokens) {
  const glass = colors.campusGlass;
  return StyleSheet.create({
    gridContainer: {
      flexDirection: 'row',
      gap: 10,
      marginBottom: 16,
    },
    widgetCard: {
      flex: 1,
      overflow: 'hidden',
      borderRadius: HOME_GLASS.tileRadius,
      borderWidth: 1.4,
      borderColor: glass.cardBorder,
      padding: 14,
      backgroundColor: glass.cardFill,
      shadowColor: '#1E293B',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 10,
      elevation: 3,
    },
    cardHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 10,
    },
    iconBox: {
      width: 38,
      height: 38,
      borderRadius: HOME_GLASS.iconRadius,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    badge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 3,
      paddingHorizontal: 7,
      paddingVertical: 3,
      borderRadius: 8,
      borderWidth: 1,
    },
    badgeText: {
      fontFamily: Typography.bold,
      fontSize: 10,
    },
    widgetTitle: {
      fontFamily: Typography.bold,
      fontSize: 13.5,
      color: glass.textPrimary,
      marginBottom: 4,
    },
    statusRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      marginBottom: 3,
    },
    statusDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
    },
    statusDotMuted: {
      backgroundColor: glass.textMuted,
    },
    statusText: {
      fontFamily: Typography.bold,
      fontSize: 11,
    },
    primaryLine: {
      fontFamily: Typography.bold,
      fontSize: 12,
      color: glass.textPrimary,
      marginTop: 1,
    },
    accentLine: {
      fontFamily: Typography.semiBold,
      fontSize: 11,
      color: glass.accent,
      marginTop: 2,
    },
    mutedText: {
      fontFamily: Typography.regular,
      fontSize: 11,
      lineHeight: 15,
      color: glass.textSecondary,
    },
    loadingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginTop: 4,
    },
    pressed: {
      opacity: 0.85,
      transform: [{ scale: 0.98 }],
    },
  });
}
