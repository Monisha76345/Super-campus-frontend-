import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppAlert } from '@/components/ui';
import type { ColorTokens } from '@/constants/colors';
import { CenteredDialog } from '@/constants/theme';
import { useAuthSession } from '@/features/auth';
import { type SearchUser, useUserSearch } from '@/features/chat';
import { errorMessage } from '@/lib/api/error-message';
import { useAppTheme } from '@/theme/app-theme';

import { AdminSportsControlsModal } from '@/features/sports/components/admin-sports-controls-modal';
import { CAMPUS_SPORTS_LIST } from '@/features/sports/constants/campus-sports.constants';
import { useSlotAvailability } from '@/features/sports/hooks/use-slot-availability';
import { useCreateSportsBooking } from '@/features/sports/hooks/use-sports-booking-actions';
import { useSportsFacilities } from '@/features/sports/hooks/use-sports-facilities';
import type {
  SlotAvailability,
  SportsBooking,
  SportsFacility,
  SportType,
} from '@/features/sports/types/sports.types';
import { placeholderFacility } from '@/features/sports/utils/sports-fallbacks';
import { isoDateFromToday } from '@/features/sports/utils/sports-time';

const MAX_TEAMMATE_RESULTS = 12;
const DEFAULT_ROSTER_SIZE = 4;

type ChooseSportModalProps = {
  visible: boolean;
  onClose: () => void;
  onBookingSuccess: (booking: SportsBooking) => void;
  initialSport?: SportType | null;
};

export function ChooseSportModal({
  visible,
  onClose,
  onBookingSuccess,
  initialSport,
}: ChooseSportModalProps) {
  const insets = useSafeAreaInsets();
  const { scheme, colors: Colors } = useAppTheme();
  const isDark = scheme === 'dark';
  const styles = useMemo(() => createStyles(Colors, isDark), [Colors, isDark]);

  const { showAlert } = useAppAlert();
  const facilitiesResource = useSportsFacilities({}, visible);
  const facilities = useMemo(() => facilitiesResource.data ?? [], [facilitiesResource.data]);

  // Slot booking sheet state
  const [activeFacility, setActiveFacility] = useState<SportsFacility | null>(null);
  const [selectedSportType, setSelectedSportType] = useState<SportType | null>(null);
  const [selectedDate, setSelectedDate] = useState(() => isoDateFromToday());
  const slotsResource = useSlotAvailability(activeFacility?.id ?? null, selectedDate);
  const slots = useMemo(() => slotsResource.data?.slots ?? [], [slotsResource.data]);
  const loadingSlots = slotsResource.isLoading;
  const [selectedSlot, setSelectedSlot] = useState<SlotAvailability | null>(null);
  const [isOpenGame, setIsOpenGame] = useState(false);
  const createBooking = useCreateSportsBooking();
  const bookingInProgress = createBooking.isPending;

  // Teammates selection during booking
  const [selectedTeammates, setSelectedTeammates] = useState<SearchUser[]>([]);
  const [showUserPicker, setShowUserPicker] = useState(false);
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [userSearchResults, setUserSearchResults] = useState<SearchUser[]>([]);
  const userSearch = useUserSearch();
  const isSearchingUsers = userSearch.isPending;

  const { user } = useAuthSession();
  const roleNorm = (user?.role || '').toLowerCase();
  const isAdmin =
    roleNorm === 'admin' ||
    roleNorm === 'superadmin' ||
    roleNorm === 'campus_admin';

  const [adminModalVisible, setAdminModalVisible] = useState(false);

  // Bookings are allowed for today and tomorrow only.
  const availableDates = useMemo(
    () => [
      { dateStr: isoDateFromToday(0), label: 'Today' },
      { dateStr: isoDateFromToday(1), label: 'Tomorrow' },
    ],
    [],
  );

  const resetSlotSelection = () => {
    setSelectedSlot(null);
    setSelectedTeammates([]);
    setShowUserPicker(false);
  };

  const changeFacility = (facility: SportsFacility | null) => {
    setActiveFacility(facility);
    if (facility) resetSlotSelection();
  };

  const changeDate = (date: string) => {
    setSelectedDate(date);
    resetSlotSelection();
  };

  // Open directly to the requested sport's court drawer (skip the intermediate picker screen).
  const [syncedWith, setSyncedWith] = useState<{
    visible: boolean;
    initialSport: SportType | null | undefined;
    facilities: SportsFacility[];
  }>({ visible: false, initialSport: undefined, facilities: [] });
  if (
    syncedWith.visible !== visible ||
    syncedWith.initialSport !== initialSport ||
    syncedWith.facilities !== facilities
  ) {
    setSyncedWith({ visible, initialSport, facilities });
    if (visible) {
      const targetSport = initialSport ?? CAMPUS_SPORTS_LIST[0].sportType;
      const sportCard =
        CAMPUS_SPORTS_LIST.find((s) => s.sportType === targetSport) ?? CAMPUS_SPORTS_LIST[0];
      setSelectedSportType(targetSport);
      const match =
        facilities.find((f) => f.sportType === targetSport) ||
        facilities.find((f) => f.name.toLowerCase().includes(sportCard.title.toLowerCase())) ||
        facilities[0] ||
        placeholderFacility(sportCard);
      changeFacility(match);
    } else {
      setActiveFacility(null);
      setSelectedSportType(null);
    }
  }

  const availableCourtsForSport = useMemo(() => {
    if (!selectedSportType) return [];
    return facilities.filter((f) => f.sportType === selectedSportType);
  }, [facilities, selectedSportType]);

  const handleSearchTeammates = async (query: string) => {
    setUserSearchQuery(query);
    try {
      const res = await userSearch.mutate(query);
      setUserSearchResults(res.filter((u) => !selectedTeammates.some((t) => t.userId === u.userId)));
    } catch {
      setUserSearchResults([]);
    }
  };

  const handleAddTeammate = (teammate: SearchUser) => {
    const maxPlayers = activeFacility?.maxPlayers || DEFAULT_ROSTER_SIZE;
    if (selectedTeammates.length >= maxPlayers - 1) {
      showAlert('Roster Full', `Maximum players for this court is ${maxPlayers}.`, 'warning');
      return;
    }
    setSelectedTeammates([...selectedTeammates, teammate]);
    setUserSearchResults(userSearchResults.filter((u) => u.userId !== teammate.userId));
  };

  const handleRemoveTeammate = (userId: string) => {
    setSelectedTeammates(selectedTeammates.filter((u) => u.userId !== userId));
  };

  const handleConfirmBooking = async () => {
    if (!activeFacility || !selectedSlot) {
      showAlert('Selection Required', 'Please select a bookable time slot.', 'warning');
      return;
    }

    try {
      const newBooking = await createBooking.mutate({
        facilityId: activeFacility.id,
        bookingDate: selectedDate,
        startTime: selectedSlot.startTime,
        endTime: selectedSlot.endTime,
        isOpenGame,
        maxPlayers: activeFacility.maxPlayers || DEFAULT_ROSTER_SIZE,
        teammates: selectedTeammates.map((t) => ({
          userId: t.userId,
          userName: t.fullName,
          userUsn: t.usn,
        })),
      });

      const bookingWithSport: SportsBooking = {
        ...newBooking,
        facilityName: newBooking.facilityName || activeFacility.name,
        sportType: newBooking.sportType || activeFacility.sportType || selectedSportType,
        venueType: newBooking.venueType || activeFacility.venueType,
        location: newBooking.location || activeFacility.location,
      };

      setActiveFacility(null);
      setSelectedTeammates([]);
      onClose();
      onBookingSuccess(bookingWithSport);
    } catch (err) {
      showAlert('Booking Error', errorMessage(err, 'Could not confirm court booking.'), 'error');
    }
  };

  const handleClose = () => {
    setActiveFacility(null);
    onClose();
  };

  if (!visible) return null;

  return (
    <>
      {/* Slot Selection Modal Drawer — opens directly over the Sports screen */}
      {activeFacility && (
        <Modal
          visible={visible && Boolean(activeFacility)}
          transparent
          animationType="fade"
          onRequestClose={handleClose}
        >
          <View style={styles.drawerOverlay}>
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={handleClose}
              accessibilityLabel="Close booking sheet"
            />
            <View style={styles.drawerContent}>
              <View style={styles.drawerHandle} />
              <View style={styles.drawerHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.drawerCourtTitle}>{activeFacility.name}</Text>
                  <Text style={styles.drawerCourtSubtitle}>
                    {activeFacility.venueType} · {activeFacility.location}
                  </Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  {isAdmin && (
                    <Pressable
                      onPress={() => setAdminModalVisible(true)}
                      style={styles.adminActionPill}
                    >
                      <Ionicons name="shield-checkmark" size={13} color="#38BDF8" />
                      <Text style={styles.adminActionPillText}>Admin</Text>
                    </Pressable>
                  )}
                  <Pressable onPress={handleClose} style={styles.drawerCloseBtn}>
                    <Ionicons name="close" size={20} color={Colors.text.secondary} />
                  </Pressable>
                </View>
              </View>

              <ScrollView
                style={styles.drawerBody}
                contentContainerStyle={styles.drawerBodyContent}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator
                bounces
                nestedScrollEnabled
              >
                {/* 2-Day Booking Window Notice */}
                <View style={styles.windowNoticeRow}>
                  <Ionicons name="time-outline" size={14} color="#38BDF8" />
                  <Text style={styles.windowNoticeText}>
                    2-Day Booking Window: Dates automatically roll. Slots bookable up to 2 days only.
                  </Text>
                </View>


                {/* Multiple Courts Switcher (e.g. Pickleball Court 1 vs Court 2) */}
                {availableCourtsForSport.length > 1 && (
                  <View style={styles.courtChipsRow}>
                    {availableCourtsForSport.map((court) => {
                      const isCourtActive = activeFacility.id === court.id;
                      return (
                        <Pressable
                          key={court.id}
                          onPress={() => changeFacility(court)}
                          style={[styles.courtChip, isCourtActive && styles.courtChipActive]}
                        >
                          <Text
                            style={[
                              styles.courtChipText,
                              isCourtActive && styles.courtChipTextActive,
                            ]}
                          >
                            {court.name}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                )}

                {/* Date Chips */}
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.dateStrip}
                >
                  {availableDates.map((item) => {
                    const active = selectedDate === item.dateStr;
                    return (
                      <Pressable
                        key={item.dateStr}
                        onPress={() => changeDate(item.dateStr)}
                        style={[styles.dateChip, active && styles.dateChipActive]}
                      >
                        <Text style={[styles.dateChipText, active && styles.dateChipTextActive]}>
                          {item.label}
                        </Text>
                        <Text
                          style={[
                            styles.dateChipSub,
                            active && styles.dateChipSubActive,
                          ]}
                        >
                          {item.dateStr.slice(5)}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>

                {/* Time Slots Grid */}
                <View style={styles.slotHeaderRow}>
                  <Text style={styles.sectionHeading}>
                    Available Time Slots ({activeFacility.slotDurationMinutes || 60} min)
                  </Text>
                  {isAdmin && (
                    <Pressable onPress={() => setAdminModalVisible(true)} style={styles.editTimingsLink}>
                      <Ionicons name="create-outline" size={13} color="#38BDF8" />
                      <Text style={styles.editTimingsLinkText}>Edit Timings</Text>
                    </Pressable>
                  )}
                </View>

                {/* If day is completely called off */}
                {slots.length > 0 && slots.every((s) => s.status === 'BLOCKED') && (
                  <View style={styles.calledOffBanner}>
                    <Ionicons name="ban" size={20} color="#EF4444" />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.calledOffBannerTitle}>Court Bookings Called Off</Text>
                      <Text style={styles.calledOffBannerReason}>
                        {slots.find((s) => s.blockedReason)?.blockedReason ||
                          'Court has been called off for this day by campus administration.'}
                      </Text>
                      {isAdmin && (
                        <Pressable
                          onPress={() => setAdminModalVisible(true)}
                          style={styles.bannerAdminBtn}
                        >
                          <Text style={styles.bannerAdminBtnText}>Admin: Reopen Bookings</Text>
                        </Pressable>
                      )}
                    </View>
                  </View>
                )}

                {loadingSlots ? (
                  <View style={{ paddingVertical: 30, alignItems: 'center' }}>
                    <ActivityIndicator
                      size="small"
                      color={isDark ? '#38BDF8' : Colors.primary.main}
                    />
                  </View>
                ) : (
                  <View style={styles.slotsWrapper}>
                    <View style={styles.slotsGrid}>
                      {slots.map((slot) => {
                        const isSelected = selectedSlot?.startTime === slot.startTime;
                        const isAvailable = slot.status === 'AVAILABLE';
                        const isBlocked = slot.status === 'BLOCKED';
                        return (
                          <Pressable
                            key={slot.startTime}
                            disabled={!isAvailable}
                            onPress={() => setSelectedSlot(slot)}
                            style={[
                              styles.slotBox,
                              isAvailable && styles.slotBoxAvailable,
                              isSelected && styles.slotBoxSelected,
                              !isAvailable && styles.slotBoxUnavailable,
                              isBlocked && styles.slotBoxBlocked,
                            ]}
                          >
                            <Text
                              style={[
                                styles.slotTimeText,
                                isSelected && styles.slotTimeTextSelected,
                                !isAvailable && styles.slotTimeTextMuted,
                              ]}
                            >
                              {slot.startTime.slice(0, 5)} - {slot.endTime.slice(0, 5)}
                            </Text>
                            <Text
                              style={[
                                styles.slotStatusSub,
                                isSelected && styles.slotStatusSubSelected,
                                isBlocked && styles.slotStatusBlocked,
                              ]}
                              numberOfLines={1}
                            >
                              {slot.status === 'AVAILABLE'
                                ? 'Available'
                                : slot.status === 'BOOKED'
                                ? 'Booked'
                                : isBlocked
                                ? 'Called Off'
                                : 'Past'}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                )}

                {/* Select Teammates Section */}
                <View style={styles.teammatesSection}>
                  <View style={styles.teammatesSectionHeader}>
                    <Text style={styles.sectionHeading}>
                      Add Teammates ({1 + selectedTeammates.length}/{activeFacility.maxPlayers})
                    </Text>
                    {1 + selectedTeammates.length < (activeFacility.maxPlayers || 4) && (
                      <Pressable
                        onPress={() => {
                          const next = !showUserPicker;
                          setShowUserPicker(next);
                          if (next && userSearchResults.length === 0) {
                            handleSearchTeammates('');
                          }
                        }}
                        style={styles.addTeammateBtn}
                      >
                        <Ionicons
                          name={showUserPicker ? 'chevron-up' : 'person-add-outline'}
                          size={14}
                          color={isDark ? '#38BDF8' : Colors.primary.main}
                        />
                        <Text style={styles.addTeammateBtnText}>
                          {showUserPicker ? 'Close' : '+ Add'}
                        </Text>
                      </Pressable>
                    )}
                  </View>

                  {/* Selected Teammate Chips */}
                  <View style={styles.teammateChipsWrap}>
                    <View style={styles.hostChip}>
                      <Ionicons name="star" size={11} color="#FBBF24" />
                      <Text style={styles.hostChipText}>You (Host)</Text>
                    </View>
                    {selectedTeammates.map((tm) => (
                      <View key={tm.userId} style={styles.teammateChip}>
                        <Text style={styles.teammateChipName} numberOfLines={1}>
                          {tm.fullName}
                        </Text>
                        <Pressable
                          onPress={() => handleRemoveTeammate(tm.userId)}
                          hitSlop={8}
                          style={styles.removeTeammateBtn}
                        >
                          <Ionicons name="close-circle" size={14} color={Colors.text.tertiary} />
                        </Pressable>
                      </View>
                    ))}
                  </View>

                  {/* Inline Teammate Search & Picker */}
                  {showUserPicker && (
                    <View style={styles.userPickerBox}>
                      <View style={styles.pickerSearchInputRow}>
                        <Ionicons name="search" size={15} color={Colors.text.tertiary} />
                        <TextInput
                          style={styles.pickerSearchInput}
                          placeholder="Search students by name or USN..."
                          placeholderTextColor={Colors.text.tertiary}
                          value={userSearchQuery}
                          onChangeText={handleSearchTeammates}
                        />
                        {isSearchingUsers && (
                          <ActivityIndicator
                            size="small"
                            color={isDark ? '#38BDF8' : Colors.primary.main}
                          />
                        )}
                      </View>

                      {/* Keep list in parent ScrollView — nested ScrollView blocked teammate scrolling */}
                      <View>
                        {userSearchResults.slice(0, MAX_TEAMMATE_RESULTS).map((u) => (
                          <View key={u.userId} style={styles.userPickerItem}>
                            <View style={styles.userPickerAvatar}>
                              <Text style={styles.userPickerAvatarText}>
                                {u.initials || u.fullName.slice(0, 2).toUpperCase()}
                              </Text>
                            </View>
                            <View style={styles.userPickerMeta}>
                              <Text style={styles.userPickerName}>{u.fullName}</Text>
                              <Text style={styles.userPickerSub}>
                                {u.usn || u.role || 'Student'}
                              </Text>
                            </View>
                            <Pressable
                              onPress={() => handleAddTeammate(u)}
                              style={styles.pickUserBtn}
                            >
                              <Text style={styles.pickUserBtnText}>+ Add</Text>
                            </Pressable>
                          </View>
                        ))}
                        {!isSearchingUsers && userSearchResults.length === 0 && (
                          <Text style={styles.noStudentsFoundText}>
                            {userSearchQuery ? 'No matching students found' : 'Type to search students'}
                          </Text>
                        )}
                      </View>
                    </View>
                  )}
                </View>

                {/* Open Game Toggle */}
                <View style={styles.openGameToggleRow}>
                  <View style={{ flex: 1, marginRight: 12 }}>
                    <Text style={styles.openGameLabel}>Invite campus players</Text>
                    <Text style={styles.openGameDesc}>
                      List in Open Games so campus students can join your match
                    </Text>
                  </View>
                  <Switch
                    value={isOpenGame}
                    onValueChange={setIsOpenGame}
                    trackColor={{ false: isDark ? '#334155' : '#CBD5E1', true: Colors.primary.main }}
                    thumbColor={isOpenGame ? (isDark ? '#38BDF8' : '#FFFFFF') : '#94A3B8'}
                  />
                </View>
                </ScrollView>

                {/* Sticky CTA — always visible above teammates/search overflow */}
                <View style={styles.drawerFooter}>
                  <Pressable
                    disabled={!selectedSlot || bookingInProgress}
                    onPress={handleConfirmBooking}
                    style={[
                      styles.confirmBookingBtn,
                      (!selectedSlot || bookingInProgress) && styles.confirmBookingBtnDisabled,
                    ]}
                  >
                    {bookingInProgress ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <>
                        <Text style={styles.confirmBookingBtnText}>
                          {selectedSlot
                            ? `Book Slot (${selectedSlot.startTime.slice(0, 5)})`
                            : 'Select a Time Slot'}
                        </Text>
                        <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
                      </>
                    )}
                  </Pressable>
                </View>
              </View>
            </View>
          </Modal>
        )}

      {/* Admin Controls Modal for Timings & Day Call-offs */}
      <AdminSportsControlsModal
        visible={adminModalVisible}
        onClose={() => setAdminModalVisible(false)}
        initialFacilityId={activeFacility?.id}
        onUpdated={() => {
          void facilitiesResource.refetch();
          void slotsResource.refetch();
        }}
      />
    </>
  );
}

function createStyles(Colors: ColorTokens, isDark: boolean) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: Colors.campusGlass.canvas,
      paddingTop: 54,
      paddingHorizontal: 16,
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
    },
    backBtn: {
      padding: 6,
      marginRight: 10,
    },
    topBarTitle: {
      fontSize: 24,
      fontWeight: '800',
      color: Colors.text.primary,
    },
    topSubtitle: {
      fontSize: 14,
      color: Colors.text.secondary,
      marginBottom: 18,
      paddingHorizontal: 6,
    },
    searchBarBox: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: Colors.background.surface,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      paddingHorizontal: 14,
      height: 48,
      marginBottom: 16,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: isDark ? 0.2 : 0.04,
      shadowRadius: 2,
      elevation: 1,
    },
    searchInput: {
      flex: 1,
      color: Colors.text.primary,
      fontSize: 14,
      marginLeft: 10,
    },
    filterRow: {
      flexDirection: 'row',
      gap: 10,
      marginBottom: 20,
    },
    filterChip: {
      paddingHorizontal: 18,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: Colors.background.surface,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
    },
    filterChipActive: {
      backgroundColor: Colors.primary.main,
      borderColor: isDark ? Colors.primary.accent : Colors.primary.main,
    },
    filterChipText: {
      color: Colors.text.secondary,
      fontSize: 13,
      fontWeight: '600',
    },
    filterChipTextActive: {
      color: '#FFFFFF',
      fontWeight: '700',
    },
    centerBox: {
      paddingTop: 60,
      alignItems: 'center',
    },
    emptyCard: {
      backgroundColor: Colors.background.surface,
      borderRadius: 18,
      padding: 24,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      marginTop: 10,
    },
    emptyTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: Colors.text.primary,
      marginBottom: 6,
    },
    emptyBody: {
      fontSize: 13,
      color: Colors.text.secondary,
      lineHeight: 18,
    },
    facilityList: {
      paddingBottom: 30,
      gap: 12,
    },
    sportItemCard: {
      backgroundColor: isDark ? '#1F2636' : Colors.background.surface,
      borderRadius: 18,
      paddingVertical: 16,
      paddingHorizontal: 16,
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: isDark ? '#2B364A' : Colors.border.subtle,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: isDark ? 0.25 : 0.05,
      shadowRadius: 3,
      elevation: 2,
    },
    sportItemIconCircle: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: '#0D9488',
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 14,
    },
    sportItemMeta: {
      flex: 1,
    },
    sportItemTitle: {
      fontSize: 17,
      fontWeight: '700',
      color: Colors.text.primary,
    },
    sportItemSubtitle: {
      fontSize: 13,
      color: Colors.text.secondary,
      marginTop: 2,
    },
    sportItemTag: {
      fontSize: 12,
      fontWeight: '700',
      color: '#34D399',
      marginTop: 3,
    },
    courtChipsRow: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 12,
      marginTop: 4,
    },
    courtChip: {
      paddingHorizontal: 14,
      paddingVertical: 6,
      borderRadius: 16,
      backgroundColor: isDark ? '#1E293B' : 'rgba(37, 99, 235, 0.08)',
      borderWidth: 1,
      borderColor: isDark ? '#334155' : 'rgba(37, 99, 235, 0.2)',
    },
    courtChipActive: {
      backgroundColor: Colors.primary.main,
      borderColor: isDark ? Colors.primary.accent : Colors.primary.main,
    },
    courtChipText: {
      color: Colors.text.secondary,
      fontSize: 12,
      fontWeight: '600',
    },
    courtChipTextActive: {
      color: '#FFFFFF',
      fontWeight: '700',
    },
    drawerOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.75)',
      justifyContent: 'center',
      paddingHorizontal: CenteredDialog.screenInset,
    },
    drawerContent: {
      backgroundColor: Colors.campusGlass.dialogFill,
      borderRadius: 28,
      paddingHorizontal: 20,
      paddingTop: 20,
      paddingBottom: 16,
      maxHeight: '88%',
      width: '100%',
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: Colors.border.subtle,
    },
    drawerBody: {
      flexGrow: 1,
      flexShrink: 1,
      minHeight: 180,
    },
    drawerBodyContent: {
      paddingBottom: 20,
      flexGrow: 1,
    },
    drawerFooter: {
      flexShrink: 0,
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: Colors.border.subtle,
      backgroundColor: Colors.campusGlass.dialogFill,
    },
    drawerHandle: {
      width: 40,
      height: 4,
      backgroundColor: isDark ? '#334155' : '#CBD5E1',
      borderRadius: 2,
      alignSelf: 'center',
      marginBottom: 14,
    },
    drawerHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 16,
    },
    drawerCourtTitle: {
      fontSize: 18,
      fontWeight: '800',
      color: Colors.text.primary,
    },
    drawerCourtSubtitle: {
      fontSize: 12,
      color: Colors.text.secondary,
      marginTop: 2,
    },
    drawerCloseBtn: {
      padding: 6,
      borderRadius: 16,
      backgroundColor: isDark ? '#1E293B' : 'rgba(15, 23, 42, 0.06)',
    },
    dateStrip: {
      gap: 10,
      paddingBottom: 14,
    },
    dateChip: {
      backgroundColor: isDark ? '#111827' : 'rgba(15, 23, 42, 0.04)',
      borderRadius: 14,
      paddingHorizontal: 14,
      paddingVertical: 10,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      minWidth: 80,
    },
    dateChipActive: {
      backgroundColor: Colors.primary.main,
      borderColor: isDark ? Colors.primary.accent : Colors.primary.main,
    },
    dateChipText: {
      color: Colors.text.secondary,
      fontSize: 12,
      fontWeight: '700',
    },
    dateChipTextActive: {
      color: '#FFFFFF',
    },
    dateChipSub: {
      color: Colors.text.tertiary,
      fontSize: 10,
      marginTop: 2,
    },
    dateChipSubActive: {
      color: '#BFDBFE',
    },
    sectionHeading: {
      fontSize: 13,
      fontWeight: '700',
      color: Colors.text.secondary,
      marginBottom: 10,
    },
    slotsWrapper: {
      position: 'relative',
      marginBottom: 14,
    },
    slotsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    slotBox: {
      width: '48%',
      borderRadius: 12,
      paddingVertical: 10,
      paddingHorizontal: 12,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
    },
    slotBoxAvailable: {
      backgroundColor: isDark ? '#111827' : 'rgba(15, 23, 42, 0.03)',
      borderColor: Colors.border.subtle,
    },
    slotBoxSelected: {
      backgroundColor: isDark ? '#1D4ED8' : Colors.primary.main,
      borderColor: isDark ? '#60A5FA' : Colors.primary.main,
    },
    slotBoxUnavailable: {
      backgroundColor: isDark ? '#0B0F19' : 'rgba(15, 23, 42, 0.02)',
      borderColor: Colors.border.subtle,
      opacity: 0.4,
    },
    slotTimeText: {
      fontSize: 12,
      fontWeight: '700',
      color: Colors.text.primary,
    },
    slotTimeTextSelected: {
      color: '#FFFFFF',
    },
    slotTimeTextMuted: {
      color: Colors.text.tertiary,
    },
    slotStatusSub: {
      fontSize: 10,
      color: '#10B981',
      marginTop: 2,
    },
    slotStatusSubSelected: {
      color: '#BFDBFE',
    },
    teammatesSection: {
      marginBottom: 14,
    },
    teammatesSectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 8,
    },
    addTeammateBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: isDark ? '#1E293B' : 'rgba(37, 99, 235, 0.08)',
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 8,
    },
    addTeammateBtnText: {
      color: isDark ? '#38BDF8' : Colors.primary.main,
      fontSize: 12,
      fontWeight: '700',
    },
    teammateChipsWrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginBottom: 10,
    },
    hostChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      backgroundColor: isDark ? '#1E1B4B' : '#EEF2FF',
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: isDark ? '#4338CA' : '#C7D2FE',
    },
    hostChipText: {
      color: isDark ? '#E0E7FF' : '#1E1B4B',
      fontSize: 12,
      fontWeight: '700',
    },
    teammateChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: isDark ? '#111827' : 'rgba(15, 23, 42, 0.04)',
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      maxWidth: 140,
    },
    teammateChipName: {
      color: Colors.text.primary,
      fontSize: 12,
      fontWeight: '600',
      flexShrink: 1,
    },
    removeTeammateBtn: {
      padding: 2,
    },
    userPickerBox: {
      backgroundColor: isDark ? '#111827' : 'rgba(15, 23, 42, 0.03)',
      borderRadius: 14,
      padding: 10,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      marginBottom: 12,
    },
    pickerSearchInputRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: Colors.background.surface,
      borderRadius: 10,
      paddingHorizontal: 10,
      height: 40,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      marginBottom: 8,
    },
    pickerSearchInput: {
      flex: 1,
      color: Colors.text.primary,
      fontSize: 13,
      marginLeft: 8,
    },
    userPickerItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 6,
      borderBottomWidth: 1,
      borderBottomColor: Colors.border.subtle,
    },
    userPickerAvatar: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: isDark ? '#1E293B' : 'rgba(37, 99, 235, 0.1)',
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 8,
    },
    userPickerAvatarText: {
      color: isDark ? '#38BDF8' : Colors.primary.main,
      fontSize: 10,
      fontWeight: '700',
    },
    userPickerMeta: {
      flex: 1,
    },
    userPickerName: {
      fontSize: 13,
      fontWeight: '600',
      color: Colors.text.primary,
    },
    userPickerSub: {
      fontSize: 11,
      color: Colors.text.tertiary,
    },
    pickUserBtn: {
      backgroundColor: Colors.primary.main,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 8,
    },
    pickUserBtnText: {
      color: '#FFFFFF',
      fontSize: 11,
      fontWeight: '700',
    },
    noStudentsFoundText: {
      fontSize: 12,
      color: Colors.text.tertiary,
      textAlign: 'center',
      paddingVertical: 12,
    },
    openGameToggleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: isDark ? '#111827' : 'rgba(15, 23, 42, 0.03)',
      padding: 12,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      marginBottom: 16,
    },
    openGameLabel: {
      fontSize: 13,
      fontWeight: '700',
      color: Colors.text.primary,
    },
    openGameDesc: {
      fontSize: 11,
      color: Colors.text.secondary,
      marginTop: 2,
    },
    confirmBookingBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      backgroundColor: Colors.primary.main,
      paddingVertical: 14,
      borderRadius: 16,
    },
    confirmBookingBtnDisabled: {
      backgroundColor: isDark ? '#1E293B' : '#94A3B8',
      opacity: 0.6,
    },
    confirmBookingBtnText: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '800',
    },
    adminActionPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: 'rgba(56, 189, 248, 0.12)',
      borderWidth: 1,
      borderColor: 'rgba(56, 189, 248, 0.35)',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 8,
    },
    adminActionPillText: {
      fontSize: 11,
      fontWeight: '700',
      color: '#38BDF8',
    },
    windowNoticeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: 'rgba(56, 189, 248, 0.08)',
      paddingHorizontal: 10,
      paddingVertical: 7,
      borderRadius: 10,
      marginBottom: 12,
    },
    windowNoticeText: {
      fontSize: 11,
      color: '#38BDF8',
      fontWeight: '600',
      flex: 1,
    },
    slotHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
    editTimingsLink: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 3,
      paddingVertical: 2,
    },
    editTimingsLinkText: {
      fontSize: 12,
      fontWeight: '600',
      color: '#38BDF8',
    },
    calledOffBanner: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
      backgroundColor: isDark ? 'rgba(239, 68, 68, 0.12)' : '#FEF2F2',
      borderWidth: 1,
      borderColor: isDark ? 'rgba(239, 68, 68, 0.3)' : '#FCA5A5',
      borderRadius: 12,
      padding: 12,
      marginBottom: 12,
    },
    calledOffBannerTitle: {
      fontSize: 13,
      fontWeight: '700',
      color: '#EF4444',
      marginBottom: 2,
    },
    calledOffBannerReason: {
      fontSize: 11,
      color: isDark ? '#FCA5A5' : '#B91C1C',
      lineHeight: 16,
    },
    bannerAdminBtn: {
      marginTop: 6,
      alignSelf: 'flex-start',
      backgroundColor: '#EF4444',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 6,
    },
    bannerAdminBtnText: {
      color: '#FFFFFF',
      fontSize: 10,
      fontWeight: '700',
    },
    slotBoxBlocked: {
      backgroundColor: isDark ? '#1C151B' : '#FEF2F2',
      borderColor: isDark ? '#7F1D1D' : '#FECACA',
    },
    slotStatusBlocked: {
      color: '#EF4444',
      fontWeight: '700',
    },
  });
}
