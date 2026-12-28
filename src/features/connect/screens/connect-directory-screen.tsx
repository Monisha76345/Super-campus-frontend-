import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { MemberCard } from '@/features/connect/components/member-card';
import { ALL_BATCHES, DIRECTORY_BATCHES, DIRECTORY_ROLES } from '@/features/connect/constants/connect.constants';
import { useConnectDirectory } from '@/features/connect/hooks/use-connect-directory';
import type { ConnectMember, DirectoryRole } from '@/features/connect/types/connect.types';
import { useAppTheme } from '@/theme/app-theme';

type ConnectDirectoryScreenProps = {
  onBack: () => void;
  onViewMemberProfile: (member: ConnectMember) => void;
};

const ROLES = DIRECTORY_ROLES;
const BATCHES = DIRECTORY_BATCHES;

const SEARCH_PLACEHOLDERS: Record<DirectoryRole, string> = {
  Alumni: 'Search alumni by name',
  Faculty: 'Search faculty by name',
  Connections: 'Search connections',
  Students: 'Search students by name',
};

export function ConnectDirectoryScreen({ onViewMemberProfile }: ConnectDirectoryScreenProps) {
  const { scheme, colors: Colors } = useAppTheme();
  const isDark = scheme === 'dark';
  const styles = useMemo(() => createStyles(Colors, isDark), [Colors, isDark]);

  const [selectedRole, setSelectedRole] = useState<DirectoryRole>('Alumni');
  const [selectedBatch, setSelectedBatch] = useState<string>(ALL_BATCHES);
  const [searchQuery, setSearchQuery] = useState('');
  const directory = useConnectDirectory({ role: selectedRole, batch: selectedBatch, query: searchQuery });
  const members = directory.people;
  const loading = directory.isLoading;
  const searchPlaceholder = SEARCH_PLACEHOLDERS[selectedRole];

  return (
    <View style={styles.container}>
      <FlatList
        data={members}
        keyExtractor={(item) => item.userId}
        renderItem={({ item }) => (
          <MemberCard member={item} onViewProfile={onViewMemberProfile} />
        )}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={directory.isRefreshing}
            onRefresh={directory.refetch}
            tintColor={Colors.primary.main}
          />
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            {/* Top Title Bar */}
            <View style={styles.header}>
              <Text style={styles.headerTitle} accessibilityRole="header">
                Discover Campus
              </Text>
            </View>

            {/* 1. Community Banner Card matching Image 2 */}
            <View style={styles.bannerCard}>
              <View style={styles.bannerIconWrap}>
                <Ionicons name="people" size={22} color={Colors.primary.lavender} />
              </View>
              <Text style={styles.bannerTitle}>Find your community</Text>
              <Text style={styles.bannerSub}>Explore and join campus clubs.</Text>
            </View>

            {/* 2. Search Input */}
            <View style={styles.searchBar}>
              <Ionicons name="search" size={18} color={Colors.campusGlass.textMuted} style={{ marginRight: 10 }} />
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder={searchPlaceholder}
                placeholderTextColor={Colors.campusGlass.textMuted}
                autoCorrect={false}
                style={styles.searchInput}
              />
              {searchQuery ? (
                <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
                  <Ionicons name="close-circle" size={18} color={Colors.campusGlass.textSecondary} />
                </Pressable>
              ) : null}
            </View>

            {/* 3. Role Filters Chips */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipsRow}>
              {ROLES.map((role) => {
                const isActive = selectedRole === role;
                return (
                  <Pressable
                    key={role}
                    onPress={() => setSelectedRole(role)}
                    style={[
                      styles.roleChip,
                      isActive ? styles.roleChipActive : styles.roleChipInactive,
                    ]}>
                    <Ionicons
                      name={
                        role === 'Alumni'
                          ? 'school'
                          : role === 'Students'
                            ? 'people'
                            : role === 'Faculty'
                              ? 'person-circle'
                              : 'person-add'
                      }
                      size={15}
                      color={isActive ? Colors.campusGlass.chipActiveText : Colors.campusGlass.textSecondary}
                      style={{ marginRight: 6 }}
                    />
                    <Text
                      style={[
                        styles.roleChipText,
                        isActive ? styles.roleChipTextActive : styles.roleChipTextInactive,
                      ]}>
                      {role}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* 4. Batch Selector Chips */}
            <Text style={styles.batchLabel}>{selectedRole} batch</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipsRow}>
              {BATCHES.map((batch) => {
                const isActive = selectedBatch === batch;
                return (
                  <Pressable
                    key={batch}
                    onPress={() => setSelectedBatch(batch)}
                    style={[
                      styles.batchChip,
                      isActive ? styles.batchChipActive : styles.batchChipInactive,
                    ]}>
                    <Text
                      style={[
                        styles.batchChipText,
                        isActive ? styles.batchChipTextActive : styles.batchChipTextInactive,
                      ]}>
                      {batch}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* 5. Results Title */}
            <View style={styles.resultsHeader}>
              <Text style={styles.resultsTitle}>Discover {selectedRole.toLowerCase()}</Text>
              <View style={styles.resultsCountPill}>
                <Text style={styles.resultsCount}>
                  {loading ? 'Searching...' : `${members.length} ${members.length === 1 ? 'person' : 'people'}`}
                </Text>
              </View>
            </View>

            {loading && (
              <View style={styles.centerBox}>
                <ActivityIndicator size="small" color={Colors.primary.main} />
              </View>
            )}
          </>
        }
        ListEmptyComponent={
          loading ? undefined : directory.error ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>Could not load people</Text>
              <Text style={styles.emptySub}>{directory.error}</Text>
              <Pressable accessibilityRole="button" onPress={directory.refetch} hitSlop={8}>
                <Text style={styles.resultsTitle}>Try again</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.emptyBox}>
              <Ionicons name="people-outline" size={44} color={Colors.text.tertiary} style={{ marginBottom: 10 }} />
              <Text style={styles.emptyTitle}>No {selectedRole.toLowerCase()} found</Text>
              <Text style={styles.emptySub}>Try adjusting your search query or batch filter.</Text>
            </View>
          )
        }
      />
    </View>
  );
}

function createStyles(Colors: ColorTokens, isDark: boolean) {
  const glass = Colors.campusGlass;
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: 'transparent',
    },
    header: {
      height: 44,
      flexDirection: 'row',
      alignItems: 'center',
    },
    headerTitle: {
      fontFamily: Typography.bold,
      fontSize: 20,
      fontWeight: '700',
      color: Colors.text.primary,
    },
    listContent: {
      paddingHorizontal: 16,
      paddingBottom: 110,
    },

    // 1. Community Banner
    bannerCard: {
      backgroundColor: isDark ? '#1A1842' : Colors.primary.main,
      borderRadius: 22,
      padding: 16,
      marginTop: 8,
      marginBottom: 14,
      borderWidth: 1,
      borderColor: isDark ? 'rgba(129, 140, 248, 0.35)' : 'rgba(49, 52, 145, 0.25)',
      maxWidth: '75%',
    },
    bannerIconWrap: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: isDark ? 'rgba(99, 102, 241, 0.22)' : 'rgba(255, 255, 255, 0.18)',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 10,
    },
    bannerTitle: {
      fontFamily: Typography.bold,
      fontSize: 15,
      color: Colors.text.onBrand,
      marginBottom: 2,
    },
    bannerSub: {
      fontFamily: Typography.regular,
      fontSize: 12.5,
      color: isDark ? Colors.text.onBrandMuted : '#E2E8F0',
    },

    // 2. Search Bar
    searchBar: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: glass.inputFill,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: glass.cardBorder,
      paddingHorizontal: 14,
      height: 46,
      marginBottom: 12,
    },
    searchInput: {
      flex: 1,
      fontFamily: Typography.regular,
      fontSize: 14.5,
      color: glass.textPrimary,
    },

    // 3. Role & Batch Chips
    chipsRow: {
      gap: 8,
      paddingBottom: 4,
    },
    roleChip: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 18,
      borderWidth: 1,
    },
    roleChipActive: {
      backgroundColor: glass.chipActiveFill,
      borderColor: glass.chipActiveBorder,
    },
    roleChipInactive: {
      backgroundColor: glass.chipFill,
      borderColor: glass.borderSoft,
    },
    roleChipText: {
      fontFamily: Typography.semiBold,
      fontSize: 13,
    },
    roleChipTextActive: {
      fontFamily: Typography.bold,
      color: glass.chipActiveText,
    },
    roleChipTextInactive: {
      color: glass.textSecondary,
    },

    batchLabel: {
      fontFamily: Typography.semiBold,
      fontSize: 12.5,
      color: glass.textMuted,
      letterSpacing: 0.3,
      marginTop: 14,
      marginBottom: 8,
    },
    batchChip: {
      paddingHorizontal: 14,
      paddingVertical: 7,
      borderRadius: 16,
      borderWidth: 1,
    },
    batchChipActive: {
      backgroundColor: glass.chipActiveFill,
      borderColor: glass.chipActiveBorder,
    },
    batchChipInactive: {
      backgroundColor: glass.chipFill,
      borderColor: glass.borderSoft,
    },
    batchChipText: {
      fontFamily: Typography.medium,
      fontSize: 12.5,
    },
    batchChipTextActive: {
      fontFamily: Typography.bold,
      color: glass.chipActiveText,
    },
    batchChipTextInactive: {
      color: glass.textSecondary,
    },

    // 4. Results Header
    resultsHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 18,
      marginBottom: 12,
      gap: 10,
    },
    resultsTitle: {
      fontFamily: Typography.bold,
      fontSize: 20,
      color: glass.textPrimary,
      letterSpacing: -0.2,
    },
    resultsCountPill: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      backgroundColor: glass.pillFill,
      borderWidth: 1,
      borderColor: glass.pillBorder,
    },
    resultsCount: {
      fontFamily: Typography.semiBold,
      fontSize: 11.5,
      color: glass.pillText,
    },

    centerBox: {
      paddingVertical: 20,
      alignItems: 'center',
    },
    emptyBox: {
      alignItems: 'center',
      paddingVertical: 40,
    },
    emptyTitle: {
      fontFamily: Typography.bold,
      fontSize: 17,
      color: Colors.text.primary,
      marginBottom: 4,
    },
    emptySub: {
      fontFamily: Typography.regular,
      fontSize: 13,
      color: Colors.text.secondary,
    },
  });
}
