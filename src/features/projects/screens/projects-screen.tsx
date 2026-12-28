import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { LogoLoader, useAppAlert } from '@/components/ui';
import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { useAuthSession } from '@/features/auth';
import { CreateProjectWizard } from '@/features/projects/components/create-project-wizard';
import { ProjectCard } from '@/features/projects/components/project-card';
import { ProjectDetailModal } from '@/features/projects/components/project-detail-modal';
import {
  type CategoryFilter,
  ProjectFiltersSheet,
  type SupportOfferedFilter,
  type SupportRequiredFilter,
} from '@/features/projects/components/project-filters-sheet';
import {
  PROJECT_DOMAIN_OPTIONS,
  PROJECT_FILTER_TABS,
  SUPPORT_OFFERED_FILTERS,
  SUPPORT_REQUIRED_FILTERS,
} from '@/features/projects/constants/project.constants';
import { useProjectActions } from '@/features/projects/hooks/use-project-actions';
import { useProjects } from '@/features/projects/hooks/use-projects';
import { projectStatusSchema } from '@/features/projects/schemas/project.schema';
import type { CreateProjectPayload, Project, ProjectStatus } from '@/features/projects/types/project.types';
import { useColors } from '@/theme/app-theme';

type FilterTab = (typeof PROJECT_FILTER_TABS)[number];
type DomainFilter = (typeof PROJECT_DOMAIN_OPTIONS)[number];

const ADMIN_ROLE = 'admin';

export function ProjectsScreen() {
  const router = useRouter();
  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const { showAlert } = useAppAlert();
  const { user } = useAuthSession();

  const [activeTab, setActiveTab] = useState<FilterTab>('All');
  const [myProjectsOnly, setMyProjectsOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDomain, setSelectedDomain] = useState<DomainFilter>('All');
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('All');
  const [selectedSupportOffered, setSelectedSupportOffered] = useState<SupportOfferedFilter>('All');
  const [selectedSupportRequired, setSelectedSupportRequired] = useState<SupportRequiredFilter>('All');
  const [showFiltersModal, setShowFiltersModal] = useState(false);

  const [showWizard, setShowWizard] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  const status = projectStatusSchema.safeParse(activeTab.toUpperCase());
  const projectsResource = useProjects({
    status: status.success ? status.data : undefined,
    mine: myProjectsOnly,
    search: searchQuery.trim() || undefined,
    domain: selectedDomain === 'All' ? undefined : selectedDomain,
    category: selectedCategory === 'All' ? undefined : selectedCategory,
    supportOffered: SUPPORT_OFFERED_FILTERS[selectedSupportOffered],
    supportRequired: SUPPORT_REQUIRED_FILTERS[selectedSupportRequired],
  });
  const projects = projectsResource.data ?? [];
  const { setData: setProjects } = projectsResource;
  const selectedProject = projects.find((project) => project.id === selectedProjectId) ?? null;
  const actions = useProjectActions();

  const activeFiltersCount = [
    selectedDomain !== 'All',
    selectedCategory !== 'All',
    selectedSupportOffered !== 'All',
    selectedSupportRequired !== 'All',
  ].filter(Boolean).length;

  const replaceProject = (updated: Project) =>
    setProjects((current) => current?.map((project) => (project.id === updated.id ? updated : project)) ?? current);

  const clearAllFilters = () => {
    setSelectedDomain('All');
    setSelectedCategory('All');
    setSelectedSupportOffered('All');
    setSelectedSupportRequired('All');
    setSearchQuery('');
  };

  const openWizard = (project: Project | null) => {
    setEditingProject(project);
    setShowWizard(true);
  };

  const closeWizard = () => {
    setShowWizard(false);
    setEditingProject(null);
  };

  const handleCreateProject = async (payload: CreateProjectPayload) => {
    const created = await actions.create.mutate(payload);
    setProjects((current) => [created, ...(current ?? [])]);
    closeWizard();
    setSelectedProjectId(created.id);
    showAlert('Success', 'Your project has been published to campus!', 'success');
  };

  const handleUpdateProject = async (payload: CreateProjectPayload) => {
    if (!editingProject) return;
    const { pdfDocument, location: _defaultLocation, ...details } = payload;
    // Resending an unchanged document would replace it with itself; only send a new pick or a removal.
    const pdfChanged = (pdfDocument?.uri ?? null) !== (editingProject.pdfDocument?.uri ?? null);
    const updated = await actions.update.mutate(editingProject.id, pdfChanged ? { ...details, pdfDocument } : details);
    replaceProject(updated);
    closeWizard();
    showAlert('Success', 'Project updated successfully!', 'success');
  };

  const handleStatusChange = async (projectId: string, newStatus: ProjectStatus) => {
    const updated = await actions.updateStatus.mutate(projectId, newStatus);
    replaceProject(updated);
    showAlert('Status Updated', `Project moved to ${newStatus}`, 'success');
  };

  const handleDeleteProject = async (projectId: string) => {
    await actions.remove.mutate(projectId);
    setProjects((current) => current?.filter((project) => project.id !== projectId) ?? current);
    setSelectedProjectId(null);
    showAlert('Deleted', 'Project removed successfully', 'info');
  };

  const listHeader = (
    <>
      <View style={styles.heroCard}>
        <View style={styles.heroContent}>
          <Text style={styles.heroTitle}>Ideas become impact here</Text>
          <Text style={styles.heroSubtitle}>Build a team, find a mentor, and get campus funding & grants.</Text>

          <Pressable accessibilityRole="button" onPress={() => openWizard(null)} style={styles.createProjectBtn}>
            <Ionicons name="add" size={20} color={Colors.text.onBrand} />
            <Text style={styles.createProjectBtnText}>Create Project</Text>
          </Pressable>
        </View>

        <View style={styles.rocketIconWatermark}>
          <Ionicons name="rocket" size={90} color={Colors.border.subtle} />
        </View>
      </View>

      <View style={styles.searchRow}>
        <View style={styles.searchInputWrapper}>
          <Ionicons name="search" size={18} color={Colors.text.tertiary} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search projects by domain, title, tech stack..."
            placeholderTextColor={Colors.text.tertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => setSearchQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={Colors.text.tertiary} />
            </Pressable>
          )}
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open filters"
          style={[styles.filterTriggerBtn, activeFiltersCount > 0 && styles.filterTriggerBtnActive]}
          onPress={() => setShowFiltersModal(true)}
        >
          <Ionicons
            name="options-outline"
            size={18}
            color={activeFiltersCount > 0 ? Colors.text.onBrand : Colors.text.primary}
          />
          {activeFiltersCount > 0 && (
            <View style={styles.filterBadge}>
              <Text style={styles.filterBadgeText}>{activeFiltersCount}</Text>
            </View>
          )}
        </Pressable>
      </View>

      <View style={styles.filterTabsRow}>
        {PROJECT_FILTER_TABS.map((tab) => {
          const active = activeTab === tab;
          return (
            <Pressable
              key={tab}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => setActiveTab(tab)}
              style={[styles.tabPill, active && styles.tabPillActive]}
            >
              <Text style={[styles.tabText, active && styles.tabTextActive]}>{tab}</Text>
            </Pressable>
          );
        })}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.domainChipsContainer}>
        {PROJECT_DOMAIN_OPTIONS.map((domain) => {
          const active = selectedDomain === domain;
          return (
            <Pressable
              key={domain}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              style={[styles.domainChip, active && styles.domainChipActive]}
              onPress={() => setSelectedDomain(domain)}
            >
              <Text style={[styles.domainChipText, active && styles.domainChipTextActive]}>{domain}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {activeFiltersCount > 0 && (
        <View style={styles.activeFiltersPillRow}>
          <Text style={styles.activeFiltersPillText}>
            Filters: {selectedCategory !== 'All' ? `${selectedCategory} • ` : ''}
            {selectedSupportOffered !== 'All' ? `${selectedSupportOffered} • ` : ''}
            {selectedSupportRequired !== 'All' ? `${selectedSupportRequired}` : ''}
          </Text>
          <Pressable accessibilityRole="button" onPress={clearAllFilters} hitSlop={6}>
            <Text style={styles.clearFiltersText}>Reset</Text>
          </Pressable>
        </View>
      )}
    </>
  );

  const listEmpty = projectsResource.isLoading ? (
    <LogoLoader size={48} text="Loading campus projects..." style={styles.loader} />
  ) : projectsResource.error ? (
    <View style={styles.emptyState}>
      <Ionicons name="cloud-offline-outline" size={48} color={Colors.text.tertiary} />
      <Text style={styles.emptyTitle}>Could not load projects</Text>
      <Text style={styles.emptySubtitle}>{projectsResource.error}</Text>
      <Pressable accessibilityRole="button" onPress={projectsResource.refetch} style={styles.resetFiltersBtn}>
        <Text style={styles.resetFiltersBtnText}>Try again</Text>
      </Pressable>
    </View>
  ) : (
    <View style={styles.emptyState}>
      <Ionicons name="folder-open-outline" size={48} color={Colors.text.tertiary} />
      <Text style={styles.emptyTitle}>No projects found</Text>
      <Text style={styles.emptySubtitle}>
        {myProjectsOnly
          ? "You haven't created any projects yet."
          : 'No projects match your active search and filter criteria.'}
      </Text>
      {activeFiltersCount > 0 ? (
        <Pressable accessibilityRole="button" onPress={clearAllFilters} style={styles.resetFiltersBtn}>
          <Text style={styles.resetFiltersBtnText}>Clear All Filters</Text>
        </Pressable>
      ) : (
        <Pressable
          accessibilityRole="button"
          onPress={() => openWizard(null)}
          style={[styles.createProjectBtn, styles.emptyCreateBtn]}
        >
          <Ionicons name="add" size={18} color={Colors.text.onBrand} />
          <Text style={styles.createProjectBtnText}>Create first project</Text>
        </Pressable>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <View style={styles.topBarLeft}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={() => router.back()}
            style={styles.backBtn}
            hitSlop={10}
          >
            <Ionicons name="arrow-back" size={22} color={Colors.text.primary} />
          </Pressable>
          <Text style={styles.topBarTitle}>Campus Projects</Text>
        </View>

        <View style={styles.topBarRight}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: myProjectsOnly }}
            onPress={() => setMyProjectsOnly((prev) => !prev)}
            style={[styles.myProjectsBtn, myProjectsOnly && styles.myProjectsBtnActive]}
          >
            <Text style={[styles.myProjectsText, myProjectsOnly && styles.myProjectsTextActive]}>My Projects</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Refresh projects"
            onPress={projectsResource.refetch}
            style={styles.refreshBtn}
            hitSlop={8}
          >
            <Ionicons name="refresh" size={20} color={Colors.text.secondary} />
          </Pressable>
        </View>
      </View>

      <FlatList
        data={projects}
        keyExtractor={(project) => project.id}
        renderItem={({ item }) => (
          <ProjectCard
            project={item}
            currentUserId={user?.id}
            onPress={() => setSelectedProjectId(item.id)}
            onEdit={() => openWizard(item)}
            onModerationHidden={(projectId, blockedCreatorId) => {
              setProjects((current) =>
                (current ?? []).filter((candidate) =>
                  blockedCreatorId ? candidate.creatorId !== blockedCreatorId : candidate.id !== projectId,
                ),
              );
            }}
          />
        )}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={listEmpty}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={projectsResource.isRefreshing}
            onRefresh={projectsResource.refetch}
            tintColor={Colors.primary.accent}
          />
        }
      />

      {showFiltersModal && (
        <ProjectFiltersSheet
          visible
          category={selectedCategory}
          supportOffered={selectedSupportOffered}
          supportRequired={selectedSupportRequired}
          onCategoryChange={setSelectedCategory}
          onSupportOfferedChange={setSelectedSupportOffered}
          onSupportRequiredChange={setSelectedSupportRequired}
          onReset={clearAllFilters}
          onClose={() => setShowFiltersModal(false)}
        />
      )}

      {showWizard && (
        <Modal visible animationType="slide" presentationStyle="pageSheet" onRequestClose={closeWizard}>
          <CreateProjectWizard
            initialProject={editingProject}
            onClose={closeWizard}
            onSubmit={editingProject ? handleUpdateProject : handleCreateProject}
          />
        </Modal>
      )}

      {selectedProject && (
        <ProjectDetailModal
          project={selectedProject}
          currentUserId={user?.id}
          isAdmin={user?.role === ADMIN_ROLE}
          onClose={() => setSelectedProjectId(null)}
          onEdit={openWizard}
          onStatusChange={handleStatusChange}
          onDelete={handleDeleteProject}
          onProjectUpdated={replaceProject}
        />
      )}
    </View>
  );
}

function createStyles(Colors: ColorTokens) {
  return StyleSheet.create({
    searchIcon: {
      marginRight: 8,
    },
    loader: {
      marginTop: 40,
    },
    emptyCreateBtn: {
      marginTop: 14,
    },
    container: {
      flex: 1,
      backgroundColor: 'transparent',
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingTop: 48,
      paddingBottom: 12,
      borderBottomWidth: 1,
      borderBottomColor: Colors.border.subtle,
      backgroundColor: 'transparent',
    },
    topBarLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    backBtn: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: Colors.background.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    topBarTitle: {
      fontFamily: Typography.bold,
      fontSize: 20,
      fontWeight: '800',
      color: Colors.text.primary,
    },
    topBarRight: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    myProjectsBtn: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: Colors.border.card,
      backgroundColor: Colors.background.surface,
    },
    myProjectsBtnActive: {
      backgroundColor: Colors.primary.accent + '20',
      borderColor: Colors.primary.accent,
    },
    myProjectsText: {
      fontFamily: Typography.medium,
      fontSize: 12.5,
      color: Colors.text.secondary,
    },
    myProjectsTextActive: {
      fontFamily: Typography.bold,
      color: Colors.primary.accent,
      fontWeight: '700',
    },
    refreshBtn: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: Colors.background.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    scrollContent: {
      padding: 16,
      paddingBottom: 40,
    },
    heroCard: {
      backgroundColor: Colors.background.surface,
      borderRadius: 18,
      padding: 20,
      position: 'relative',
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: Colors.border.card,
      marginBottom: 14,
    },
    heroContent: {
      zIndex: 2,
    },
    heroTitle: {
      fontFamily: Typography.bold,
      fontSize: 20,
      fontWeight: '800',
      color: Colors.text.primary,
      marginBottom: 4,
    },
    heroSubtitle: {
      fontFamily: Typography.regular,
      fontSize: 13,
      color: Colors.text.secondary,
      marginBottom: 16,
      maxWidth: '85%',
    },
    createProjectBtn: {
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: Colors.primary.accent,
      borderRadius: 22,
      paddingHorizontal: 18,
      paddingVertical: 10,
    },
    createProjectBtnText: {
      fontFamily: Typography.bold,
      fontSize: 14,
      fontWeight: '700',
      color: Colors.text.onBrand,
    },
    rocketIconWatermark: {
      position: 'absolute',
      right: 12,
      top: 18,
      zIndex: 1,
      opacity: 0.25,
    },
    // Search row
    searchRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginBottom: 10,
    },
    searchInputWrapper: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: Colors.background.surface,
      borderWidth: 1,
      borderColor: Colors.border.card,
      borderRadius: 12,
      paddingHorizontal: 12,
      height: 44,
    },
    searchInput: {
      flex: 1,
      fontFamily: Typography.medium,
      fontSize: 13.5,
      color: Colors.text.primary,
      paddingVertical: 0,
    },
    filterTriggerBtn: {
      width: 44,
      height: 44,
      borderRadius: 12,
      backgroundColor: Colors.background.surface,
      borderWidth: 1,
      borderColor: Colors.border.card,
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
    },
    filterTriggerBtnActive: {
      backgroundColor: Colors.primary.accent,
      borderColor: Colors.primary.accent,
    },
    filterBadge: {
      position: 'absolute',
      top: 6,
      right: 6,
      width: 14,
      height: 14,
      borderRadius: 7,
      backgroundColor: '#EF4444',
      alignItems: 'center',
      justifyContent: 'center',
    },
    filterBadgeText: {
      fontSize: 9,
      color: '#FFFFFF',
      fontWeight: '800',
    },
    filterTabsRow: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 10,
    },
    tabPill: {
      paddingHorizontal: 14,
      paddingVertical: 7,
      borderRadius: 18,
      backgroundColor: Colors.background.surface,
      borderWidth: 1,
      borderColor: Colors.border.card,
    },
    tabPillActive: {
      backgroundColor: Colors.primary.accent,
      borderColor: Colors.primary.accent,
    },
    tabText: {
      fontFamily: Typography.medium,
      fontSize: 12.5,
      color: Colors.text.secondary,
    },
    tabTextActive: {
      fontFamily: Typography.bold,
      color: Colors.text.onBrand,
      fontWeight: '700',
    },
    // Domain chips
    domainChipsContainer: {
      gap: 8,
      paddingBottom: 10,
    },
    domainChip: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 16,
      backgroundColor: Colors.background.surface,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
    },
    domainChipActive: {
      borderColor: '#3B82F6',
      backgroundColor: '#3B82F620',
    },
    domainChipText: {
      fontFamily: Typography.medium,
      fontSize: 11.5,
      color: Colors.text.secondary,
    },
    domainChipTextActive: {
      fontFamily: Typography.bold,
      color: '#3B82F6',
      fontWeight: '700',
    },
    activeFiltersPillRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: Colors.background.surface,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 7,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: Colors.border.card,
    },
    activeFiltersPillText: {
      fontFamily: Typography.medium,
      fontSize: 11.5,
      color: Colors.primary.accent,
      flex: 1,
    },
    clearFiltersText: {
      fontFamily: Typography.bold,
      fontSize: 12,
      color: '#EF4444',
      marginLeft: 8,
    },
    emptyState: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 48,
    },
    emptyTitle: {
      fontFamily: Typography.bold,
      fontSize: 16,
      fontWeight: '700',
      color: Colors.text.primary,
      marginTop: 12,
      marginBottom: 4,
    },
    emptySubtitle: {
      fontFamily: Typography.regular,
      fontSize: 13,
      color: Colors.text.secondary,
      textAlign: 'center',
      paddingHorizontal: 20,
    },
    resetFiltersBtn: {
      marginTop: 14,
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 18,
      backgroundColor: Colors.background.surface,
      borderWidth: 1,
      borderColor: Colors.border.card,
    },
    resetFiltersBtnText: {
      fontFamily: Typography.bold,
      fontSize: 12.5,
      color: Colors.primary.accent,
    },
    // Filter Modal Sheet
  });
}
