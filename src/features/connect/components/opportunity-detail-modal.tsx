import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useMemo } from 'react';
import {
  ActivityIndicator,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppAlert } from '@/components/ui';
import type { ColorTokens } from '@/constants/colors';
import { CenteredDialog } from '@/constants/theme';
import { Typography } from '@/constants/fonts';
import type { CampusOpportunity } from '@/features/connect/types/connect.types';
import { errorMessage } from '@/lib/api/error-message';
import { mediaPreviewUrl } from '@/lib/api/media-upload';
import { openDocument } from '@/lib/files/open-document';
import { useAppTheme } from '@/theme/app-theme';

type OpportunityDetailModalProps = {
  opportunity: CampusOpportunity;
  onClose: () => void;
  onMessage: (opportunity: CampusOpportunity) => void;
  onApply: (opportunity: CampusOpportunity) => void;
  isMessaging?: boolean;
};

function getInitials(name?: string | null): string {
  if (!name) return 'CR';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

function resolveRemoteUri(value?: string | null): string | null {
  if (!value) return null;
  if (/^https?:\/\//i.test(value)) return value;
  return mediaPreviewUrl(value);
}

function guessMimeType(name?: string | null): string {
  const lower = (name || '').toLowerCase();
  if (lower.endsWith('.pdf')) return 'application/pdf';
  if (lower.endsWith('.doc')) return 'application/msword';
  if (lower.endsWith('.docx')) {
    return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  }
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  return 'application/octet-stream';
}

export function OpportunityDetailModal({
  opportunity,
  onClose,
  onMessage,
  onApply,
  isMessaging = false,
}: OpportunityDetailModalProps) {
  const { scheme, colors: Colors } = useAppTheme();
  const isDark = scheme === 'dark';
  const styles = useMemo(() => createStyles(Colors, isDark), [Colors, isDark]);
  const insets = useSafeAreaInsets();
  const { showAlert } = useAppAlert();

  const isJob = opportunity.type === 'JOB';
  const accentColor = isJob ? '#F59E0B' : '#10B981';
  const accentSoftBg = isJob ? 'rgba(245, 158, 11, 0.16)' : 'rgba(16, 185, 129, 0.16)';
  const accentBorder = isJob ? 'rgba(245, 158, 11, 0.35)' : 'rgba(16, 185, 129, 0.35)';

  const posterName = opportunity.creatorName || opportunity.company || 'Campus Recruiter';
  const posterRoleLabel = opportunity.creatorRole
    ? `${opportunity.creatorRole.replace(/_/g, ' ')} • Poster`
    : 'Campus Recruiter';
  const posterPhotoUri = resolveRemoteUri(opportunity.creatorPhotoKey);
  const documentUri = resolveRemoteUri(opportunity.documentUrl);

  const handleShare = async () => {
    try {
      const parts = [
        `${opportunity.title} at ${opportunity.company}`,
        opportunity.location ? `Location: ${opportunity.location}` : null,
        opportunity.stipendOrSalary
          ? `${isJob ? 'Salary' : 'Stipend'}: ${opportunity.stipendOrSalary}`
          : null,
        opportunity.deadline ? `Deadline: ${opportunity.deadline}` : null,
        '',
        opportunity.description,
      ].filter((line) => line !== null);
      await Share.share({
        title: opportunity.title,
        message: parts.join('\n'),
      });
    } catch {
      // dismissed
    }
  };

  const handleOpenDocument = async () => {
    if (!documentUri) {
      showAlert(
        'Attached JD / Criteria',
        `File: ${opportunity.documentName || 'Attachment'}\n\nNo downloadable URL is available for this attachment.`,
        'info',
      );
      return;
    }
    const fileName = opportunity.documentName || `${opportunity.title}-JD`;
    try {
      await openDocument({
        url: documentUri,
        fileName,
        mimeType: guessMimeType(opportunity.documentName || opportunity.documentUrl),
        dialogTitle: fileName,
      });
    } catch (err) {
      showAlert('Unable to Open Document', errorMessage(err, 'Could not open the attached document right now.'), 'error');
    }
  };

  const handleOpenApplyUrl = async () => {
    if (!opportunity.applyUrl) return;
    try {
      await Linking.openURL(opportunity.applyUrl);
    } catch {
      showAlert('Unable to Open Link', 'Could not open the external application link.', 'error');
    }
  };

  const handleEmailPoster = async () => {
    if (!opportunity.creatorEmail) return;
    try {
      const subject = encodeURIComponent(`Inquiry: ${opportunity.title} (${opportunity.company})`);
      await Linking.openURL(`mailto:${opportunity.creatorEmail}?subject=${subject}`);
    } catch {
      showAlert('Email Unavailable', 'Could not open an email client on this device.', 'error');
    }
  };

  return (
    <Modal
      visible
      transparent
      statusBarTranslucent
      animationType="fade"
      onRequestClose={onClose}>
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
          accessibilityLabel="Dismiss opportunity details"
        />
        <View style={styles.panel}>
          {/* Header Bar */}
          <View style={styles.headerBar}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close"
              onPress={onClose}
              hitSlop={10}
              style={styles.headerBtn}>
              <Ionicons name="close" size={22} color={Colors.text.primary} />
            </Pressable>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {isJob ? 'Job Details' : 'Internship Details'}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Share opportunity"
              onPress={handleShare}
              hitSlop={10}
              style={styles.headerBtn}>
              <Ionicons name="share-social-outline" size={21} color={Colors.accent.sky} />
            </Pressable>
          </View>

          <ScrollView
            style={styles.scroll}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}>
          {/* Hero Summary Card */}
          <View style={styles.heroCard}>
            <View style={styles.badgeRow}>
              <View style={[styles.typePill, { backgroundColor: accentSoftBg, borderColor: accentBorder }]}>
                <Ionicons
                  name={isJob ? 'briefcase' : 'rocket'}
                  size={12}
                  color={accentColor}
                  style={{ marginRight: 5 }}
                />
                <Text style={[styles.typePillText, { color: accentColor }]}>{opportunity.type}</Text>
              </View>
              {opportunity.deadline ? (
                <View style={styles.deadlinePill}>
                  <Ionicons name="time-outline" size={12} color={isDark ? '#FCD34D' : '#B45309'} />
                  <Text style={styles.deadlinePillText}>Due {opportunity.deadline}</Text>
                </View>
              ) : null}
            </View>

            <View style={styles.heroTitleRow}>
              <View style={[styles.companyLogoCircle, { backgroundColor: accentSoftBg, borderColor: accentBorder }]}>
                <Text style={[styles.companyLogoText, { color: accentColor }]}>
                  {getInitials(opportunity.company)}
                </Text>
              </View>
              <View style={styles.heroTitleCol}>
                <Text style={styles.opportunityTitle}>{opportunity.title}</Text>
                <Text style={styles.companyName}>{opportunity.company}</Text>
              </View>
            </View>
          </View>

          {/* Key Details Card */}
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <View style={[styles.iconWrap, { backgroundColor: 'rgba(56, 189, 248, 0.14)' }]}>
                <Ionicons name="business-outline" size={18} color="#38BDF8" />
              </View>
              <View style={styles.infoCol}>
                <Text style={styles.infoLabel}>Company / Organization</Text>
                <Text style={styles.infoValue}>{opportunity.company}</Text>
              </View>
            </View>

            <View style={[styles.infoRow, !opportunity.stipendOrSalary && !opportunity.deadline && styles.infoRowLast]}>
              <View style={[styles.iconWrap, { backgroundColor: 'rgba(139, 92, 246, 0.15)' }]}>
                <Ionicons name="location-outline" size={18} color="#A78BFA" />
              </View>
              <View style={styles.infoCol}>
                <Text style={styles.infoLabel}>Location</Text>
                <Text style={styles.infoValue}>{opportunity.location}</Text>
              </View>
            </View>

            {opportunity.stipendOrSalary ? (
              <View style={[styles.infoRow, !opportunity.deadline && styles.infoRowLast]}>
                <View style={[styles.iconWrap, { backgroundColor: 'rgba(16, 185, 129, 0.15)' }]}>
                  <Ionicons name="cash-outline" size={18} color="#10B981" />
                </View>
                <View style={styles.infoCol}>
                  <Text style={styles.infoLabel}>{isJob ? 'Salary' : 'Stipend'}</Text>
                  <Text style={[styles.infoValue, styles.compensationValue]}>
                    {opportunity.stipendOrSalary}
                  </Text>
                </View>
              </View>
            ) : null}

            {opportunity.deadline ? (
              <View style={[styles.infoRow, styles.infoRowLast]}>
                <View style={[styles.iconWrap, { backgroundColor: 'rgba(245, 158, 11, 0.15)' }]}>
                  <Ionicons name="calendar-outline" size={18} color="#F59E0B" />
                </View>
                <View style={styles.infoCol}>
                  <Text style={styles.infoLabel}>Application Deadline</Text>
                  <Text style={styles.infoValue}>{opportunity.deadline}</Text>
                </View>
              </View>
            ) : null}
          </View>

          {/* Description Card */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionHeading}>
              {isJob ? 'About this Job' : 'About this Internship'}
            </Text>
            <Text style={styles.descriptionBody}>{opportunity.description}</Text>
          </View>

          {/* Skills & Eligibility Card */}
          {opportunity.skillsAndEligibility ? (
            <View style={styles.sectionCard}>
              <Text style={styles.sectionHeading}>Skills & Eligibility</Text>
              <Text style={styles.descriptionBody}>{opportunity.skillsAndEligibility}</Text>
            </View>
          ) : null}

          {/* Attached Document Card */}
          {opportunity.documentName || opportunity.documentUrl ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open attached document"
              onPress={() => void handleOpenDocument()}
              style={({ pressed }) => [styles.docCard, pressed && styles.pressed]}>
              <View style={[styles.iconWrap, { backgroundColor: 'rgba(56, 189, 248, 0.14)' }]}>
                <Ionicons name="document-text-outline" size={20} color="#38BDF8" />
              </View>
              <View style={styles.infoCol}>
                <Text style={styles.infoLabel}>Attached JD / Criteria Document</Text>
                <Text style={styles.infoValue} numberOfLines={1}>
                  {opportunity.documentName || 'View attached document'}
                </Text>
              </View>
              <Ionicons name="open-outline" size={18} color="#38BDF8" />
            </Pressable>
          ) : null}

          {/* External Application URL Card */}
          {opportunity.applyUrl ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open external application link"
              onPress={() => void handleOpenApplyUrl()}
              style={({ pressed }) => [styles.docCard, pressed && styles.pressed]}>
              <View style={[styles.iconWrap, { backgroundColor: 'rgba(37, 99, 235, 0.16)' }]}>
                <Ionicons name="link-outline" size={20} color="#60A5FA" />
              </View>
              <View style={styles.infoCol}>
                <Text style={styles.infoLabel}>External Application Link</Text>
                <Text style={[styles.infoValue, styles.linkValue]} numberOfLines={1}>
                  {opportunity.applyUrl}
                </Text>
              </View>
              <Ionicons name="open-outline" size={18} color="#60A5FA" />
            </Pressable>
          ) : null}

          {/* Posted By / Recruiter Card */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionHeading}>{isJob ? 'Posted By / Recruiter' : 'Posted By'}</Text>
            <View style={styles.posterRow}>
              {posterPhotoUri ? (
                <Image source={{ uri: posterPhotoUri }} style={styles.posterAvatarImage} contentFit="cover" />
              ) : (
                <View style={styles.posterAvatarCircle}>
                  <Text style={styles.posterAvatarText}>{getInitials(posterName)}</Text>
                </View>
              )}
              <View style={styles.infoCol}>
                <Text style={styles.posterName}>{posterName}</Text>
                <Text style={styles.posterRole}>{posterRoleLabel}</Text>
                {opportunity.creatorEmail ? (
                  <Pressable onPress={() => void handleEmailPoster()} hitSlop={6}>
                    <Text style={styles.posterEmail}>{opportunity.creatorEmail}</Text>
                  </Pressable>
                ) : null}
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Message ${posterName}`}
                onPress={() => onMessage(opportunity)}
                disabled={isMessaging}
                style={({ pressed }) => [styles.posterChatBtn, pressed && styles.pressed]}>
                {isMessaging ? (
                  <ActivityIndicator size="small" color="#38BDF8" />
                ) : (
                  <Ionicons name="chatbubble-ellipses" size={18} color="#38BDF8" />
                )}
              </Pressable>
            </View>
          </View>
        </ScrollView>

        {/* Footer Actions */}
        <View style={styles.footerBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Message owner or recruiter"
            onPress={() => onMessage(opportunity)}
            disabled={isMessaging}
            style={({ pressed }) => [styles.messageBtn, pressed && styles.pressed]}>
            {isMessaging ? (
              <ActivityIndicator size="small" color={Colors.accent.sky} style={{ marginRight: 6 }} />
            ) : (
              <Ionicons name="chatbubble-ellipses-outline" size={17} color={Colors.accent.sky} style={{ marginRight: 6 }} />
            )}
            <Text style={styles.messageBtnText}>Message</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Apply Now"
            onPress={() => onApply(opportunity)}
            style={({ pressed }) => [styles.applyBtn, pressed && styles.pressed]}>
            <Ionicons name="paper-plane" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
            <Text style={styles.applyBtnText}>Apply Now</Text>
          </Pressable>
        </View>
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
    panel: {
      width: '100%',
      maxWidth: 420,
      maxHeight: CenteredDialog.maxHeight,
      backgroundColor: isDark ? '#080F1E' : Colors.campusGlass.dialogFill,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: isDark ? '#1D3553' : Colors.campusGlass.modalBorder,
      overflow: 'hidden',
      boxShadow: Colors.campusGlass.shadowModal,
    },
    scroll: {
      flexShrink: 1,
    },
    headerBar: {
      height: 54,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 14,
      borderBottomWidth: 1,
      borderBottomColor: isDark ? '#1D3553' : Colors.campusGlass.cardBorder,
    },
    headerBtn: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerTitle: {
      fontFamily: Typography.bold,
      fontSize: 16,
      fontWeight: '700',
      color: Colors.text.primary,
      flex: 1,
      textAlign: 'center',
      marginHorizontal: 8,
    },
    scrollContent: {
      padding: 16,
    },
    pressed: {
      opacity: 0.84,
      transform: [{ scale: 0.985 }],
    },
    heroCard: {
      backgroundColor: isDark ? 'rgba(15, 23, 42, 0.88)' : Colors.campusGlass.cardFill,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: isDark ? '#1D3553' : Colors.campusGlass.cardBorder,
      padding: 16,
      marginBottom: 14,
    },
    badgeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
      marginBottom: 14,
    },
    typePill: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      borderWidth: 1,
    },
    typePillText: {
      fontFamily: Typography.bold,
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 0.4,
    },
    deadlinePill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: 999,
      backgroundColor: 'rgba(245, 158, 11, 0.14)',
    },
    deadlinePillText: {
      fontFamily: Typography.semiBold,
      fontSize: 11,
      color: isDark ? '#FCD34D' : '#B45309',
    },
    heroTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    companyLogoCircle: {
      width: 52,
      height: 52,
      borderRadius: 16,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    companyLogoText: {
      fontFamily: Typography.black,
      fontSize: 18,
      fontWeight: '800',
    },
    heroTitleCol: {
      flex: 1,
    },
    opportunityTitle: {
      fontFamily: Typography.bold,
      fontSize: 20,
      fontWeight: '800',
      color: Colors.text.primary,
      lineHeight: 26,
    },
    companyName: {
      fontFamily: Typography.semiBold,
      fontSize: 13.5,
      color: Colors.accent.sky,
      marginTop: 2,
    },
    infoCard: {
      backgroundColor: isDark ? 'rgba(15, 23, 42, 0.85)' : Colors.campusGlass.cardFill,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: isDark ? '#1D3553' : Colors.campusGlass.cardBorder,
      paddingHorizontal: 14,
      paddingVertical: 4,
      marginBottom: 14,
    },
    infoRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: isDark ? 'rgba(255, 255, 255, 0.1)' : Colors.campusGlass.cardBorder,
      gap: 12,
    },
    infoRowLast: {
      borderBottomWidth: 0,
    },
    iconWrap: {
      width: 38,
      height: 38,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    infoCol: {
      flex: 1,
      minWidth: 0,
    },
    infoLabel: {
      fontFamily: Typography.regular,
      fontSize: 11,
      color: isDark ? '#94A3B8' : '#64748B',
    },
    infoValue: {
      fontFamily: Typography.semiBold,
      fontSize: 13.5,
      fontWeight: '600',
      color: Colors.text.primary,
      marginTop: 2,
    },
    compensationValue: {
      color: '#10B981',
      fontWeight: '700',
    },
    linkValue: {
      color: Colors.accent.blue,
    },
    sectionCard: {
      backgroundColor: isDark ? 'rgba(15, 23, 42, 0.85)' : Colors.campusGlass.cardFill,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: isDark ? '#1D3553' : Colors.campusGlass.cardBorder,
      padding: 16,
      marginBottom: 14,
    },
    sectionHeading: {
      fontFamily: Typography.bold,
      fontSize: 15,
      fontWeight: '700',
      color: Colors.text.primary,
      marginBottom: 8,
    },
    descriptionBody: {
      fontFamily: Typography.regular,
      fontSize: 13.5,
      lineHeight: 22,
      color: isDark ? '#CBD5E1' : '#334155',
    },
    docCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      backgroundColor: isDark ? 'rgba(15, 23, 42, 0.85)' : Colors.campusGlass.cardFill,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: isDark ? '#1D3553' : Colors.campusGlass.cardBorder,
      padding: 14,
      marginBottom: 14,
    },
    posterRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    posterAvatarImage: {
      width: 44,
      height: 44,
      borderRadius: 22,
    },
    posterAvatarCircle: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: 'rgba(56, 189, 248, 0.18)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    posterAvatarText: {
      fontFamily: Typography.bold,
      fontSize: 14,
      fontWeight: '700',
      color: Colors.accent.sky,
    },
    posterName: {
      fontFamily: Typography.bold,
      fontSize: 14,
      color: Colors.text.primary,
    },
    posterRole: {
      fontFamily: Typography.regular,
      fontSize: 12,
      color: Colors.text.secondary,
      marginTop: 1,
    },
    posterEmail: {
      fontFamily: Typography.medium,
      fontSize: 12,
      color: Colors.accent.blue,
      marginTop: 3,
    },
    posterChatBtn: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: 'rgba(56, 189, 248, 0.14)',
      borderWidth: 1,
      borderColor: 'rgba(56, 189, 248, 0.3)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    footerBar: {
      flexDirection: 'row',
      gap: 10,
      backgroundColor: isDark ? '#080F1E' : Colors.campusGlass.dialogFill,
      borderTopWidth: 1,
      borderTopColor: isDark ? '#1D3553' : Colors.campusGlass.cardBorder,
      paddingHorizontal: 16,
      paddingTop: 12,
      paddingBottom: 16,
    },
    messageBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      height: 48,
      borderRadius: 14,
      backgroundColor: isDark ? 'rgba(56, 189, 248, 0.12)' : 'rgba(37, 99, 235, 0.08)',
      borderWidth: 1,
      borderColor: isDark ? 'rgba(56, 189, 248, 0.35)' : 'rgba(37, 99, 235, 0.25)',
    },
    messageBtnText: {
      fontFamily: Typography.bold,
      fontSize: 14,
      fontWeight: '700',
      color: Colors.accent.sky,
    },
    applyBtn: {
      flex: 1.25,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      height: 48,
      borderRadius: 14,
      backgroundColor: '#2563EB',
    },
    applyBtnText: {
      fontFamily: Typography.bold,
      fontSize: 14,
      fontWeight: '700',
      color: '#FFFFFF',
    },
  });
}
