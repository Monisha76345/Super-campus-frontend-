import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useAppAlert } from '@/components/ui';
import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { useChatActions } from '@/features/chat';
import { useConnectActions } from '@/features/connect/hooks/use-connect-actions';
import { useMemberProfile } from '@/features/connect/hooks/use-connect-members';
import type { ConnectionAction, ConnectMember } from '@/features/connect/types/connect.types';
import { errorMessage } from '@/lib/api/error-message';
import { useAppTheme } from '@/theme/app-theme';

type ConnectionStatus = NonNullable<ConnectMember['connectionStatus']>;

type MemberProfileScreenProps = {
  member: ConnectMember;
  onBack: () => void;
  onStartChat?: (recipient: {
    userId: string;
    fullName: string;
    initials: string;
    department?: string | null;
  }) => void;
};

export function MemberProfileScreen({ member: initialMember, onStartChat }: MemberProfileScreenProps) {
  const router = useRouter();
  const { scheme, colors: Colors } = useAppTheme();
  const isDark = scheme === 'dark';
  const styles = useMemo(() => createStyles(Colors, isDark), [Colors, isDark]);
  const { showAlert } = useAppAlert();
  const { startDirect } = useChatActions();
  const { sendConnectionRequest, respondToRequest } = useConnectActions();

  const profile = useMemberProfile(initialMember.userId);
  const member = profile.data ?? initialMember;
  const [statusOverride, setStatusOverride] = useState<ConnectionStatus | null>(null);
  const connectionStatus: ConnectionStatus = statusOverride ?? member.connectionStatus ?? 'NONE';
  const connecting = sendConnectionRequest.isPending;
  const responding = respondToRequest.isPending;
  const messaging = startDirect.isPending;
  const refreshing = profile.isLoading || profile.isRefreshing;
  const loadDynamicProfile = profile.refetch;

  const handleSendConnect = async () => {
    if (connecting || connectionStatus !== 'NONE') return;
    try {
      await sendConnectionRequest.mutate(member.userId);
      setStatusOverride('PENDING');
    } catch (err) {
      showAlert('Error', errorMessage(err, 'Could not send connection request.'), 'error');
    }
  };

  const handleRespondRequest = async (action: ConnectionAction) => {
    if (responding) return;
    try {
      if (member.connectionId) await respondToRequest.mutate(member.connectionId, action);
      setStatusOverride(action === 'ACCEPT' ? 'ACCEPTED' : 'NONE');
    } catch (err) {
      showAlert('Error', errorMessage(err, 'Could not respond to request.'), 'error');
    }
  };

  const handleOpenChat = async () => {
    if (messaging) return;
    try {
      await startDirect.mutate(member.userId);
      if (onStartChat) {
        onStartChat({
          userId: member.userId,
          fullName: member.fullName,
          initials: member.initials,
          department: member.department,
        });
      } else {
        router.push({
          pathname: '/inbox',
          params: {
            recipientId: member.userId,
            recipientName: member.fullName,
          },
        });
      }
    } catch {
      router.push('/inbox');
    }
  };

  const graduationYear = useMemo(() => {
    if (member.batch) {
      return member.batch.replace(/Batch\s*/i, '').trim();
    }
    return '2026';
  }, [member.batch]);

  const displayHandle = useMemo(() => {
    if (member.handle) return member.handle;
    if (member.email) return `@${member.email.split('@')[0]}`;
    if (member.usn) return `@${member.usn.toLowerCase()}`;
    return `@${member.fullName.toLowerCase().replace(/\s+/g, '_')}`;
  }, [member.handle, member.email, member.usn, member.fullName]);

  return (
    <View style={styles.root}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Top Header */}
        <View style={styles.headerBar}>
          <Text style={styles.headerTitle} accessibilityRole="header">
            Member profile
          </Text>

          <Pressable
            onPress={loadDynamicProfile}
            hitSlop={12}
            disabled={refreshing}
            style={({ pressed }) => [styles.headerBtn, pressed && styles.pressed]}
            accessibilityLabel="Refresh profile"
            accessibilityRole="button"
          >
            {refreshing ? (
              <ActivityIndicator size="small" color={Colors.primary.accent} />
            ) : (
              <Ionicons name="refresh-outline" size={23} color={Colors.text.primary} />
            )}
          </Pressable>
        </View>

        {/* 1. Hero Profile Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroGlowOrb} pointerEvents="none" />
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>{member.initials || 'TT'}</Text>
          </View>

          <Text style={styles.memberName}>{member.fullName}</Text>
          <View style={styles.handlePill}>
            <Text style={styles.memberHandle}>{displayHandle}</Text>
          </View>
        </View>

        {/* 2. Connection Section Card */}
        <View style={styles.cardContainer}>
          <Text style={styles.cardSectionTitle}>Connection</Text>

          {connectionStatus === 'INCOMING_REQUEST' ? (
            <View style={styles.incomingRequestCard}>
              <View style={styles.incomingHeader}>
                <View style={styles.incomingIconBox}>
                  <Ionicons name="mail-unread" size={20} color="#38BDF8" />
                </View>
                <View style={styles.incomingTextCol}>
                  <Text style={styles.incomingTitle}>Connection request received</Text>
                  <Text style={styles.incomingSub}>
                    {member.fullName} wants to connect with you.
                  </Text>
                </View>
              </View>
              <View style={styles.actionButtonsRow}>
                <Pressable
                  onPress={() => handleRespondRequest('ACCEPT')}
                  disabled={responding}
                  style={({ pressed }) => [
                    styles.acceptBtn,
                    responding && { opacity: 0.8 },
                    pressed && styles.pressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Accept connection"
                >
                  {responding ? (
                    <ActivityIndicator size="small" color="#080B11" />
                  ) : (
                    <>
                      <Ionicons name="checkmark" size={16} color="#080B11" />
                      <Text style={styles.acceptBtnText}>Accept</Text>
                    </>
                  )}
                </Pressable>
                <Pressable
                  onPress={() => handleRespondRequest('DECLINE')}
                  disabled={responding}
                  style={({ pressed }) => [
                    styles.declineBtn,
                    responding && { opacity: 0.8 },
                    pressed && styles.pressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Decline connection"
                >
                  <Ionicons name="close" size={16} color={Colors.text.secondary} />
                  <Text style={styles.declineBtnText}>Decline</Text>
                </Pressable>
              </View>
            </View>
          ) : connectionStatus === 'PENDING' ? (
            <View style={styles.requestSentCard}>
              <View style={styles.requestSentIconBox}>
                <Ionicons name="person-add" size={22} color="#38BDF8" />
              </View>
              <View style={styles.requestSentTextCol}>
                <Text style={styles.requestSentTitle}>Request sent</Text>
                <Text style={styles.requestSentSub}>We’ll let you know when they respond.</Text>
              </View>
            </View>
          ) : connectionStatus === 'ACCEPTED' ? (
            <View style={styles.connectedCard}>
              <Ionicons name="checkmark-circle" size={22} color="#34D399" />
              <View style={styles.requestSentTextCol}>
                <Text style={styles.connectedTitle}>Connected</Text>
                <Text style={styles.connectedSub}>You are connected with this campus member.</Text>
              </View>
            </View>
          ) : (
            <Pressable
              onPress={handleSendConnect}
              disabled={connecting}
              style={({ pressed }) => [
                styles.connectBtn,
                connecting && { opacity: 0.8 },
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Connect with member"
            >
              {connecting ? (
                <ActivityIndicator size="small" color={isDark ? '#080B11' : '#FFFFFF'} />
              ) : (
                <>
                  <Ionicons name="person-add" size={18} color={isDark ? '#080B11' : '#FFFFFF'} />
                  <Text style={styles.connectBtnText}>Connect</Text>
                </>
              )}
            </Pressable>
          )}
        </View>

        {/* 3. Message Button */}
        <Pressable
          onPress={handleOpenChat}
          disabled={messaging}
          style={({ pressed }) => [
            styles.messageBtn,
            messaging && { opacity: 0.8 },
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Message member"
        >
          {messaging ? (
            <ActivityIndicator size="small" color="#C4B5FD" />
          ) : (
            <Text style={styles.messageBtnText}>Message</Text>
          )}
        </Pressable>

        {/* 4. Academic Identity Card */}
        <View style={styles.cardContainer}>
          <Text style={styles.cardSectionTitle}>Academic identity</Text>

          <View style={styles.identityRow}>
            <Text style={styles.identityLabel}>Program</Text>
            <Text style={styles.identityValue}>{member.program || 'Bachelor of Technology'}</Text>
          </View>

          <View style={styles.identityRow}>
            <Text style={styles.identityLabel}>Department</Text>
            <Text style={styles.identityValue}>{member.department || 'AI & Data Science'}</Text>
          </View>

          <View style={styles.identityRowNoBorder}>
            <Text style={styles.identityLabel}>Graduation year</Text>
            <Text style={styles.identityValue}>{graduationYear}</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function createStyles(Colors: ColorTokens, isDark: boolean) {
  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: 'transparent',
    },
    headerBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 10,
      marginBottom: 4,
    },
    headerBtn: {
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 12,
    },
    headerTitle: {
      fontFamily: Typography.bold,
      fontSize: 18,
      fontWeight: '700',
      color: Colors.text.primary,
    },
    scrollContent: {
      paddingHorizontal: 16,
      paddingTop: 8,
      paddingBottom: 40,
    },
    heroCard: {
      backgroundColor: isDark ? '#2D1F5B' : '#313491',
      borderRadius: 24,
      paddingVertical: 22,
      paddingHorizontal: 20,
      marginBottom: 16,
      alignItems: 'center',
      overflow: 'hidden',
      borderWidth: 1.2,
      borderColor: isDark ? 'rgba(167, 139, 250, 0.25)' : 'rgba(49, 52, 145, 0.3)',
      shadowColor: isDark ? '#4338CA' : '#2E3390',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: isDark ? 0.35 : 0.22,
      shadowRadius: 16,
      elevation: 6,
    },
    heroGlowOrb: {
      position: 'absolute',
      right: -28,
      top: -36,
      width: 140,
      height: 140,
      borderRadius: 70,
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
    },
    avatarCircle: {
      width: 72,
      height: 72,
      borderRadius: 36,
      backgroundColor: isDark ? '#134E5E' : 'rgba(255, 255, 255, 0.18)',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 12,
      borderWidth: 2,
      borderColor: isDark ? 'rgba(56, 189, 248, 0.4)' : 'rgba(255, 255, 255, 0.75)',
    },
    avatarText: {
      fontFamily: Typography.black,
      fontSize: 26,
      fontWeight: '900',
      color: isDark ? '#38BDF8' : '#FFFFFF',
      letterSpacing: 1,
    },
    memberName: {
      fontFamily: Typography.black,
      fontSize: 24,
      fontWeight: '900',
      color: '#FFFFFF',
      letterSpacing: -0.3,
      marginBottom: 6,
      textAlign: 'center',
    },
    handlePill: {
      backgroundColor: 'rgba(255, 255, 255, 0.16)',
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.25)',
      borderRadius: 14,
      paddingHorizontal: 12,
      paddingVertical: 4,
    },
    memberHandle: {
      fontFamily: Typography.medium,
      fontSize: 13,
      color: isDark ? '#C4B5FD' : '#FFFFFF',
      fontWeight: '500',
    },
    cardContainer: {
      backgroundColor: isDark ? '#101626' : Colors.background.surface,
      borderRadius: 20,
      borderWidth: isDark ? 1.2 : 1.5,
      borderColor: isDark ? 'rgba(99, 102, 241, 0.18)' : '#CBD5E1',
      padding: 18,
      marginBottom: 14,
      shadowColor: isDark ? '#000' : '#1E293B',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: isDark ? 0.25 : 0.08,
      shadowRadius: 12,
      elevation: 3,
    },
    cardSectionTitle: {
      fontFamily: Typography.bold,
      fontSize: 16,
      fontWeight: '700',
      color: Colors.text.primary,
      marginBottom: 14,
    },
    connectBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      backgroundColor: isDark ? '#A78BFA' : '#313491',
      borderRadius: 24,
      paddingVertical: 14,
      shadowColor: isDark ? '#A78BFA' : '#313491',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.25,
      shadowRadius: 8,
      elevation: 3,
    },
    connectBtnText: {
      fontFamily: Typography.bold,
      fontSize: 15,
      fontWeight: '800',
      color: isDark ? '#080B11' : '#FFFFFF',
    },
    incomingRequestCard: {
      backgroundColor: isDark ? 'rgba(56, 189, 248, 0.08)' : '#F0F9FF',
      borderRadius: 18,
      padding: 16,
      borderWidth: 1.2,
      borderColor: isDark ? 'rgba(56, 189, 248, 0.4)' : '#BAE6FD',
      gap: 14,
    },
    incomingHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    incomingIconBox: {
      width: 38,
      height: 38,
      borderRadius: 12,
      backgroundColor: isDark ? 'rgba(56, 189, 248, 0.2)' : '#E0F2FE',
      alignItems: 'center',
      justifyContent: 'center',
    },
    incomingTextCol: {
      flex: 1,
    },
    incomingTitle: {
      fontFamily: Typography.bold,
      fontSize: 15,
      fontWeight: '700',
      color: isDark ? '#F8FAFC' : '#0369A1',
      marginBottom: 2,
    },
    incomingSub: {
      fontFamily: Typography.regular,
      fontSize: 12,
      color: isDark ? '#94A3B8' : '#0284C7',
    },
    actionButtonsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    acceptBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      backgroundColor: '#38BDF8',
      borderRadius: 20,
      paddingVertical: 10,
      shadowColor: '#38BDF8',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 4,
    },
    acceptBtnText: {
      fontFamily: Typography.bold,
      fontSize: 14,
      fontWeight: '700',
      color: '#080B11',
    },
    declineBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : '#E2E8F0',
      borderRadius: 20,
      paddingVertical: 10,
      borderWidth: 1,
      borderColor: isDark ? 'rgba(255, 255, 255, 0.12)' : '#CBD5E1',
    },
    declineBtnText: {
      fontFamily: Typography.semiBold,
      fontSize: 14,
      fontWeight: '600',
      color: Colors.text.secondary,
    },
    requestSentCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: isDark ? '#0E3B46' : '#E0F2FE',
      borderRadius: 18,
      padding: 16,
      borderWidth: 1,
      borderColor: isDark ? 'rgba(56, 189, 248, 0.35)' : 'rgba(14, 165, 233, 0.4)',
      gap: 12,
    },
    requestSentIconBox: {
      width: 38,
      height: 38,
      borderRadius: 12,
      backgroundColor: isDark ? 'rgba(56, 189, 248, 0.15)' : 'rgba(14, 165, 233, 0.15)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    requestSentTextCol: {
      flex: 1,
    },
    requestSentTitle: {
      fontFamily: Typography.bold,
      fontSize: 15,
      fontWeight: '700',
      color: isDark ? '#F8FAFC' : '#0369A1',
      marginBottom: 2,
    },
    requestSentSub: {
      fontFamily: Typography.regular,
      fontSize: 12,
      color: isDark ? '#94A3B8' : '#0284C7',
    },
    connectedCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: isDark ? 'rgba(16, 185, 129, 0.14)' : '#ECFDF5',
      borderRadius: 18,
      padding: 16,
      borderWidth: 1,
      borderColor: isDark ? 'rgba(52, 211, 153, 0.35)' : '#A7F3D0',
      gap: 12,
    },
    connectedTitle: {
      fontFamily: Typography.bold,
      fontSize: 15,
      fontWeight: '700',
      color: isDark ? '#34D399' : '#047857',
      marginBottom: 2,
    },
    connectedSub: {
      fontFamily: Typography.regular,
      fontSize: 12,
      color: isDark ? '#94A3B8' : '#059669',
    },
    messageBtn: {
      borderWidth: 1.5,
      borderColor: isDark ? 'rgba(167, 139, 250, 0.45)' : '#CBD5E1',
      borderRadius: 24,
      paddingVertical: 14,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 16,
      backgroundColor: isDark ? 'rgba(167, 139, 250, 0.04)' : '#FFFFFF',
      ...(!isDark
        ? {
            shadowColor: '#1E293B',
            shadowOffset: { width: 0, height: 3 },
            shadowOpacity: 0.08,
            shadowRadius: 10,
            elevation: 3,
          }
        : {}),
    },
    messageBtnText: {
      fontFamily: Typography.bold,
      fontSize: 15,
      fontWeight: '700',
      color: isDark ? '#C4B5FD' : '#313491',
    },
    identityRow: {
      marginBottom: 12,
      paddingBottom: 10,
      borderBottomWidth: 1,
      borderBottomColor: isDark ? 'rgba(255, 255, 255, 0.06)' : '#F1F5F9',
    },
    identityRowNoBorder: {
      marginBottom: 0,
    },
    identityLabel: {
      fontFamily: Typography.regular,
      fontSize: 12,
      color: Colors.text.secondary,
      marginBottom: 3,
    },
    identityValue: {
      fontFamily: Typography.bold,
      fontSize: 15,
      fontWeight: '700',
      color: Colors.text.primary,
    },
    pressed: {
      opacity: 0.85,
      transform: [{ scale: 0.98 }],
    },
  });
}
