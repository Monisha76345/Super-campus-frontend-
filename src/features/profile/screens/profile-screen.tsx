import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ActivityIndicator, Linking, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlowBackground, openGlobalImageCropper, useAppAlert } from '@/components/ui';
import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { CsvDirectoryImportModal, ReportedContentModal } from '@/features/admin';
import { useAuthSession, useAuthedImageSource, useSessionAuth } from '@/features/auth';
import { BlockedUsersModal } from '@/features/profile/components/blocked-users-modal';
import { ProfileAddButton } from '@/features/profile/components/profile-add-button';
import { ProfileEditModal } from '@/features/profile/components/profile-edit-modal';
import { ProfileEducationModal } from '@/features/profile/components/profile-education-modal';
import { ProfileEntryList } from '@/features/profile/components/profile-entry-list';
import { ProfileExperienceModal } from '@/features/profile/components/profile-experience-modal';
import { ProfileGlassSheet } from '@/features/profile/components/profile-glass-sheet';
import { ProfileHero } from '@/features/profile/components/profile-hero';
import { ProfileIdentityCard } from '@/features/profile/components/profile-identity-card';
import { ProfileMenuRow } from '@/features/profile/components/profile-menu-row';
import { ProfilePhotoHint } from '@/features/profile/components/profile-photo-hint';
import { ProfilePhotoModal } from '@/features/profile/components/profile-photo-modal';
import { ProfileSectionCard } from '@/features/profile/components/profile-section-card';
import { ProfileSkillsCard } from '@/features/profile/components/profile-skills-card';
import { ProfileThemeModal } from '@/features/profile/components/profile-theme-modal';
import {
  EMPTY_EDUCATION,
  EMPTY_EXPERIENCE,
  PHOTO_QUALITY,
} from '@/features/profile/constants/profile.constants';
import {
  PROFILE_HEADER_MIN_TOP_INSET,
  PROFILE_HEADER_TOP_PADDING,
  PROFILE_TAB_BAR_CLEARANCE,
} from '@/features/profile/constants/profile-glass.constants';
import { SUGGESTED_SKILLS } from '@/features/profile/constants/suggested-skills.constants';
import { useMyProfile } from '@/features/profile/hooks/use-my-profile';
import { useProfileEdits } from '@/features/profile/hooks/use-profile-edits';
import {
  educationFormSchema,
  experienceFormSchema,
  profileDetailsFormSchema,
  skillFormSchema,
} from '@/features/profile/schemas/profile.schema';
import type {
  CampusProfile,
  EducationFormField,
  EducationInput,
  ExperienceFormField,
  ExperienceInput,
  ProfileDetailsField,
  ProfilePhotoSource,
  ProfileSheet,
} from '@/features/profile/types/profile.types';
import {
  educationSubtitle,
  experienceSubtitle,
  isAdminRole,
  profileHeroMeta,
  profileIdentityRows,
} from '@/features/profile/utils/profile-display';
import { displayName, themeLabel } from '@/features/profile/utils/profile-labels';
import { AppBottomTabs } from '@/layouts';
import { errorMessage } from '@/lib/api/error-message';
import { profilePhotoUri } from '@/lib/api/media-upload';
import { openTab } from '@/lib/navigation/app-navigation';
import { type FieldErrors, fieldErrors, firstIssueMessage } from '@/lib/validation/field-errors';
import { useAppTheme, useThemedStyles } from '@/theme/app-theme';

export function ProfileScreen() {
  const { preference, setPreference, scheme, colors } = useAppTheme();
  const styles = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, isReady, signOut } = useAuthSession();
  const session = useSessionAuth();
  const imageSource = useAuthedImageSource();
  const { showAlert } = useAppAlert();
  const profileResource = useMyProfile();
  const edits = useProfileEdits();
  const profile = profileResource.data ?? null;
  const loading = !isReady || profileResource.isLoading;
  const [busy, setBusy] = useState(false);
  const [actionError, setError] = useState<string | null>(null);
  const error =
    actionError ?? profileResource.error ?? (isReady && !session ? 'Sign in to open your campus profile.' : null);
  const [sheet, setSheet] = useState<ProfileSheet | null>(null);
  const [draft, setDraft] = useState<CampusProfile | null>(null);
  const [detailErrors, setDetailErrors] = useState<FieldErrors<ProfileDetailsField>>({});
  const [educationDraft, setEducationDraft] = useState<EducationInput>(EMPTY_EDUCATION);
  const [educationErrors, setEducationErrors] = useState<FieldErrors<EducationFormField>>({});
  const [experienceDraft, setExperienceDraft] = useState<ExperienceInput>(EMPTY_EXPERIENCE);
  const [experienceErrors, setExperienceErrors] = useState<FieldErrors<ExperienceFormField>>({});
  const [editingEducationId, setEditingEducationId] = useState<string | null>(null);
  const [editingExperienceId, setEditingExperienceId] = useState<string | null>(null);
  const [skillDraft, setSkillDraft] = useState('');
  const [skillError, setSkillError] = useState<string | undefined>(undefined);
  const [showCsvModal, setShowCsvModal] = useState(false);
  const [showReportsModal, setShowReportsModal] = useState(false);
  const [showBlockedModal, setShowBlockedModal] = useState(false);

  const isAdmin = isAdminRole(user?.role);
  const auth = session;
  const closeSheet = () => setSheet(null);

  const handleSupportPress = () => {
    const supportEmail = 'support@nmit.ac.in';
    showAlert(
      'Help & Support',
      `Need help or want to report a safety issue? Reach our campus moderation & support team at ${supportEmail}.`,
      'info',
      [
        { text: 'Close', style: 'cancel' },
        {
          text: 'Email Support',
          onPress: () => {
            void Linking.openURL(`mailto:${supportEmail}?subject=SuperCampus%20Support`);
          },
        },
      ],
    );
  };

  const handleLogout = () => {
    showAlert('Log Out', 'Are you sure you want to log out of Supercampus?', 'warning', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: async () => {
          try {
            await signOut();
            router.replace('/(auth)/login');
          } catch {
            showAlert('Error', 'Could not log out. Please try again.', 'error');
          }
        },
      },
    ]);
  };

  const run = async (work: () => Promise<CampusProfile>) => {
    setBusy(true);
    setError(null);
    try {
      const next = await work();
      profileResource.setData(next);
      return next;
    } catch (cause) {
      setError(errorMessage(cause, 'Could not save'));
      throw cause;
    } finally {
      setBusy(false);
    }
  };

  const pickPhoto = async (source: ProfilePhotoSource) => {
    if (!auth) {
      return;
    }
    setSheet(null);
    const permission =
      source === 'camera'
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setError(source === 'camera' ? 'Camera access is needed to take a profile photo.' : 'Photo access is needed to choose a profile image.');
      return;
    }
    const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], allowsEditing: false, quality: PHOTO_QUALITY };
    const picked = source === 'camera' ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
    const asset = picked.assets?.[0];
    if (picked.canceled || !asset) {
      return;
    }
    openGlobalImageCropper({
      uri: asset.uri,
      aspect: [1, 1],
      title: 'Crop Profile Photo',
      onCrop: async (croppedUri) => {
        const updated = await run(() => edits.uploadPhoto.mutate(croppedUri, asset.mimeType));
        if (draft && updated) {
          setDraft((prev) => (prev ? { ...prev, photoKey: updated.photoKey, photoDocumentId: updated.photoDocumentId } : null));
        }
      },
    });
  };

  const openEditProfile = () => {
    if (!profile) return;
    setDraft(profile);
    setDetailErrors({});
    setSheet('edit');
  };

  const saveProfile = () => {
    if (!auth || !draft) {
      return;
    }

    if (!draft.photoKey && !profile?.photoKey) {
      showAlert(
        'Profile Photo Mandatory',
        'A profile photo is mandatory. Please take a photo with your camera or select one from your gallery before saving.',
        'warning',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Take Photo', onPress: () => pickPhoto('camera') },
        ],
      );
      return;
    }

    const parsed = profileDetailsFormSchema.safeParse({
      firstName: draft.firstName ?? '',
      lastName: draft.lastName ?? '',
      usn: draft.usn ?? '',
    });
    if (!parsed.success) {
      setDetailErrors(fieldErrors(parsed.error));
      return;
    }
    setDetailErrors({});

    run(() =>
      edits.updateDetails.mutate({
        firstName: parsed.data.firstName,
        lastName: parsed.data.lastName,
        handle: draft.handle ?? '',
        graduationYear: draft.graduationYear ?? undefined,
        visibility: draft.visibility,
        residency: draft.residency,
        bio: draft.bio ?? '',
        department: draft.department ?? undefined,
        batch: draft.batch ?? undefined,
        usn: parsed.data.usn,
        collegeEmail: draft.collegeEmail ?? undefined,
      }),
    )
      .then(() => {
        setSheet(null);
        showAlert('Profile Saved', 'Your profile details and verified photo have been successfully applied.', 'success');
      })
      .catch((err: unknown) => {
        showAlert('Could Not Save', errorMessage(err, 'Could not save profile.'), 'error');
      });
  };

  const openEducation = (item?: CampusProfile['education'][number]) => {
    setEditingEducationId(item?.id ?? null);
    setEducationDraft(
      item
        ? {
            school: item.school,
            degree: item.degree,
            startDate: item.startDate ?? undefined,
            endDate: item.endDate ?? undefined,
            visibility: item.visibility,
          }
        : EMPTY_EDUCATION,
    );
    setEducationErrors({});
    setSheet('education');
  };

  const saveEducation = () => {
    if (!auth) return;
    const parsed = educationFormSchema.safeParse(educationDraft);
    if (!parsed.success) {
      setEducationErrors(fieldErrors(parsed.error));
      return;
    }
    setEducationErrors({});

    run(() => edits.saveEducation.mutate(editingEducationId, parsed.data))
      .then(() => {
        setEditingEducationId(null);
        setEducationDraft(EMPTY_EDUCATION);
        setSheet(null);
      })
      .catch((err: unknown) => {
        showAlert('Could Not Save', errorMessage(err, 'Failed to save education record.'), 'error');
      });
  };

  const openExperience = (item?: CampusProfile['experience'][number]) => {
    setEditingExperienceId(item?.id ?? null);
    setExperienceDraft(
      item
        ? {
            employer: item.employer,
            title: item.title,
            startDate: item.startDate ?? undefined,
            endDate: item.endDate ?? undefined,
            current: item.current,
            visibility: item.visibility,
          }
        : EMPTY_EXPERIENCE,
    );
    setExperienceErrors({});
    setSheet('experience');
  };

  const saveExperience = () => {
    if (!auth) return;
    const parsed = experienceFormSchema.safeParse(experienceDraft);
    if (!parsed.success) {
      setExperienceErrors(fieldErrors(parsed.error));
      return;
    }
    setExperienceErrors({});

    run(() => edits.saveExperience.mutate(editingExperienceId, parsed.data))
      .then(() => {
        setEditingExperienceId(null);
        setExperienceDraft(EMPTY_EXPERIENCE);
        setSheet(null);
      })
      .catch((err: unknown) => {
        showAlert('Could Not Save', errorMessage(err, 'Failed to save experience record.'), 'error');
      });
  };

  const removeEntry = (work: () => Promise<CampusProfile>, failure: string) => {
    run(work).catch((err: unknown) => showAlert('Could Not Remove', errorMessage(err, failure), 'error'));
  };

  const addSkill = (name: string) => {
    if (!auth) return;
    const parsed = skillFormSchema.safeParse(name);
    if (!parsed.success) {
      setSkillError(firstIssueMessage(parsed.error));
      return;
    }
    setSkillError(undefined);
    run(() => edits.addSkill.mutate(parsed.data))
      .then(() => setSkillDraft(''))
      .catch((err: unknown) => setSkillError(errorMessage(err, 'Could not add skill.')));
  };

  const name = displayName(profile?.firstName ?? null, profile?.lastName ?? null, user?.fullName || 'Campus member');
  const initial = (name.trim()[0] || 'S').toUpperCase();
  const photoSource = auth ? imageSource(profilePhotoUri(profile?.photoKey ?? null)) : undefined;
  const suggestedSkills = SUGGESTED_SKILLS.filter(
    (suggestion) => !profile?.skills.some((skill) => skill.name.toLowerCase() === suggestion.toLowerCase()),
  );
  const sheetBottomClearance =
    Math.max(insets.bottom, PROFILE_TAB_BAR_CLEARANCE.minBottomInset) +
    PROFILE_TAB_BAR_CLEARANCE.capsuleOffset +
    PROFILE_TAB_BAR_CLEARANCE.capsuleHeight +
    PROFILE_TAB_BAR_CLEARANCE.gap;

  return (
    <View style={styles.root}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <GlowBackground />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={profileResource.isRefreshing}
            onRefresh={() => void profileResource.refetch()}
            tintColor={colors.primary.light}
            colors={[colors.primary.main]}
          />
        }>
        <ProfileHero
          topInset={Math.max(insets.top, PROFILE_HEADER_MIN_TOP_INSET) + PROFILE_HEADER_TOP_PADDING}
          name={name}
          initial={initial}
          meta={profileHeroMeta(profile, user)}
          handleLabel={profile?.handle || profile?.collegeEmail || 'Campus Member'}
          photoSource={photoSource}
          onNotifications={() => router.push('/notifications')}
          onAppearance={() => setSheet('theme')}
          onChangePhoto={() => setSheet('photo')}
          onEditProfile={openEditProfile}
        />

        <ProfileGlassSheet bottomClearance={sheetBottomClearance}>
          {error ? (
            <View style={styles.errorBlock}>
              <Text style={styles.error}>{error}</Text>
              {profileResource.error && session ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Try again"
                  hitSlop={8}
                  onPress={() => void profileResource.refetch()}>
                  <Text style={styles.retryText}>Try again</Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}
          {loading ? <ActivityIndicator color={colors.primary.light} style={styles.loader} /> : null}

          {profile && !profile.photoKey ? <ProfilePhotoHint onPress={() => setSheet('photo')} /> : null}

          <ProfileIdentityCard rows={profileIdentityRows(profile, user)} />

          <ProfileSectionCard onPress={() => setSheet('theme')} accessibilityLabel="Appearance">
            <ProfileMenuRow
              icon="color-palette"
              tone="purple"
              tile="feature"
              title="Appearance"
              subtitle={`Theme · ${themeLabel(preference)}`}
            />
          </ProfileSectionCard>

          <ProfileSectionCard
            icon="school-outline"
            title="Education"
            action={<ProfileAddButton accessibilityLabel="Add education" onPress={() => openEducation()} />}>
            <ProfileEntryList
              entries={(profile?.education ?? []).map((item) => ({
                id: item.id,
                title: item.school,
                subtitle: educationSubtitle(item),
              }))}
              emptyText="No education added yet. Add your school or university."
              entryLabel="education"
              onEdit={(id) => openEducation(profile?.education.find((item) => item.id === id))}
              onRemove={(id) => removeEntry(() => edits.removeEducation.mutate(id), 'Could not remove education record.')}
            />
          </ProfileSectionCard>

          <ProfileSectionCard
            icon="briefcase-outline"
            title="Experience"
            action={<ProfileAddButton accessibilityLabel="Add experience" onPress={() => openExperience()} />}>
            <ProfileEntryList
              entries={(profile?.experience ?? []).map((item) => ({
                id: item.id,
                title: `${item.title} @ ${item.employer}`,
                subtitle: experienceSubtitle(item),
              }))}
              emptyText="No work experience added yet."
              entryLabel="experience"
              onEdit={(id) => openExperience(profile?.experience.find((item) => item.id === id))}
              onRemove={(id) => removeEntry(() => edits.removeExperience.mutate(id), 'Could not remove experience record.')}
            />
          </ProfileSectionCard>

          <ProfileSkillsCard
            skills={profile?.skills ?? []}
            suggestions={suggestedSkills}
            draft={skillDraft}
            error={skillError}
            onChangeDraft={(value) => {
              setSkillDraft(value);
              setSkillError(undefined);
            }}
            onAdd={addSkill}
            onRemove={(skillId) => removeEntry(() => edits.removeSkill.mutate(skillId), 'Could not remove skill.')}
          />

          {isAdmin ? (
            <ProfileSectionCard>
              <ProfileMenuRow
                icon="shield-checkmark-outline"
                title="Directory CSV import"
                subtitle="Students, faculty & hostel roster"
                onPress={() => setShowCsvModal(true)}
              />
              <View style={styles.menuDivider} />
              <ProfileMenuRow
                icon="flag-outline"
                tone="danger"
                title="Reported content"
                subtitle="Review & remove flagged posts, projects & events"
                onPress={() => setShowReportsModal(true)}
              />
            </ProfileSectionCard>
          ) : null}

          {auth ? (
            <ProfileSectionCard>
              <ProfileMenuRow
                icon="ban-outline"
                title="Blocked users"
                subtitle="Manage users you have blocked"
                onPress={() => setShowBlockedModal(true)}
              />
              <View style={styles.menuDivider} />
              <ProfileMenuRow
                icon="help-circle-outline"
                title="Help & support"
                subtitle="Contact campus moderation & app support"
                onPress={handleSupportPress}
              />
            </ProfileSectionCard>
          ) : null}

          {auth ? (
            <ProfileSectionCard>
              <ProfileMenuRow
                icon="log-out-outline"
                tone="danger"
                title="Log out"
                subtitle="Sign out of your campus account"
                onPress={handleLogout}
              />
              <View style={styles.menuDivider} />
              <ProfileMenuRow
                icon="trash-outline"
                tone="danger"
                title="Delete account"
                subtitle="Remove login & profile; campus records retained"
                onPress={() => router.push('/delete-account')}
              />
            </ProfileSectionCard>
          ) : null}

          {!auth && !loading ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Sign in"
              onPress={() => router.replace('/(auth)/login')}
              style={({ pressed }) => [styles.signInButton, pressed && styles.pressed]}>
              <Ionicons name="log-in-outline" size={18} color={colors.text.onBrand} />
              <Text style={styles.signInButtonText}>Sign in to Supercampus</Text>
            </Pressable>
          ) : null}
        </ProfileGlassSheet>
      </ScrollView>

      <AppBottomTabs activeTab="profile" onTabChange={(tab) => openTab(router, tab)} onCenterActionPress={() => router.push('/scan')} />
      {busy ? <ActivityIndicator color={colors.primary.light} style={styles.busy} /> : null}

      <ProfileEditModal
        visible={sheet === 'edit'}
        draft={draft}
        errors={detailErrors}
        photoSource={photoSource}
        onChangeDraft={(patch) => setDraft((prev) => (prev ? { ...prev, ...patch } : prev))}
        onPickPhoto={pickPhoto}
        onSave={saveProfile}
        onClose={closeSheet}
      />
      <ProfilePhotoModal visible={sheet === 'photo'} onClose={closeSheet} onPick={pickPhoto} />
      <ProfileThemeModal visible={sheet === 'theme'} onClose={closeSheet} preference={preference} onSelect={setPreference} />
      <ProfileEducationModal
        visible={sheet === 'education'}
        isEditing={Boolean(editingEducationId)}
        draft={educationDraft}
        errors={educationErrors}
        onChangeDraft={(patch) => setEducationDraft((prev) => ({ ...prev, ...patch }))}
        onSave={saveEducation}
        onClose={closeSheet}
      />
      <ProfileExperienceModal
        visible={sheet === 'experience'}
        isEditing={Boolean(editingExperienceId)}
        draft={experienceDraft}
        errors={experienceErrors}
        onChangeDraft={(patch) => setExperienceDraft((prev) => ({ ...prev, ...patch }))}
        onSave={saveExperience}
        onClose={closeSheet}
      />
      <CsvDirectoryImportModal visible={showCsvModal} onClose={() => setShowCsvModal(false)} />
      <ReportedContentModal visible={showReportsModal} onClose={() => setShowReportsModal(false)} />
      <BlockedUsersModal visible={showBlockedModal} onClose={() => setShowBlockedModal(false)} />
    </View>
  );
}

function createStyles(colors: ColorTokens) {
  const glass = colors.profileGlass;
  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: glass.canvas,
    },
    scroll: {
      flexGrow: 1,
      paddingBottom: 24,
    },
    errorBlock: {
      alignItems: 'center',
      marginBottom: 10,
      gap: 6,
    },
    error: {
      color: colors.status.error,
      fontFamily: Typography.regular,
      textAlign: 'center',
    },
    retryText: {
      color: colors.primary.light,
      fontFamily: Typography.semiBold,
      fontSize: 13,
    },
    loader: {
      marginVertical: 12,
    },
    menuDivider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: glass.hairline,
      marginVertical: 14,
    },
    signInButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      backgroundColor: colors.primary.main,
      borderRadius: 16,
      paddingVertical: 14,
      paddingHorizontal: 20,
      marginTop: 8,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: colors.border.glow,
    },
    signInButtonText: {
      fontFamily: Typography.bold,
      color: colors.text.onBrand,
      fontSize: 16,
    },
    pressed: { opacity: 0.75 },
    busy: { position: 'absolute', top: 18, alignSelf: 'center' },
  });
}
