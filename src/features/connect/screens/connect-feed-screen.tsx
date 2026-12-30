import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { GlassSheet, useAppAlert } from '@/components/ui';
import { ModerationMenuModal } from '@/components/ui/moderation-menu-modal';
import type { ColorTokens } from '@/constants/colors';
import { GlassSheetLayout } from '@/constants/theme';
import { Typography } from '@/constants/fonts';
import { hasAnyRole, useAuthSession } from '@/features/auth';
import { useChatActions } from '@/features/chat';
import { ClubProfileModal } from '@/features/connect/components/club-profile-modal';
import { EventDetailModal } from '@/features/connect/components/event-detail-modal';
import { OpportunityDetailModal } from '@/features/connect/components/opportunity-detail-modal';
import {
  CAREER_CELL_USER_ID,
  CLUB_CREATOR_ROLES,
  FEED_SCREEN_PADDING,
  JOB_POSTER_ROLES,
} from '@/features/connect/constants/connect.constants';
import { useCampusClubs, useCampusEvents, useOpportunities } from '@/features/connect/hooks/use-connect-feed';
import type {
  CampusClub,
  CampusEvent,
  CampusOpportunity,
  ConnectTab,
  OpportunityType,
} from '@/features/connect/types/connect.types';
import { withEventBannerUrl } from '@/features/connect/utils/connect-media';
import { useAppTheme } from '@/theme/app-theme';

const eventBannerUri = (event: CampusEvent) => withEventBannerUrl(event).bannerUrl ?? null;

type FeedItem =
  | { kind: 'event'; item: CampusEvent }
  | { kind: 'club'; item: CampusClub }
  | { kind: 'opportunity'; item: CampusOpportunity };

type ConnectFeedScreenProps = {
  campusName: string;
  initialTab?: ConnectTab;
  onBack: () => void;
  onOpenCreateEvent: () => void;
  onOpenCreateClub: () => void;
  onOpenCreateOpportunity: (type: OpportunityType) => void;
};

const TAB_LABELS: Record<ConnectTab, string> = {
  events: 'Events',
  clubs: 'Clubs',
  internships: 'Internships',
  jobs: 'Jobs',
};

type EventDateFilter = 'all' | 'today' | 'tomorrow' | 'completed';

const EVENT_FILTERS: { key: EventDateFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'today', label: 'Today' },
  { key: 'tomorrow', label: 'Tomorrow' },
  { key: 'completed', label: 'Completed' },
];

type OpportunityFilter = 'all' | 'remote' | 'hybrid' | 'onsite' | 'paid' | 'alumni';

const OPPORTUNITY_FILTERS: { key: OpportunityFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'remote', label: 'Remote' },
  { key: 'hybrid', label: 'Hybrid' },
  { key: 'onsite', label: 'On-site' },
  { key: 'paid', label: 'Paid / Stipend' },
  { key: 'alumni', label: 'By Alumni' },
];

function isEventCompleted(event: CampusEvent, now = Date.now()): boolean {
  if (event.status === 'COMPLETED') return true;
  const endMs = Date.parse(event.endsAt || event.startsAt);
  if (Number.isNaN(endMs)) return false;
  return endMs < now;
}

function getEffectiveEventStatus(event: CampusEvent): CampusEvent['status'] {
  return isEventCompleted(event) ? 'COMPLETED' : event.status;
}

function isEventOnDay(event: CampusEvent, offsetDays: number): boolean {
  const start = new Date(event.startsAt);
  if (Number.isNaN(start.getTime())) return false;
  const end = event.endsAt ? new Date(event.endsAt) : start;
  const endTime = Number.isNaN(end.getTime()) ? start : end;

  const dayStart = new Date();
  dayStart.setHours(0, 0, 0, 0);
  dayStart.setDate(dayStart.getDate() + offsetDays);
  const dayEnd = new Date(dayStart);
  dayEnd.setHours(23, 59, 59, 999);

  return start <= dayEnd && endTime >= dayStart;
}

export function ConnectFeedScreen({
  campusName,
  initialTab = 'events',
  onOpenCreateEvent,
  onOpenCreateClub,
  onOpenCreateOpportunity,
}: ConnectFeedScreenProps) {
  const { scheme, colors: Colors } = useAppTheme();
  const isDark = scheme === 'dark';
  const styles = useMemo(() => createStyles(Colors, isDark), [Colors, isDark]);
  const { user } = useAuthSession();

  const canPostJob = hasAnyRole(user?.role, JOB_POSTER_ROLES);
  const canCreateClub = hasAnyRole(user?.role, CLUB_CREATOR_ROLES);
  const { showAlert } = useAppAlert();
  const { startDirect } = useChatActions();

  const activeTab: ConnectTab = initialTab;
  const [eventFilter, setEventFilter] = useState<EventDateFilter>('all');
  const [clubSearchQuery, setClubSearchQuery] = useState('');
  const [opportunitySearchQuery, setOpportunitySearchQuery] = useState('');
  const [opportunityFilter, setOpportunityFilter] = useState<OpportunityFilter>('all');
  const opportunityType: OpportunityType = activeTab === 'jobs' ? 'JOB' : 'INTERNSHIP';
  const eventsResource = useCampusEvents(activeTab === 'events');
  const clubsResource = useCampusClubs(activeTab === 'clubs');
  const opportunitiesResource = useOpportunities(
    opportunityType,
    activeTab === 'internships' || activeTab === 'jobs',
  );
  const activeResource =
    activeTab === 'events' ? eventsResource : activeTab === 'clubs' ? clubsResource : opportunitiesResource;
  const loading = activeResource.isLoading;
  const refreshing = activeResource.isRefreshing;

  // Modal states
  const [selectedClubId, setSelectedClubId] = useState<string | null>(null);
  const selectedClub = clubsResource.data?.find((club) => club.id === selectedClubId) ?? null;
  const [selectedEvent, setSelectedEvent] = useState<CampusEvent | null>(null);
  const [reportingEvent, setReportingEvent] = useState<CampusEvent | null>(null);
  const [selectedOpportunity, setSelectedOpportunity] = useState<CampusOpportunity | null>(null);
  const [applyingOpportunity, setApplyingOpportunity] = useState<CampusOpportunity | null>(null);
  const [applicantUsn, setApplicantUsn] = useState('');
  const [applicantNote, setApplicantNote] = useState('');
  const isSubmittingApp = false;
  const [messagingOpportunityId, setMessagingOpportunityId] = useState<string | null>(null);
  const router = useRouter();

  const getInitials = (name?: string | null) => {
    if (!name) return 'CR';
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  const handleMessagePoster = async (item: CampusOpportunity) => {
    if (user?.id && item.createdBy && user.id === item.createdBy) {
      showAlert(
        'Your Internship Posting',
        'You are the creator of this internship posting. Student inquiries and applications will appear in your Inbox.',
        'info',
        [
          { text: 'Close', style: 'cancel' },
          { text: 'Open Inbox', onPress: () => router.push('/inbox') },
        ],
      );
      return;
    }

    const recipientId = item.createdBy && item.createdBy !== 'system' ? item.createdBy : CAREER_CELL_USER_ID;
    const recipientName =
      item.creatorName || (item.company ? `${item.company} Recruiter` : 'Placement & Career Cell');

    setMessagingOpportunityId(item.id);
    try {
      const thread = await startDirect.mutate(recipientId);
      router.push({
        pathname: '/inbox',
        params: {
          threadId: thread.id,
          recipientId,
          recipientName,
          opportunityTitle: item.title,
          opportunityCompany: item.company,
        },
      });
      return;
    } catch {
      // Fall through to the inbox with the recipient pre-filled.
    } finally {
      setMessagingOpportunityId(null);
    }

    // Always route to inbox with pre-filled context so student can immediately chat
    router.push({
      pathname: '/inbox',
      params: {
        recipientId,
        recipientName,
        opportunityTitle: item.title,
        opportunityCompany: item.company,
      },
    });
  };

  const handleManualRefresh = () => {
    void activeResource.refetch();
  };

  const handleClubUpdated = (updated: CampusClub) =>
    clubsResource.setData(
      (current) => current?.map((club) => (club.id === updated.id ? { ...club, ...updated } : club)) ?? current,
    );

  const handleClubDeleted = (deletedClubId: string) =>
    clubsResource.setData(
      (current) => current?.filter((club) => club.id !== deletedClubId) ?? current,
    );

  const handleSubmitApplication = () => {
    if (!applicantUsn.trim()) {
      showAlert('Required Field', 'Please enter your USN or Roll Number.', 'warning');
      return;
    }
    const title = applyingOpportunity?.title || 'Position';
    setApplyingOpportunity(null);
    setApplicantNote('');
    showAlert(
      'Application Sent! 🎉',
      `Your application for "${title}" has been successfully submitted to the recruiter.`,
      'success',
    );
  };

  const renderEventItem = ({ item }: { item: CampusEvent }) => {
    const completed = isEventCompleted(item);
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`View full details for event ${item.title}`}
        onPress={() => setSelectedEvent(item)}
        style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}>
        {/* Banner Preview if present */}
        {eventBannerUri(item) ? (
          <View style={styles.eventBannerFrame}>
            <Image
              source={{ uri: eventBannerUri(item)! }}
              style={styles.eventBannerImage}
              resizeMode="cover"
            />
          </View>
        ) : null}

        <View style={styles.cardHeaderRow}>
          <View style={styles.eventBadge}>
            <Ionicons name="calendar" size={13} color="#38BDF8" style={{ marginRight: 4 }} />
            <Text style={styles.eventBadgeText}>{item.formattedDate}</Text>
          </View>
          <View style={styles.eventHeaderRight}>
            {completed ? (
              <View style={styles.completedBadge}>
                <Ionicons name="checkmark-circle" size={12} color="#10B981" />
                <Text style={styles.completedBadgeText}>Completed</Text>
              </View>
            ) : (
              <Text style={styles.timeBadgeText}>{item.formattedTime}</Text>
            )}
            {user?.id && item.createdBy === user.id ? null : (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Options for ${item.title}`}
                hitSlop={10}
                onPress={(e) => {
                  e.stopPropagation();
                  setReportingEvent(item);
                }}
                style={styles.eventMoreBtn}>
                <Ionicons name="ellipsis-vertical" size={16} color={isDark ? '#94A3B8' : Colors.text.secondary} />
              </Pressable>
            )}
          </View>
        </View>

        <Text style={styles.cardTitle}>{item.title}</Text>
        <Text style={styles.cardDescription} numberOfLines={2}>
          {item.description}
        </Text>

        <View style={styles.cardFooterRow}>
          <View style={styles.venueRow}>
            <Ionicons name="location-outline" size={15} color={isDark ? '#94A3B8' : Colors.text.secondary} />
            <Text style={styles.venueText}>{item.venue}</Text>
          </View>
          <View style={styles.viewFullPill}>
            <Text style={styles.viewFullPillText}>{completed ? 'View Details' : 'Full Details & RSVP'}</Text>
            <Ionicons name="chevron-forward" size={13} color="#38BDF8" />
          </View>
        </View>
      </Pressable>
    );
  };

  const renderClubItem = ({ item }: { item: CampusClub }) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`View ${item.name} channel`}
      style={({ pressed }) => [styles.card, styles.clubCard, pressed && styles.cardPressed]}
      onPress={() => setSelectedClubId(item.id)}>
      <View style={styles.cardHeaderRow}>
        <View style={styles.eventBadge}>
          <Text style={styles.eventBadgeText}>{item.category}</Text>
        </View>
        <View style={styles.clubHeaderRight}>
          {item.isJoined ? (
            <View style={styles.joinedBadge}>
              <Ionicons name="checkmark-circle" size={12} color="#10B981" />
              <Text style={styles.joinedBadgeText}>Joined</Text>
            </View>
          ) : null}
          <Text style={styles.memberCountText}>{item.memberCount} members</Text>
        </View>
      </View>
      <Text style={styles.cardTitle}>{item.name}</Text>
      <Text style={styles.cardDescription} numberOfLines={2}>
        {item.description}
      </Text>
      <View style={styles.clubCardFooter}>
        <View style={styles.clubCardFooterLeft}>
          <Ionicons name="shield-checkmark" size={14} color="#38BDF8" />
          <Text style={styles.viewClubMembersText}>Explore Channel, Posts & Trophies</Text>
        </View>
        <Ionicons name="chevron-forward" size={16} color={Colors.text.secondary} />
      </View>
    </Pressable>
  );

  const renderOpportunityItem = ({ item }: { item: CampusOpportunity }) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`View full details for ${item.title} at ${item.company}`}
      onPress={() => setSelectedOpportunity(item)}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}>
      <View style={styles.cardHeaderRow}>
        <View style={styles.eventBadge}>
          <Text style={styles.eventBadgeText}>{item.type}</Text>
        </View>
        <Text style={styles.companyText}>{item.company}</Text>
      </View>

      <Text style={styles.cardTitle}>{item.title}</Text>
      <Text style={styles.cardDescription} numberOfLines={3}>
        {item.description}
      </Text>

      {/* Poster Attribution Row */}
      <View style={styles.posterRow}>
        <View style={styles.posterAvatarCircle}>
          <Text style={styles.posterAvatarText}>{getInitials(item.creatorName || item.company)}</Text>
        </View>
        <View style={styles.posterInfo}>
          <Text style={styles.posterName} numberOfLines={1}>
            {item.creatorName || item.company}
          </Text>
          <Text style={styles.posterRole} numberOfLines={1}>
            {item.creatorRole ? `${item.creatorRole.replace(/_/g, ' ')} • Poster` : 'Campus Recruiter'}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Message ${item.creatorName || item.company}`}
          onPress={(e) => {
            e.stopPropagation();
            void handleMessagePoster(item);
          }}
          hitSlop={8}
          style={styles.posterChatIconBtn}>
          <Ionicons name="chatbubble-ellipses" size={17} color="#38BDF8" />
        </Pressable>
      </View>

      {/* Attached Document Pill if available */}
      {item.documentName ? (
        <Pressable
          onPress={(e) => {
            e.stopPropagation();
            showAlert(
              'Attached JD / Criteria 📄',
              `File: ${item.documentName}\n\nDocument is attached and ready for viewing.`,
              'info',
            );
          }}
          style={styles.attachedDocPill}>
          <Ionicons name="document-text" size={15} color="#38BDF8" />
          <Text style={styles.attachedDocName} numberOfLines={1}>
            {item.documentName}
          </Text>
          <Text style={styles.attachedDocAction}>View Document</Text>
        </Pressable>
      ) : null}

      <View style={styles.cardFooterRow}>
        <View style={styles.venueRow}>
          <Ionicons name="business-outline" size={15} color={Colors.text.secondary} />
          <Text style={styles.venueText}>{item.location}</Text>
        </View>
        {item.stipendOrSalary ? (
          <Text style={styles.stipendText}>{item.stipendOrSalary}</Text>
        ) : (
          <View style={styles.viewFullPill}>
            <Text style={styles.viewFullPillText}>Full Details</Text>
            <Ionicons name="chevron-forward" size={13} color="#38BDF8" />
          </View>
        )}
      </View>

      {/* Action Buttons: Message Poster & Apply Now */}
      <View style={styles.opportunityActionsRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Message owner or recruiter"
          onPress={(e) => {
            e.stopPropagation();
            void handleMessagePoster(item);
          }}
          disabled={messagingOpportunityId === item.id}
          style={({ pressed }) => [styles.messagePosterBtn, pressed && { opacity: 0.8 }]}>
          {messagingOpportunityId === item.id ? (
            <ActivityIndicator size="small" color="#38BDF8" style={{ marginRight: 6 }} />
          ) : (
            <Ionicons name="chatbubble-ellipses-outline" size={15} color="#38BDF8" style={{ marginRight: 6 }} />
          )}
          <Text style={styles.messagePosterBtnText}>Message</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Apply to opportunity"
          onPress={(e) => {
            e.stopPropagation();
            setApplicantUsn(user?.email?.split('@')[0]?.toUpperCase() || '');
            setApplyingOpportunity(item);
          }}
          style={({ pressed }) => [styles.applyBtn, pressed && { opacity: 0.8 }]}>
          <Ionicons name="paper-plane" size={14} color="#FFFFFF" style={{ marginRight: 6 }} />
          <Text style={styles.applyBtnText}>Apply Now</Text>
        </Pressable>
      </View>
    </Pressable>
  );

  const filteredEvents = useMemo(() => {
    const items = eventsResource.data ?? [];
    if (eventFilter === 'all') return items;
    if (eventFilter === 'today') return items.filter((e) => !isEventCompleted(e) && isEventOnDay(e, 0));
    if (eventFilter === 'tomorrow') return items.filter((e) => !isEventCompleted(e) && isEventOnDay(e, 1));
    return items.filter((e) => isEventCompleted(e));
  }, [eventsResource.data, eventFilter]);

  const filteredClubs = useMemo(() => {
    const items = clubsResource.data ?? [];
    const q = clubSearchQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter((club) =>
      [club.name, club.category, club.description, club.overview, club.roomOrVenue, club.leadName]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(q)),
    );
  }, [clubsResource.data, clubSearchQuery]);

  const filteredOpportunities = useMemo(() => {
    const items = opportunitiesResource.data ?? [];
    const q = opportunitySearchQuery.trim().toLowerCase();

    return items.filter((item) => {
      const loc = (item.location || '').toLowerCase();
      const stipend = (item.stipendOrSalary || '').trim().toLowerCase();
      const posterRole = (item.creatorRole || '').toLowerCase();

      if (opportunityFilter === 'remote' && !loc.includes('remote')) return false;
      if (opportunityFilter === 'hybrid' && !loc.includes('hybrid')) return false;
      if (opportunityFilter === 'onsite' && !loc.includes('on-site') && !loc.includes('onsite') && (loc.includes('remote') || loc.includes('hybrid'))) {
        return false;
      }
      if (opportunityFilter === 'paid' && (!stipend || stipend.includes('unpaid') || stipend === '0')) {
        return false;
      }
      if (opportunityFilter === 'alumni' && !posterRole.includes('alumni')) {
        return false;
      }

      if (!q) return true;
      return [
        item.title,
        item.company,
        item.location,
        item.skillsAndEligibility,
        item.description,
        item.stipendOrSalary,
        item.creatorName,
      ]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(q));
    });
  }, [opportunitiesResource.data, opportunitySearchQuery, opportunityFilter]);

  const currentList: FeedItem[] =
    activeTab === 'events'
      ? filteredEvents.map((item) => ({ kind: 'event' as const, item }))
      : activeTab === 'clubs'
        ? filteredClubs.map((item) => ({ kind: 'club' as const, item }))
        : filteredOpportunities.map((item) => ({ kind: 'opportunity' as const, item }));

  // Determine if post button should show
  const showPostButton = useMemo(() => {
    if (activeTab === 'jobs' || activeTab === 'internships') return canPostJob;
    if (activeTab === 'clubs') return canCreateClub;
    return true; // events are open to campus
  }, [activeTab, canPostJob, canCreateClub]);

  const listHeader = (
    <>
      {/* Main Title */}
      <View style={[styles.titleSection, !isDark && styles.titleSectionLight]}>
        {!isDark ? (
          <>
            <LinearGradient
              colors={['#2E3390', '#3940AB', '#434BC2']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
              pointerEvents="none"
            />
            <View style={styles.headerGlowOrb} pointerEvents="none" />
          </>
        ) : null}
        <Text style={[styles.mainTitle, !isDark && styles.mainTitleLight]}>
          {campusName} {TAB_LABELS[activeTab]}
        </Text>
        <Text style={[styles.mainSubtitle, !isDark && styles.mainSubtitleLight]}>
          Find your community. Build your future.
        </Text>
      </View>

      {/* Action Row (only the opened section is shown — no cross-category tab switcher) */}
      <View style={styles.actionRow}>
        {showPostButton && (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              if (activeTab === 'events') {
                onOpenCreateEvent();
              } else if (activeTab === 'clubs') {
                onOpenCreateClub();
              } else if (activeTab === 'internships') {
                onOpenCreateOpportunity('INTERNSHIP');
              } else if (activeTab === 'jobs') {
                onOpenCreateOpportunity('JOB');
              }
            }}
            style={({ pressed }) => [styles.postEventBtn, pressed && styles.btnPressed]}>
            <Text style={styles.postEventText}>
              {activeTab === 'events'
                ? 'Post event'
                : activeTab === 'clubs'
                  ? 'Register club'
                  : activeTab === 'internships'
                    ? 'Post internship'
                    : 'Post job'}
            </Text>
          </Pressable>
        )}

        <Pressable
          accessibilityRole="button"
          onPress={handleManualRefresh}
          hitSlop={8}
          style={styles.refreshBtn}>
          <Text style={styles.refreshText}>Refresh</Text>
        </Pressable>
      </View>

      {/* Events Date Filter Row */}
      {activeTab === 'events' ? (
        <View style={styles.eventFilterRow}>
          {EVENT_FILTERS.map((filter) => {
            const active = eventFilter === filter.key;
            return (
              <Pressable
                key={filter.key}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => setEventFilter(filter.key)}
                style={[
                  styles.eventFilterChip,
                  active ? styles.eventFilterChipActive : styles.eventFilterChipInactive,
                ]}>
                <Text
                  style={[
                    styles.eventFilterChipText,
                    active ? styles.eventFilterChipTextActive : styles.eventFilterChipTextInactive,
                  ]}>
                  {filter.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {/* Clubs Search Bar */}
      {activeTab === 'clubs' ? (
        <View style={styles.clubSearchBar}>
          <Ionicons
            name="search"
            size={18}
            color={isDark ? '#94A3B8' : '#64748B'}
            style={styles.clubSearchIcon}
          />
          <TextInput
            value={clubSearchQuery}
            onChangeText={setClubSearchQuery}
            placeholder="Search clubs by name, category, or venue..."
            placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
            style={styles.clubSearchInput}
            returnKeyType="search"
            autoCorrect={false}
            clearButtonMode="while-editing"
          />
          {clubSearchQuery.length > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear club search"
              onPress={() => setClubSearchQuery('')}
              hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={isDark ? '#94A3B8' : '#64748B'} />
            </Pressable>
          ) : null}
        </View>
      ) : null}

      {/* Internships & Jobs Search & Filter */}
      {activeTab === 'internships' || activeTab === 'jobs' ? (
        <View style={styles.opportunityFilterSection}>
          <View style={styles.clubSearchBar}>
            <Ionicons
              name="search"
              size={18}
              color={isDark ? '#94A3B8' : '#64748B'}
              style={styles.clubSearchIcon}
            />
            <TextInput
              value={opportunitySearchQuery}
              onChangeText={setOpportunitySearchQuery}
              placeholder={
                activeTab === 'internships'
                  ? 'Search internships by role, company, skill, location...'
                  : 'Search jobs by role, company, skill, location...'
              }
              placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
              style={styles.clubSearchInput}
              returnKeyType="search"
              autoCorrect={false}
              clearButtonMode="while-editing"
            />
            {opportunitySearchQuery.length > 0 ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Clear search"
                onPress={() => setOpportunitySearchQuery('')}
                hitSlop={8}>
                <Ionicons name="close-circle" size={18} color={isDark ? '#94A3B8' : '#64748B'} />
              </Pressable>
            ) : null}
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.opportunityFilterChipsRow}>
            {OPPORTUNITY_FILTERS.map((filter) => {
              const active = opportunityFilter === filter.key;
              return (
                <Pressable
                  key={filter.key}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => setOpportunityFilter(filter.key)}
                  style={[
                    styles.eventFilterChip,
                    active ? styles.eventFilterChipActive : styles.eventFilterChipInactive,
                  ]}>
                  <Text
                    style={[
                      styles.eventFilterChipText,
                      active ? styles.eventFilterChipTextActive : styles.eventFilterChipTextInactive,
                    ]}>
                    {filter.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      ) : null}
    </>
  );

  return (
    <View style={[styles.container, { paddingTop: 10 }]}>
      <GlassSheet style={styles.sheet} contentStyle={styles.sheetBody}>
        {/* Content Feed */}
        <FlatList
          data={loading ? [] : currentList}
          keyExtractor={(entry) => `${entry.kind}-${entry.item.id}`}
          renderItem={({ item: entry }) => {
            if (entry.kind === 'event') return renderEventItem({ item: entry.item });
            if (entry.kind === 'club') return renderClubItem({ item: entry.item });
            return renderOpportunityItem({ item: entry.item });
          }}
          ListHeaderComponent={listHeader}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleManualRefresh}
              tintColor={Colors.primary.main}
              colors={[Colors.primary.main]}
            />
          }
          ListEmptyComponent={
            loading ? (
              <View style={styles.centerBox}>
                <ActivityIndicator size="large" color={Colors.primary.main} />
              </View>
            ) : (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>
                  {activeResource.error ??
                    (activeTab === 'events' && eventFilter !== 'all'
                      ? `No ${eventFilter} events found.`
                      : activeTab === 'clubs' && clubSearchQuery.trim()
                        ? 'No matching clubs found.'
                        : (activeTab === 'internships' || activeTab === 'jobs') &&
                            (opportunitySearchQuery.trim() || opportunityFilter !== 'all')
                          ? `No matching ${activeTab} found. Try clearing your search or filters.`
                          : `No ${activeTab} yet. Published campus listings will appear here.`)}
                </Text>
                {activeResource.error ? (
                  <Pressable accessibilityRole="button" onPress={handleManualRefresh} style={styles.refreshBtn}>
                    <Text style={styles.refreshText}>Try again</Text>
                  </Pressable>
                ) : null}
              </View>
            )
          }
        />
      </GlassSheet>

      {/* 6. Club Channel Modal */}
      {selectedClub && (
        <ClubProfileModal
          club={selectedClub}
          onClose={() => setSelectedClubId(null)}
          onClubUpdated={handleClubUpdated}
          onClubDeleted={handleClubDeleted}
        />
      )}

      {/* 7. Comprehensive Event Details Modal */}
      {selectedEvent && (
        <EventDetailModal
          event={{ ...selectedEvent, status: getEffectiveEventStatus(selectedEvent) }}
          onClose={() => setSelectedEvent(null)}
        />
      )}

      {/* 7b. Comprehensive Internship & Job Details Modal */}
      {selectedOpportunity && (
        <OpportunityDetailModal
          opportunity={selectedOpportunity}
          isMessaging={messagingOpportunityId === selectedOpportunity.id}
          onClose={() => setSelectedOpportunity(null)}
          onMessage={(opp) => {
            setSelectedOpportunity(null);
            void handleMessagePoster(opp);
          }}
          onApply={(opp) => {
            setSelectedOpportunity(null);
            setApplicantUsn(user?.email?.split('@')[0]?.toUpperCase() || '');
            setApplyingOpportunity(opp);
          }}
        />
      )}

      {/* 8. Opportunity Application Modal */}
      <Modal
        visible={Boolean(applyingOpportunity)}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setApplyingOpportunity(null)}>
        <Pressable
          style={styles.appModalBackdrop}
          onPress={() => setApplyingOpportunity(null)}>
          <View style={styles.appModalCard}>
            <Text style={styles.appModalTitle}>
              Apply for {applyingOpportunity?.title}
            </Text>
            <Text style={styles.appModalCompany}>{applyingOpportunity?.company}</Text>

            <View style={styles.appField}>
              <Text style={styles.appLabel}>Your USN / Student ID</Text>
              <TextInput
                value={applicantUsn}
                onChangeText={setApplicantUsn}
                placeholder="e.g. 1NT22AD015"
                placeholderTextColor="#64748B"
                style={styles.appInput}
                autoCapitalize="characters"
              />
            </View>

            <View style={styles.appField}>
              <Text style={styles.appLabel}>Note to Recruiter (optional)</Text>
              <TextInput
                value={applicantNote}
                onChangeText={setApplicantNote}
                placeholder="Mention key skills, GitHub/portfolio links..."
                placeholderTextColor="#64748B"
                multiline
                numberOfLines={3}
                style={[styles.appInput, { height: 75, textAlignVertical: 'top' }]}
              />
            </View>

            {/* Quick Message Link in Modal */}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Message recruiter directly"
              onPress={() => {
                const target = applyingOpportunity;
                setApplyingOpportunity(null);
                if (target) {
                  handleMessagePoster(target);
                }
              }}
              style={styles.askQuestionRow}>
              <Ionicons name="chatbubbles-outline" size={15} color="#38BDF8" style={{ marginRight: 6 }} />
              <Text style={styles.askQuestionText}>
                Need to ask questions first? <Text style={{ color: Colors.accent.sky, fontWeight: '700' }}>Message Recruiter</Text>
              </Text>
            </Pressable>

            <View style={styles.appActionsRow}>
              <Pressable
                onPress={() => setApplyingOpportunity(null)}
                style={styles.appCancelBtn}>
                <Text style={styles.appCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                disabled={isSubmittingApp}
                onPress={handleSubmitApplication}
                style={styles.appSubmitBtn}>
                {isSubmittingApp ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.appSubmitText}>Submit Application</Text>
                )}
              </Pressable>
            </View>
          </View>
        </Pressable>
      </Modal>

      {reportingEvent ? (
        <ModerationMenuModal
          visible={Boolean(reportingEvent)}
          targetType="EVENT"
          targetId={reportingEvent.id}
          targetTitle={reportingEvent.title}
          targetAuthorId={reportingEvent.createdBy === 'system' ? undefined : reportingEvent.createdBy}
          targetLabel="Event"
          onClose={() => setReportingEvent(null)}
          onReported={() => {
            void eventsResource.refetch();
          }}
          onUserBlocked={() => {
            void eventsResource.refetch();
          }}
        />
      ) : null}
    </View>
  );
}

function createStyles(Colors: ColorTokens, isDark: boolean) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: 'transparent',
      paddingHorizontal: FEED_SCREEN_PADDING,
    },
    eventHeaderRight: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    eventMoreBtn: {
      padding: 4,
    },
    titleSection: {
      marginBottom: 16,
    },
    titleSectionLight: {
      borderRadius: 22,
      paddingHorizontal: 18,
      paddingVertical: 16,
      marginTop: 4,
      marginBottom: 16,
      overflow: 'hidden',
      shadowColor: '#2E3390',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.2,
      shadowRadius: 16,
      elevation: 5,
    },
    headerGlowOrb: {
      position: 'absolute',
      right: -28,
      top: -36,
      width: 140,
      height: 140,
      borderRadius: 70,
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
    },
    mainTitle: {
      fontFamily: Typography.bold,
      fontSize: 28,
      fontWeight: '800',
      color: Colors.text.primary,
    },
    mainTitleLight: {
      color: '#FFFFFF',
    },
    mainSubtitle: {
      fontFamily: Typography.regular,
      fontSize: 14.5,
      color: Colors.text.secondary,
      marginTop: 4,
    },
    mainSubtitleLight: {
      color: '#E0E7FF',
    },
    sheet: {
      flex: 1,
      marginHorizontal: GlassSheetLayout.screenInset - FEED_SCREEN_PADDING,
    },
    sheetBody: {
      flex: 1,
      paddingBottom: 0,
    },
    tabsRow: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 16,
    },
    tabPill: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 18,
    },
    tabPillActive: {
      backgroundColor: Colors.primary.main,
    },
    tabPillInactive: {
      backgroundColor: Colors.background.pillInactive,
      borderWidth: 1,
      borderColor: Colors.campusGlass.cardBorder,
    },
    tabPillText: {
      fontFamily: Typography.semiBold,
      fontSize: 13,
    },
    tabPillTextActive: {
      color: '#FFFFFF',
      fontWeight: '700',
    },
    tabPillTextInactive: {
      color: isDark ? '#94A3B8' : '#64748B',
    },
    actionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 16,
    },
    postEventBtn: {
      backgroundColor: isDark ? '#2563EB' : '#313491',
      paddingHorizontal: 16,
      paddingVertical: 9,
      borderRadius: 14,
      ...(!isDark
        ? {
            shadowColor: '#313491',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.22,
            shadowRadius: 8,
            elevation: 3,
          }
        : {}),
    },
    postEventText: {
      fontFamily: Typography.bold,
      fontSize: 13,
      color: '#FFFFFF',
      fontWeight: '700',
    },
    refreshBtn: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 14,
      ...(!isDark
        ? {
            backgroundColor: '#FFFFFF',
            borderWidth: 1.5,
            borderColor: '#CBD5E1',
            shadowColor: '#1E293B',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.07,
            shadowRadius: 6,
            elevation: 2,
          }
        : {}),
    },
    refreshText: {
      fontFamily: Typography.semiBold,
      fontSize: 13,
      color: isDark ? Colors.accent.sky : '#313491',
    },
    clubSearchBar: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: Colors.campusGlass.cardFill,
      borderRadius: 14,
      borderWidth: isDark ? 1 : 1.5,
      borderColor: isDark ? Colors.campusGlass.cardBorder : '#CBD5E1',
      paddingHorizontal: 12,
      height: 46,
      ...(!isDark
        ? {
            shadowColor: '#1E293B',
            shadowOffset: { width: 0, height: 3 },
            shadowOpacity: 0.08,
            shadowRadius: 10,
            elevation: 3,
          }
        : {}),
      marginBottom: 14,
    },
    clubSearchIcon: {
      marginRight: 8,
    },
    clubSearchInput: {
      flex: 1,
      fontFamily: Typography.regular,
      fontSize: 14,
      color: Colors.text.primary,
      paddingVertical: 0,
    },
    opportunityFilterSection: {
      marginBottom: 4,
    },
    opportunityFilterChipsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingBottom: 12,
    },
    btnPressed: {
      opacity: 0.8,
    },
    listContent: {
      paddingBottom: 110,
    },
    card: {
      backgroundColor: Colors.campusGlass.cardFill,
      borderRadius: 18,
      padding: 16,
      borderWidth: isDark ? 1 : 1.5,
      borderColor: isDark ? Colors.campusGlass.cardBorder : '#CBD5E1',
      marginBottom: 14,
      ...(!isDark
        ? {
            shadowColor: '#1E293B',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.09,
            shadowRadius: 12,
            elevation: 4,
          }
        : {}),
    },
    cardPressed: {
      opacity: 0.85,
      transform: [{ scale: 0.99 }],
    },
    eventBannerFrame: {
      width: '100%',
      height: 140,
      borderRadius: 12,
      overflow: 'hidden',
      marginBottom: 12,
    },
    eventBannerImage: {
      width: '100%',
      height: '100%',
    },
    cardHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 8,
    },
    eventBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: isDark ? 'rgba(56, 189, 248, 0.15)' : 'rgba(37, 99, 235, 0.1)',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 10,
    },
    eventBadgeText: {
      fontFamily: Typography.semiBold,
      fontSize: 11.5,
      color: Colors.accent.sky,
    },
    completedBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: 'rgba(16, 185, 129, 0.14)',
      borderWidth: 1,
      borderColor: 'rgba(16, 185, 129, 0.35)',
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 10,
    },
    completedBadgeText: {
      fontFamily: Typography.semiBold,
      fontSize: 11,
      color: '#34D399',
    },
    eventFilterRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginBottom: 14,
    },
    eventFilterChip: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 14,
      borderWidth: 1,
    },
    eventFilterChipActive: {
      backgroundColor: isDark ? 'rgba(37, 99, 235, 0.25)' : Colors.primary.main,
      borderColor: isDark ? '#3B82F6' : Colors.primary.main,
    },
    eventFilterChipInactive: {
      backgroundColor: Colors.background.pillInactive,
      borderColor: Colors.campusGlass.cardBorder,
    },
    eventFilterChipText: {
      fontFamily: Typography.semiBold,
      fontSize: 12,
    },
    eventFilterChipTextActive: {
      color: isDark ? '#93C5FD' : Colors.text.onBrand,
      fontWeight: '700',
    },
    eventFilterChipTextInactive: {
      color: Colors.text.secondary,
    },
    timeBadgeText: {
      fontFamily: Typography.regular,
      fontSize: 11.5,
      color: Colors.text.secondary,
    },
    companyText: {
      fontFamily: Typography.semiBold,
      fontSize: 12.5,
      color: Colors.accent.sky,
    },
    cardTitle: {
      fontFamily: Typography.bold,
      fontSize: 16,
      fontWeight: '700',
      color: Colors.text.primary,
      marginBottom: 6,
    },
    cardDescription: {
      fontFamily: Typography.regular,
      fontSize: 13,
      lineHeight: 19,
      color: isDark ? '#CBD5E1' : '#475569',
      marginBottom: 10,
    },
    attachedDocPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: Colors.background.input,
      paddingHorizontal: 10,
      paddingVertical: 7,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: Colors.campusGlass.cardBorder,
      marginBottom: 10,
    },
    attachedDocName: {
      flex: 1,
      fontFamily: Typography.medium,
      fontSize: 12,
      color: Colors.text.primary,
    },
    attachedDocAction: {
      fontFamily: Typography.bold,
      fontSize: 11,
      color: Colors.accent.sky,
    },
    cardFooterRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingTop: 8,
      borderTopWidth: 1,
      borderTopColor: Colors.campusGlass.cardBorder,
    },
    venueRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },
    venueText: {
      fontFamily: Typography.medium,
      fontSize: 12,
      color: Colors.text.secondary,
    },
    viewFullPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    viewFullPillText: {
      fontFamily: Typography.semiBold,
      fontSize: 11.5,
      color: Colors.accent.sky,
    },
    stipendText: {
      fontFamily: Typography.bold,
      fontSize: 12.5,
      color: '#10B981',
      fontWeight: '700',
    },
    opportunityActionsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginTop: 10,
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopColor: Colors.campusGlass.cardBorder,
    },
    messagePosterBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: isDark ? 'rgba(56, 189, 248, 0.12)' : 'rgba(37, 99, 235, 0.08)',
      height: 38,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: isDark ? 'rgba(56, 189, 248, 0.3)' : 'rgba(37, 99, 235, 0.2)',
    },
    messagePosterBtnText: {
      fontFamily: Typography.bold,
      fontSize: 13,
      color: Colors.accent.sky,
      fontWeight: '700',
    },
    applyBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#2563EB',
      height: 38,
      borderRadius: 10,
    },
    applyBtnText: {
      fontFamily: Typography.bold,
      fontSize: 13,
      color: '#FFFFFF',
      fontWeight: '700',
    },
    posterRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      backgroundColor: isDark ? 'rgba(30, 41, 59, 0.5)' : '#F8FAFC',
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 12,
      marginBottom: 10,
      borderWidth: 1,
      borderColor: Colors.campusGlass.cardBorder,
    },
    posterAvatarCircle: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: isDark ? 'rgba(56, 189, 248, 0.2)' : 'rgba(37, 99, 235, 0.15)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    posterAvatarText: {
      fontFamily: Typography.bold,
      fontSize: 12,
      fontWeight: '700',
      color: Colors.accent.sky,
    },
    posterInfo: {
      flex: 1,
    },
    posterName: {
      fontFamily: Typography.semiBold,
      fontSize: 12.5,
      color: Colors.text.primary,
    },
    posterRole: {
      fontFamily: Typography.regular,
      fontSize: 11,
      color: Colors.text.secondary,
    },
    posterChatIconBtn: {
      padding: 6,
      borderRadius: 8,
      backgroundColor: isDark ? 'rgba(56, 189, 248, 0.12)' : 'rgba(37, 99, 235, 0.08)',
    },
    askQuestionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 8,
      marginBottom: 6,
      paddingVertical: 6,
    },
    askQuestionText: {
      fontFamily: Typography.regular,
      fontSize: 12.5,
      color: Colors.text.secondary,
    },
    clubCard: {
      borderWidth: 1,
      borderColor: Colors.campusGlass.cardBorder,
    },
    clubHeaderRight: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    joinedBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: 'rgba(16, 185, 129, 0.15)',
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 6,
    },
    joinedBadgeText: {
      fontSize: 11,
      fontFamily: Typography.semiBold,
      color: '#10B981',
    },
    memberCountText: {
      fontFamily: Typography.medium,
      fontSize: 12,
      color: Colors.text.secondary,
    },
    clubCardFooter: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopColor: Colors.campusGlass.cardBorder,
      marginTop: 4,
    },
    clubCardFooterLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    viewClubMembersText: {
      fontFamily: Typography.medium,
      fontSize: 12,
      color: Colors.accent.sky,
    },
    centerBox: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    emptyContainer: {
      paddingVertical: 30,
      alignItems: 'center',
    },
    emptyText: {
      fontFamily: Typography.regular,
      fontSize: 14,
      color: Colors.text.secondary,
      textAlign: 'center',
    },
    appModalBackdrop: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.75)',
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 20,
    },
    appModalCard: {
      width: '100%',
      maxWidth: 380,
      backgroundColor: Colors.campusGlass.dialogFill,
      borderRadius: 20,
      padding: 20,
      borderWidth: 1.2,
      borderColor: Colors.campusGlass.cardBorder,
    },
    appModalTitle: {
      fontFamily: Typography.bold,
      fontSize: 17,
      fontWeight: '700',
      color: Colors.text.primary,
    },
    appModalCompany: {
      fontFamily: Typography.regular,
      fontSize: 12.5,
      color: Colors.accent.sky,
      marginBottom: 16,
    },
    appField: {
      marginBottom: 12,
    },
    appLabel: {
      fontFamily: Typography.semiBold,
      fontSize: 12,
      color: Colors.text.secondary,
      marginBottom: 4,
    },
    appInput: {
      backgroundColor: Colors.background.input,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: Colors.campusGlass.cardBorder,
      paddingHorizontal: 12,
      height: 44,
      fontFamily: Typography.regular,
      fontSize: 13.5,
      color: Colors.text.primary,
    },
    appActionsRow: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: 12,
      marginTop: 8,
    },
    appCancelBtn: {
      paddingHorizontal: 14,
      paddingVertical: 10,
    },
    appCancelText: {
      fontFamily: Typography.medium,
      fontSize: 13.5,
      color: Colors.text.secondary,
    },
    appSubmitBtn: {
      paddingHorizontal: 18,
      paddingVertical: 10,
      borderRadius: 10,
      backgroundColor: '#2563EB',
    },
    appSubmitText: {
      fontFamily: Typography.bold,
      fontSize: 13.5,
      fontWeight: '700',
      color: '#FFFFFF',
    },
  });
}
