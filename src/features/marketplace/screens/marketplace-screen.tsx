import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Platform,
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
import { LogoLoader, useAppAlert } from '@/components/ui';
import { useAuthSession } from '@/features/auth';
import { useColors } from '@/theme/app-theme';

import { CreateListingModal } from '@/features/marketplace/components/create-listing-modal';
import { MarketplaceDetailModal } from '@/features/marketplace/components/marketplace-detail-modal';
import { MarketplaceItemCard } from '@/features/marketplace/components/marketplace-item-card';
import { BUY_SELL_FILTER_CATEGORIES } from '@/features/marketplace/constants/marketplace.constants';
import { useMarketplaceActions } from '@/features/marketplace/hooks/use-marketplace-actions';
import {
  useBuySellListings,
  useCampusStoreListings,
  useMyListings,
  usePendingListings,
} from '@/features/marketplace/hooks/use-marketplace-listings';
import type {
  CreateMarketplaceItemPayload,
  MarketplaceCategory,
  MarketplaceItem,
} from '@/features/marketplace/types/marketplace.types';
import { partitionPhotoUris } from '@/features/marketplace/utils/marketplace-filters';
import { errorMessage } from '@/lib/api/error-message';

type MarketplaceSection = 'campus_store' | 'buy_sell' | 'my' | 'pending';

export function MarketplaceScreen() {
  const router = useRouter();
  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const { user } = useAuthSession();

  const { showAlert } = useAppAlert();
  const userRole = (user?.role || '').toLowerCase();
  const isAdmin = userRole === 'admin' || userRole === 'campus_admin' || userRole === 'superadmin';
  const currentUserId = user?.id;

  // Active section: 'campus_store' (Amazon/Blinkit) vs 'buy_sell' (OLX) vs 'my' vs 'pending'
  const [activeSection, setActiveSection] = useState<MarketplaceSection>('campus_store');

  // Independent state for Buy & Sell (Students)
  const [buySellSearch, setBuySellSearch] = useState<string>('');
  const [buySellCategory, setBuySellCategory] = useState<MarketplaceCategory>('All');

  const campusStoreResource = useCampusStoreListings(activeSection === 'campus_store');
  const buySellResource = useBuySellListings(buySellCategory, buySellSearch, activeSection === 'buy_sell');
  const myResource = useMyListings(activeSection === 'my');
  const pendingResource = usePendingListings(isAdmin);
  const actions = useMarketplaceActions();
  const pendingCount = pendingResource.data?.length ?? 0;

  const sectionResource =
    activeSection === 'campus_store'
      ? campusStoreResource
      : activeSection === 'buy_sell'
        ? buySellResource
        : activeSection === 'my'
          ? myResource
          : pendingResource;
  const loading = sectionResource.isLoading;
  const refreshing = sectionResource.isRefreshing;

  // Overlay loader for screen-level actions
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [actionLoadingText, setActionLoadingText] = useState<string>('Processing...');

  // Modals state
  const [createModalVisible, setCreateModalVisible] = useState<boolean>(false);
  const [selectedItem, setSelectedItem] = useState<MarketplaceItem | null>(null);

  const reloadSection = async () => {
    await sectionResource.refetch();
    if (isAdmin && activeSection !== 'pending') void pendingResource.refetch();
  };

  const onRefresh = () => {
    void reloadSection();
  };

  const handleSectionSwitch = (sec: MarketplaceSection) => {
    if (sec === activeSection) return;
    setActiveSection(sec);
  };

  const patchItem = (itemId: string, patch: Partial<MarketplaceItem>) => {
    const apply = (list: MarketplaceItem[] | undefined) =>
      list?.map((it) => (it.id === itemId ? { ...it, ...patch } : it));
    campusStoreResource.setData(apply);
    buySellResource.setData(apply);
    myResource.setData(apply);
    pendingResource.setData(apply);
    setSelectedItem((curr) => (curr?.id === itemId ? { ...curr, ...patch } : curr));
  };

  const handleLikeToggle = async (item: MarketplaceItem) => {
    const newIsLiked = !item.isLiked;
    patchItem(item.id, {
      isLiked: newIsLiked,
      likeCount: newIsLiked ? item.likeCount + 1 : Math.max(0, item.likeCount - 1),
    });

    try {
      const res = await actions.toggleLike.mutate(item.id);
      patchItem(item.id, { isLiked: res.liked, likeCount: res.likeCount });
    } catch {
      // Keep the optimistic state; the next refresh reconciles it.
    }
  };

  const withActionLoader = async (text: string, work: () => Promise<unknown>) => {
    setActionLoadingText(text);
    setActionLoading(true);
    try {
      await work();
      await reloadSection();
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateListing = async (payload: CreateMarketplaceItemPayload) => {
    const listingType =
      payload.listingType || (activeSection === 'campus_store' && isAdmin ? 'CAMPUS_STORE' : 'BUY_SELL');

    const hasLocalPhotos = partitionPhotoUris(payload.images).local.length > 0;
    if (hasLocalPhotos) {
      setActionLoadingText('Uploading listing photos...');
      setActionLoading(true);
    }
    let created: MarketplaceItem;
    try {
      created = await actions.create.mutate({ ...payload, listingType });
    } finally {
      setActionLoading(false);
    }

    if (created.status === 'APPROVED') {
      showAlert('Published!', 'Your item is now live on the campus marketplace.', 'success');
      const targetSection: MarketplaceSection = listingType === 'CAMPUS_STORE' ? 'campus_store' : 'buy_sell';
      setActiveSection(targetSection);
      if (targetSection === 'campus_store') {
        void campusStoreResource.refetch();
      } else {
        void buySellResource.refetch();
      }
      if (isAdmin) void pendingResource.refetch();
    } else {
      showAlert(
        'Submitted for Review',
        'Your listing has been submitted to Campus Admin. It will appear on Buy & Sell once approved.',
        'info',
      );
      setActiveSection('my');
      void myResource.refetch();
    }
  };

  const handleApprove = (id: string) =>
    withActionLoader('Approving listing...', () => actions.updateStatus.mutate(id, 'APPROVED'));

  const handleReject = (id: string, reason?: string) =>
    withActionLoader('Rejecting listing...', () => actions.updateStatus.mutate(id, 'REJECTED', reason));

  const handleMarkSold = (id: string) =>
    withActionLoader('Updating status...', () => actions.updateStatus.mutate(id, 'SOLD'));

  const handleDelete = (id: string) => withActionLoader('Deleting listing...', () => actions.remove.mutate(id));

  const handleAdminDelete = (item: MarketplaceItem) => {
    showAlert(
      'Admin Delete Listing',
      `Are you sure you want to permanently delete "${item.title}" as Administrator?`,
      'warning',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () =>
            handleDelete(item.id).catch((err: unknown) =>
              showAlert('Action Failed', errorMessage(err, 'Could not delete listing.'), 'error'),
            ),
        },
      ],
    );
  };

  const currentList = sectionResource.data ?? [];

  const renderItemCard = ({ item }: { item: MarketplaceItem }) => (
    <View style={styles.gridColumn}>
      <MarketplaceItemCard
        item={item}
        onPress={() => setSelectedItem(item)}
        onLikeToggle={() => handleLikeToggle(item)}
        showStatusBadge={activeSection === 'my' || activeSection === 'pending'}
        isAdmin={isAdmin}
        onAdminDelete={isAdmin ? () => handleAdminDelete(item) : undefined}
      />
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Top Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Pressable
            onPress={() => router.back()}
            style={styles.backBtn}
            hitSlop={10}
            accessibilityLabel="Go back"
          >
            <Ionicons name="arrow-back" size={24} color={Colors.text.primary} />
          </Pressable>
          <Text style={styles.headerTitle}>Marketplace</Text>
        </View>

        <View style={styles.headerActions}>
          {activeSection !== 'campus_store' || isAdmin ? (
            <Pressable
              style={styles.listItemBtn}
              onPress={() => setCreateModalVisible(true)}
              accessibilityRole="button"
              accessibilityLabel={activeSection === 'campus_store' ? 'Add Product' : 'List Item'}
            >
              <Ionicons name="add" size={18} color={Colors.primary.accent} />
              <Text style={styles.listItemText}>
                {activeSection === 'campus_store' ? 'Add Product' : 'List Item'}
              </Text>
            </Pressable>
          ) : null}

          <Pressable
            style={styles.refreshBtn}
            onPress={onRefresh}
            hitSlop={8}
            accessibilityLabel="Refresh listings"
          >
            <Ionicons name="refresh-outline" size={20} color={Colors.text.primary} />
          </Pressable>
        </View>
      </View>

      {/* Main Two-Section Mode Switcher */}
      <View style={styles.primaryTabRow}>
        <Pressable
          style={[
            styles.primaryTabBtn,
            activeSection === 'campus_store' && styles.primaryTabBtnActiveStore,
          ]}
          onPress={() => handleSectionSwitch('campus_store')}
        >
          <Ionicons
            name="cart"
            size={16}
            color={activeSection === 'campus_store' ? '#FFFFFF' : Colors.text.secondary}
          />
          <Text
            style={[
              styles.primaryTabText,
              activeSection === 'campus_store' && styles.primaryTabTextActive,
            ]}
          >
            Campus Store
          </Text>
          <View style={styles.officialPill}>
            <Text style={styles.officialPillText}>Official</Text>
          </View>
        </Pressable>

        <Pressable
          style={[
            styles.primaryTabBtn,
            activeSection === 'buy_sell' && styles.primaryTabBtnActiveBuySell,
          ]}
          onPress={() => handleSectionSwitch('buy_sell')}
        >
          <Ionicons
            name="pricetags"
            size={16}
            color={activeSection === 'buy_sell' ? '#FFFFFF' : Colors.text.secondary}
          />
          <Text
            style={[
              styles.primaryTabText,
              activeSection === 'buy_sell' && styles.primaryTabTextActive,
            ]}
          >
            Buy & Sell
          </Text>
          <View style={styles.studentsPill}>
            <Text style={styles.studentsPillText}>Students</Text>
          </View>
        </Pressable>
      </View>

      {/* Sub Tabs: My Listings & Review Queue */}
      <View style={styles.subTabRow}>
        <Pressable
          style={[
            styles.subTabBtn,
            activeSection === 'my' && styles.subTabBtnActive,
          ]}
          onPress={() => handleSectionSwitch('my')}
        >
          <Ionicons
            name="person-circle-outline"
            size={14}
            color={activeSection === 'my' ? Colors.primary.accent : Colors.text.tertiary}
          />
          <Text
            style={[
              styles.subTabText,
              activeSection === 'my' && styles.subTabTextActive,
            ]}
          >
            My Listings
          </Text>
        </Pressable>

        {isAdmin && (
          <Pressable
            style={[
              styles.subTabBtn,
              activeSection === 'pending' && styles.subTabBtnActive,
            ]}
            onPress={() => handleSectionSwitch('pending')}
          >
            <Ionicons
              name="shield-checkmark-outline"
              size={14}
              color={activeSection === 'pending' ? Colors.primary.accent : Colors.text.tertiary}
            />
            <Text
              style={[
                styles.subTabText,
                activeSection === 'pending' && styles.subTabTextActive,
              ]}
            >
              Review Queue
            </Text>
            {pendingCount > 0 && (
              <View style={styles.pendingBadge}>
                <Text style={styles.pendingBadgeText}>{pendingCount}</Text>
              </View>
            )}
          </Pressable>
        )}
      </View>

      {/* SECTION 1: OFFICIAL CAMPUS STORE — Admin-published products + ChangePay catalog/checkout */}
      {activeSection === 'campus_store' ? (
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: 40 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={Colors.primary.accent}
              colors={[Colors.primary.accent]}
            />
          }
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.storeHeroBanner}>
            <View style={styles.storeHeroLeft}>
              <View style={styles.storeVerifiedTag}>
                <Ionicons name="shield-checkmark" size={13} color="#2563EB" />
                <Text style={styles.storeVerifiedText}>Official Campus Store</Text>
              </View>
              <Text style={styles.storeHeroTitle}>Campus Admin Catalog</Text>
              <Text style={styles.storeHeroSubtitle}>
                {isAdmin
                  ? 'Add and publish official campus products visible to all students.'
                  : 'Official merchandise, essentials & items published by Campus Admin.'}
              </Text>
            </View>
            {isAdmin ? (
              <Pressable
                style={styles.storeAddBtn}
                onPress={() => setCreateModalVisible(true)}
                accessibilityRole="button"
                accessibilityLabel="Add Product to Official Campus Store"
              >
                <Ionicons name="add" size={16} color="#FFFFFF" />
                <Text style={styles.storeAddBtnText}>Add Product</Text>
              </Pressable>
            ) : null}
          </View>

          {loading && !refreshing ? (
            <View style={styles.loaderCenter}>
              <LogoLoader size={44} text="Loading store products..." />
            </View>
          ) : currentList.length > 0 ? (
            <View style={styles.storeGridWrap}>
              {currentList.map((item) => (
                <View key={item.id} style={styles.gridColumn}>
                  <MarketplaceItemCard
                    item={item}
                    onPress={() => setSelectedItem(item)}
                    onLikeToggle={() => handleLikeToggle(item)}
                    showStatusBadge={false}
                    isAdmin={isAdmin}
                    onAdminDelete={isAdmin ? () => handleAdminDelete(item) : undefined}
                  />
                </View>
              ))}
            </View>
          ) : campusStoreResource.error ? (
            <View style={styles.storeEmptyInline}>
              <Text style={styles.emptyTitle}>{campusStoreResource.error}</Text>
              <Pressable style={styles.emptyAddBtn} onPress={() => void reloadSection()}>
                <Ionicons name="refresh" size={18} color="#FFFFFF" />
                <Text style={styles.emptyAddBtnText}>Try again</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.storeEmptyInline}>
              <View style={styles.emptyIconCircle}>
                <Ionicons name="storefront-outline" size={32} color={Colors.text.tertiary} />
              </View>
              <Text style={styles.emptyTitle}>No official store products yet</Text>
              <Text style={styles.emptySubtitle}>
                {isAdmin
                  ? 'Tap "Add Product" to publish your first item to the Official Campus Store.'
                  : 'Check back soon for official campus merchandise and essentials.'}
              </Text>
              {isAdmin ? (
                <Pressable
                  style={styles.emptyAddBtn}
                  onPress={() => setCreateModalVisible(true)}
                >
                  <Ionicons name="add" size={18} color="#FFFFFF" />
                  <Text style={styles.emptyAddBtnText}>Add Product</Text>
                </Pressable>
              ) : null}
            </View>
          )}
        </ScrollView>
      ) : null}

      {/* SECTION 2: BUY & SELL (OLX style) */}
      {activeSection === 'buy_sell' && (
        <>
          {/* Buy & Sell Hero Banner */}
          <View style={styles.buySellHeroBanner}>
            <View style={styles.buySellHeroLeft}>
              <View style={styles.buySellTag}>
                <Ionicons name="people" size={13} color="#10B981" />
                <Text style={styles.buySellTagText}>Peer-to-Peer Market</Text>
              </View>
              <Text style={styles.buySellHeroTitle}>Student Buy & Sell</Text>
              <Text style={styles.buySellHeroSubtitle}>
                Safe campus handoffs • Secondhand books, tech, bicycles & dorm items
              </Text>
            </View>
          </View>

          {/* Independent Search Bar for Buy & Sell */}
          <View style={styles.searchBarContainer}>
            <Ionicons name="search" size={18} color={Colors.text.tertiary} style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search cycles, calculators, dorm furniture..."
              placeholderTextColor={Colors.text.tertiary}
              value={buySellSearch}
              onChangeText={setBuySellSearch}
              returnKeyType="search"
            />
            {buySellSearch.length > 0 && (
              <Pressable
                style={styles.searchClearBtn}
                onPress={() => setBuySellSearch('')}
                hitSlop={8}
                accessibilityLabel="Clear search"
              >
                <Ionicons name="close-circle" size={18} color={Colors.text.tertiary} />
              </Pressable>
            )}
          </View>

          {/* Student Category Pills */}
          <View style={styles.categoryScrollWrapper}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryScroll}
            >
              {BUY_SELL_FILTER_CATEGORIES.map((cat) => {
                const isSelected = buySellCategory === cat;
                return (
                  <Pressable
                    key={cat}
                    style={[styles.catChip, isSelected && styles.catChipActiveBuySell]}
                    onPress={() => setBuySellCategory(cat)}
                  >
                    <Text
                      style={[
                        styles.catChipText,
                        isSelected && styles.catChipTextActive,
                      ]}
                    >
                      {cat}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </>
      )}

      {/* SECTION 3: MY LISTINGS */}
      {activeSection === 'my' && (
        <View style={styles.infoBanner}>
          <Ionicons name="information-circle" size={18} color={Colors.primary.accent} />
          <Text style={styles.infoBannerText}>
            Track the approval status and active listings created by your account.
          </Text>
        </View>
      )}

      {/* SECTION 4: REVIEW QUEUE (Admin) */}
      {activeSection === 'pending' && (
        <View style={styles.infoBanner}>
          <Ionicons name="shield-checkmark" size={18} color="#F59E0B" />
          <Text style={styles.infoBannerText}>
            Administrator Review Queue: Approve safe campus listings or reject inappropriate submissions.
          </Text>
        </View>
      )}

      {/* Buy & Sell / My / Pending grids — Campus Store uses ChangePay shop above */}
      {activeSection !== 'campus_store' ? (
        loading && !refreshing ? (
          <View style={styles.loaderCenter}>
            <LogoLoader size={44} text="Loading items..." />
          </View>
        ) : (
          <FlatList
            data={currentList}
            keyExtractor={(it) => it.id}
            numColumns={2}
            contentContainerStyle={[
              styles.listContent,
              currentList.length === 0 && styles.listEmptyContent,
            ]}
            columnWrapperStyle={styles.gridRow}
            renderItem={renderItemCard}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={Colors.primary.accent}
                colors={[Colors.primary.accent]}
              />
            }
            ListEmptyComponent={
              sectionResource.error ? (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyTitle}>{sectionResource.error}</Text>
                  <Pressable style={styles.emptyAddBtn} onPress={() => void reloadSection()}>
                    <Ionicons name="refresh" size={18} color="#FFFFFF" />
                    <Text style={styles.emptyAddBtnText}>Try again</Text>
                  </Pressable>
                </View>
              ) : (
              <View style={styles.emptyState}>
                <View style={styles.emptyIconCircle}>
                  <Ionicons
                    name={
                      activeSection === 'buy_sell' ? 'pricetags-outline' : 'cube-outline'
                    }
                    size={36}
                    color={Colors.text.tertiary}
                  />
                </View>
                <Text style={styles.emptyTitle}>
                  {activeSection === 'buy_sell'
                    ? 'No student listings found'
                    : 'No items in this section'}
                </Text>
                <Text style={styles.emptySubtitle}>
                  Be the first student to post an item for sale!
                </Text>
                <Pressable
                  style={styles.emptyAddBtn}
                  onPress={() => setCreateModalVisible(true)}
                >
                  <Ionicons name="add" size={18} color="#FFFFFF" />
                  <Text style={styles.emptyAddBtnText}>List an Item for Sale</Text>
                </Pressable>
              </View>
              )
            }
          />
        )
      ) : null}

      {/* Create Listing Modal */}
      <Modal
        visible={createModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setCreateModalVisible(false)}
      >
        <CreateListingModal
          visible={createModalVisible}
          onClose={() => setCreateModalVisible(false)}
          onSubmit={handleCreateListing}
          isAdmin={isAdmin}
        />
      </Modal>

      {/* Marketplace Detail Modal */}
      {selectedItem ? (
        <MarketplaceDetailModal
          visible={Boolean(selectedItem)}
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
          onLikeToggle={() => selectedItem && handleLikeToggle(selectedItem)}
          onApprove={handleApprove}
          onReject={handleReject}
          onMarkSold={handleMarkSold}
          onDelete={handleDelete}
          currentUserId={currentUserId}
          isAdmin={isAdmin}
        />
      ) : null}

      {/* Screen-level Action Overlay Loader */}
      {actionLoading && <LogoLoader overlay text={actionLoadingText} />}
    </View>
  );
}

function createStyles(Colors: ColorTokens) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: 'transparent',
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingTop: Platform.OS === 'ios' ? 54 : 36,
      paddingBottom: 12,
      borderBottomWidth: 1,
      borderBottomColor: Colors.border.subtle,
      backgroundColor: 'transparent',
    },
    headerLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    backBtn: {
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: Colors.background.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerTitle: {
      fontFamily: Typography.bold,
      fontSize: 22,
      fontWeight: '800',
      color: Colors.text.primary,
      letterSpacing: -0.3,
    },
    headerActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    listItemBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: Colors.primary.accent + '15',
      borderWidth: 1,
      borderColor: Colors.primary.accent + '40',
      borderRadius: 20,
      paddingHorizontal: 14,
      paddingVertical: 7,
    },
    listItemText: {
      fontFamily: Typography.bold,
      fontSize: 13,
      fontWeight: '700',
      color: Colors.primary.accent,
    },
    refreshBtn: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: Colors.background.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    // Primary Tab Switcher
    primaryTabRow: {
      flexDirection: 'row',
      paddingHorizontal: 16,
      paddingTop: 12,
      gap: 10,
    },
    primaryTabBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingVertical: 10,
      borderRadius: 12,
      backgroundColor: Colors.background.surface,
      borderWidth: 1,
      borderColor: Colors.border.card,
    },
    primaryTabBtnActiveStore: {
      backgroundColor: '#2563EB',
      borderColor: '#2563EB',
    },
    primaryTabBtnActiveBuySell: {
      backgroundColor: '#059669',
      borderColor: '#059669',
    },
    primaryTabText: {
      fontFamily: Typography.bold,
      fontSize: 13.5,
      fontWeight: '700',
      color: Colors.text.secondary,
    },
    primaryTabTextActive: {
      color: '#FFFFFF',
    },
    officialPill: {
      backgroundColor: 'rgba(255, 255, 255, 0.25)',
      paddingHorizontal: 5,
      paddingVertical: 2,
      borderRadius: 6,
    },
    officialPillText: {
      fontFamily: Typography.bold,
      fontSize: 9.5,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    studentsPill: {
      backgroundColor: 'rgba(255, 255, 255, 0.25)',
      paddingHorizontal: 5,
      paddingVertical: 2,
      borderRadius: 6,
    },
    studentsPillText: {
      fontFamily: Typography.bold,
      fontSize: 9.5,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    // Sub tabs
    subTabRow: {
      flexDirection: 'row',
      paddingHorizontal: 16,
      paddingTop: 8,
      gap: 8,
    },
    subTabBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 8,
      backgroundColor: Colors.background.surface,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
    },
    subTabBtnActive: {
      borderColor: Colors.primary.accent,
      backgroundColor: Colors.primary.accent + '15',
    },
    subTabText: {
      fontFamily: Typography.medium,
      fontSize: 12,
      color: Colors.text.tertiary,
    },
    subTabTextActive: {
      color: Colors.primary.accent,
      fontWeight: '700',
    },
    pendingBadge: {
      marginLeft: 4,
      backgroundColor: '#F59E0B',
      borderRadius: 8,
      paddingHorizontal: 5,
      paddingVertical: 1,
    },
    pendingBadgeText: {
      fontFamily: Typography.bold,
      fontSize: 10,
      color: '#FFFFFF',
      fontWeight: '700',
    },
    // Store Hero Banner
    storeHeroBanner: {
      marginHorizontal: 16,
      marginTop: 10,
      marginBottom: 6,
      backgroundColor: '#2563EB15',
      borderWidth: 1,
      borderColor: '#2563EB35',
      borderRadius: 14,
      padding: 12,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    storeHeroLeft: {
      flex: 1,
    },
    storeVerifiedTag: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      marginBottom: 2,
    },
    storeVerifiedText: {
      fontFamily: Typography.bold,
      fontSize: 11,
      fontWeight: '700',
      color: '#2563EB',
    },
    storeHeroTitle: {
      fontFamily: Typography.bold,
      fontSize: 15,
      fontWeight: '800',
      color: Colors.text.primary,
    },
    storeHeroSubtitle: {
      fontFamily: Typography.regular,
      fontSize: 11.5,
      color: Colors.text.secondary,
      marginTop: 1,
    },
    storeHeroBadge: {
      backgroundColor: '#F59E0B20',
      borderWidth: 1,
      borderColor: '#F59E0B60',
      borderRadius: 10,
      paddingHorizontal: 8,
      paddingVertical: 6,
      alignItems: 'center',
      gap: 2,
    },
    storeHeroBadgeText: {
      fontFamily: Typography.bold,
      fontSize: 10,
      color: '#D97706',
      fontWeight: '800',
    },
    storeAddBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: '#2563EB',
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 10,
      marginLeft: 10,
    },
    storeAddBtnText: {
      fontFamily: Typography.bold,
      fontSize: 12,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    storeGridWrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      paddingHorizontal: 12,
      paddingTop: 6,
    },
    storeEmptyInline: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 24,
      paddingVertical: 20,
    },
    // Buy & Sell Hero Banner
    buySellHeroBanner: {
      marginHorizontal: 16,
      marginTop: 10,
      marginBottom: 6,
      backgroundColor: '#10B98115',
      borderWidth: 1,
      borderColor: '#10B98135',
      borderRadius: 14,
      padding: 12,
    },
    buySellHeroLeft: {
      flex: 1,
    },
    buySellTag: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      marginBottom: 2,
    },
    buySellTagText: {
      fontFamily: Typography.bold,
      fontSize: 11,
      fontWeight: '700',
      color: '#059669',
    },
    buySellHeroTitle: {
      fontFamily: Typography.bold,
      fontSize: 15,
      fontWeight: '800',
      color: Colors.text.primary,
    },
    buySellHeroSubtitle: {
      fontFamily: Typography.regular,
      fontSize: 11.5,
      color: Colors.text.secondary,
      marginTop: 1,
    },
    // Search bar
    searchBarContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: Colors.background.surface,
      marginHorizontal: 16,
      marginTop: 8,
      marginBottom: 6,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: Colors.border.card,
      paddingHorizontal: 12,
      height: 44,
    },
    searchIcon: {
      marginRight: 8,
    },
    searchInput: {
      flex: 1,
      fontFamily: Typography.medium,
      fontSize: 13.5,
      color: Colors.text.primary,
      paddingVertical: 0,
    },
    searchClearBtn: {
      padding: 4,
    },
    // Category chips
    categoryScrollWrapper: {
      paddingVertical: 4,
    },
    categoryScroll: {
      paddingHorizontal: 16,
      gap: 8,
    },
    catChip: {
      paddingHorizontal: 14,
      paddingVertical: 7,
      borderRadius: 20,
      backgroundColor: Colors.background.surface,
      borderWidth: 1,
      borderColor: Colors.border.card,
    },
    catChipActiveStore: {
      backgroundColor: '#2563EB',
      borderColor: '#2563EB',
    },
    catChipActiveBuySell: {
      backgroundColor: '#059669',
      borderColor: '#059669',
    },
    catChipText: {
      fontFamily: Typography.medium,
      fontSize: 12,
      color: Colors.text.secondary,
    },
    catChipTextActive: {
      fontFamily: Typography.bold,
      color: '#FFFFFF',
      fontWeight: '700',
    },
    // Info banner
    infoBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginHorizontal: 16,
      marginTop: 8,
      marginBottom: 6,
      backgroundColor: Colors.background.surface,
      borderWidth: 1,
      borderColor: Colors.border.card,
      borderRadius: 10,
      padding: 10,
    },
    infoBannerText: {
      flex: 1,
      fontFamily: Typography.regular,
      fontSize: 12,
      color: Colors.text.secondary,
    },
    // Grid list
    listContent: {
      paddingHorizontal: 12,
      paddingTop: 8,
      paddingBottom: 40,
    },
    listEmptyContent: {
      flexGrow: 1,
      justifyContent: 'center',
    },
    gridRow: {
      justifyContent: 'space-between',
    },
    gridColumn: {
      width: '49%',
      marginBottom: 10,
    },
    loaderCenter: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 40,
    },
    emptyState: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 24,
      paddingVertical: 40,
    },
    emptyIconCircle: {
      width: 72,
      height: 72,
      borderRadius: 36,
      backgroundColor: Colors.background.surface,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 14,
      borderWidth: 1,
      borderColor: Colors.border.card,
    },
    emptyTitle: {
      fontFamily: Typography.bold,
      fontSize: 16,
      fontWeight: '700',
      color: Colors.text.primary,
      marginBottom: 6,
      textAlign: 'center',
    },
    emptySubtitle: {
      fontFamily: Typography.regular,
      fontSize: 13,
      color: Colors.text.secondary,
      textAlign: 'center',
      marginBottom: 18,
      lineHeight: 18,
    },
    emptyAddBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: Colors.primary.accent,
      paddingHorizontal: 18,
      paddingVertical: 10,
      borderRadius: 22,
    },
    emptyAddBtnText: {
      fontFamily: Typography.bold,
      fontSize: 13,
      fontWeight: '700',
      color: '#FFFFFF',
    },
  });
}
