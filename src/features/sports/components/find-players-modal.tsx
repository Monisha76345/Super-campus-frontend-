import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppAlert } from '@/components/ui';
import type { ColorTokens } from '@/constants/colors';
import { CenteredDialog } from '@/constants/theme';
import { errorMessage } from '@/lib/api/error-message';
import { firstIssueMessage } from '@/lib/validation/field-errors';
import { useAppTheme } from '@/theme/app-theme';

import { useJoinGameByCode } from '@/features/sports/hooks/use-sports-booking-actions';
import { useOpenGames } from '@/features/sports/hooks/use-sports-bookings';
import { inviteCodeSchema } from '@/features/sports/schemas/sports.schema';
import type { SportsBooking } from '@/features/sports/types/sports.types';

type FindPlayersModalProps = {
  visible: boolean;
  onClose: () => void;
  onJoinSuccess: (booking: SportsBooking) => void;
};

export function FindPlayersModal({
  visible,
  onClose,
  onJoinSuccess,
}: FindPlayersModalProps) {
  const insets = useSafeAreaInsets();
  const { scheme, colors: Colors } = useAppTheme();
  const isDark = scheme === 'dark';
  const styles = useMemo(() => createStyles(Colors, isDark), [Colors, isDark]);

  const { showAlert } = useAppAlert();
  const gamesResource = useOpenGames(visible);
  const joinGame = useJoinGameByCode();
  const openGames = gamesResource.data ?? [];
  const loadingGames = gamesResource.isLoading;
  const joiningCode = joinGame.isPending;

  const [inviteCode, setInviteCode] = useState('');
  const [joiningGameId, setJoiningGameId] = useState<string | null>(null);

  const handleJoinWithCode = async (codeToJoin?: string) => {
    const parsed = inviteCodeSchema.safeParse(codeToJoin || inviteCode);
    if (!parsed.success) {
      showAlert('Invitation Code Required', firstIssueMessage(parsed.error), 'warning');
      return;
    }

    try {
      const booking = await joinGame.mutate(parsed.data);
      setInviteCode('');
      onClose();
      onJoinSuccess(booking);
    } catch (err) {
      showAlert('Could Not Join Game', errorMessage(err, 'Invalid or expired invitation code.'), 'error');
    } finally {
      setJoiningGameId(null);
    }
  };

  return (
    <Modal visible={visible} transparent statusBarTranslucent animationType="fade" onRequestClose={onClose}>
      <View
        style={[
          styles.backdrop,
          {
            paddingTop: Math.max(insets.top, 20),
            paddingBottom: Math.max(insets.bottom, 20),
          },
        ]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Dismiss find players"
        />
        <View style={styles.container}>
          {/* Top Bar */}
          <View style={styles.topBar}>
            <Text style={styles.topBarTitle}>Find players</Text>
            <Pressable onPress={onClose} style={styles.backBtn} hitSlop={10} accessibilityLabel="Close">
              <Ionicons name="close" size={22} color={Colors.text.primary} />
            </Pressable>
          </View>

          <ScrollView
            style={styles.scroll}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
          {/* Hero Header */}
          <Text style={styles.heroTitle}>Good players. Better people.</Text>
          <Text style={styles.heroSubtitle}>
            Join a campus game or use an invitation from a friend. Your place is confirmed only
            when the server accepts it.
          </Text>

          {/* Invitation Code Section */}
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Invitation code"
              placeholderTextColor={Colors.text.tertiary}
              value={inviteCode}
              onChangeText={setInviteCode}
              autoCapitalize="characters"
            />
          </View>

          <Pressable
            disabled={joiningCode || !inviteCode.trim()}
            onPress={() => handleJoinWithCode()}
            style={[
              styles.joinCodeBtn,
              (!inviteCode.trim() || joiningCode) && styles.joinCodeBtnDisabled,
            ]}
          >
            {joiningCode ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.joinCodeBtnText}>Join with code</Text>
            )}
          </Pressable>

          {/* Section: Open Games */}
          <Text style={styles.sectionHeader}>Open games</Text>

          {loadingGames ? (
            <View style={{ paddingVertical: 30, alignItems: 'center' }}>
              <ActivityIndicator
                size="large"
                color={isDark ? '#38BDF8' : Colors.primary.main}
              />
            </View>
          ) : gamesResource.error && openGames.length === 0 ? (
            <Pressable onPress={gamesResource.refetch} style={styles.emptyCard} accessibilityRole="button">
              <Text style={styles.emptyCardTitle}>{gamesResource.error}</Text>
              <Text style={styles.emptyCardBody}>Tap to try again.</Text>
            </Pressable>
          ) : openGames.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyCardTitle}>Be the first to bring people together</Text>
              <Text style={styles.emptyCardBody}>
                Book a court and turn on ‘Invite campus players’.
              </Text>
            </View>
          ) : (
            <View style={styles.gamesList}>
              {openGames.map((game) => {
                const spotsRemaining = Math.max(0, game.maxPlayers - game.currentPlayersCount);
                const isJoiningThis = joiningGameId === game.id;
                return (
                  <View key={game.id} style={styles.gameCard}>
                    <View style={styles.gameHeaderRow}>
                      <View style={styles.gameHeaderLeft}>
                        <Text style={styles.gameCourtTitle}>
                          {game.facilityName || 'Campus Court'}
                        </Text>
                        <Text style={styles.gameTimeSubtitle}>
                          {game.bookingDate} · {game.startTime?.slice(0, 5)} -{' '}
                          {game.endTime?.slice(0, 5)}
                        </Text>
                      </View>
                      <View style={styles.spotsBadge}>
                        <Ionicons
                          name="people"
                          size={12}
                          color={isDark ? '#38BDF8' : Colors.primary.main}
                        />
                        <Text style={styles.spotsBadgeText}>
                          {game.currentPlayersCount} / {game.maxPlayers}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.hostRow}>
                      <Text style={styles.hostText}>
                        Hosted by <Text style={{ color: Colors.text.primary }}>{game.userName}</Text>
                      </Text>
                      <Text style={styles.spotsLeftText}>{spotsRemaining} spot(s) left</Text>
                    </View>

                    {game.notes ? (
                      <Text style={styles.gameNotes} numberOfLines={2}>
                        “{game.notes}”
                      </Text>
                    ) : null}

                    <Pressable
                      disabled={isJoiningThis || spotsRemaining <= 0}
                      onPress={() => {
                        setJoiningGameId(game.id);
                        handleJoinWithCode(game.inviteCode);
                      }}
                      style={styles.joinGameActionBtn}
                    >
                      {isJoiningThis ? (
                        <ActivityIndicator size="small" color="#FFFFFF" />
                      ) : (
                        <>
                          <Text style={styles.joinGameActionBtnText}>Join Game</Text>
                          <Ionicons name="arrow-forward" size={14} color="#FFFFFF" />
                        </>
                      )}
                    </Pressable>
                  </View>
                );
              })}
            </View>
          )}
        </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function createStyles(Colors: ColorTokens, isDark: boolean) {
  return StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: Colors.campusGlass.modalBackdrop,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: CenteredDialog.screenInset,
    },
    container: {
      width: '100%',
      maxWidth: 420,
      maxHeight: CenteredDialog.maxHeight,
      backgroundColor: Colors.campusGlass.dialogFill,
      borderRadius: 24,
      borderWidth: isDark ? 1 : 1.5,
      borderColor: isDark ? Colors.campusGlass.modalBorder : '#CBD5E1',
      paddingHorizontal: 18,
      paddingTop: 18,
      paddingBottom: 12,
      overflow: 'hidden',
      boxShadow: Colors.campusGlass.shadowModal,
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 14,
    },
    backBtn: {
      padding: 6,
    },
    topBarTitle: {
      fontSize: 20,
      fontWeight: '800',
      color: Colors.text.primary,
    },
    scroll: {
      flexShrink: 1,
    },
    scrollContent: {
      paddingBottom: 12,
    },
    heroTitle: {
      fontSize: 26,
      fontWeight: '900',
      color: Colors.text.primary,
      lineHeight: 32,
      marginBottom: 8,
    },
    heroSubtitle: {
      fontSize: 14,
      color: Colors.text.secondary,
      lineHeight: 20,
      marginBottom: 24,
    },
    inputContainer: {
      backgroundColor: Colors.background.surface,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      paddingHorizontal: 16,
      height: 52,
      justifyContent: 'center',
      marginBottom: 14,
    },
    input: {
      color: Colors.text.primary,
      fontSize: 15,
    },
    joinCodeBtn: {
      backgroundColor: isDark ? '#1E293B' : Colors.primary.main,
      borderRadius: 14,
      height: 48,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 32,
    },
    joinCodeBtnDisabled: {
      opacity: 0.5,
    },
    joinCodeBtnText: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '700',
    },
    sectionHeader: {
      fontSize: 20,
      fontWeight: '800',
      color: Colors.text.primary,
      marginBottom: 14,
    },
    emptyCard: {
      backgroundColor: Colors.background.surface,
      borderRadius: 18,
      padding: 22,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: isDark ? 0.2 : 0.05,
      shadowRadius: 3,
      elevation: 1,
    },
    emptyCardTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: Colors.text.primary,
      marginBottom: 6,
    },
    emptyCardBody: {
      fontSize: 13,
      color: Colors.text.secondary,
      lineHeight: 18,
    },
    gamesList: {
      gap: 12,
    },
    gameCard: {
      backgroundColor: Colors.background.surface,
      borderRadius: 18,
      padding: 16,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: isDark ? 0.2 : 0.05,
      shadowRadius: 3,
      elevation: 1,
    },
    gameHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 8,
    },
    gameHeaderLeft: {
      flex: 1,
      marginRight: 10,
    },
    gameCourtTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: Colors.text.primary,
    },
    gameTimeSubtitle: {
      fontSize: 12,
      color: Colors.text.secondary,
      marginTop: 2,
    },
    spotsBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: isDark ? 'rgba(56, 189, 248, 0.15)' : 'rgba(37, 99, 235, 0.1)',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 8,
    },
    spotsBadgeText: {
      color: isDark ? '#38BDF8' : Colors.primary.main,
      fontSize: 11,
      fontWeight: '700',
    },
    hostRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 8,
    },
    hostText: {
      fontSize: 12,
      color: Colors.text.tertiary,
    },
    spotsLeftText: {
      fontSize: 12,
      color: '#10B981',
      fontWeight: '600',
    },
    gameNotes: {
      fontSize: 12,
      color: Colors.text.secondary,
      backgroundColor: isDark ? '#111827' : 'rgba(15, 23, 42, 0.04)',
      padding: 8,
      borderRadius: 8,
      marginBottom: 12,
      fontStyle: 'italic',
    },
    joinGameActionBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      backgroundColor: Colors.primary.main,
      paddingVertical: 10,
      borderRadius: 12,
    },
    joinGameActionBtnText: {
      color: '#FFFFFF',
      fontSize: 13,
      fontWeight: '700',
    },
  });
}
