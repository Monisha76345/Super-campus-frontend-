import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { BackHandler, View } from 'react-native';

import { useAuthSession } from '@/features/auth';
import { DEFAULT_CAMPUS_SHORT_NAME, FULL_SCREEN_MODES } from '@/features/connect/constants/connect.constants';
import { connectRouteParamsSchema } from '@/features/connect/schemas/connect.schema';
import { ConnectDirectoryScreen } from '@/features/connect/screens/connect-directory-screen';
import { ConnectFeedScreen } from '@/features/connect/screens/connect-feed-screen';
import { ConnectHomeScreen } from '@/features/connect/screens/connect-home-screen';
import { CreateClubScreen } from '@/features/connect/screens/create-club-screen';
import { CreateEventScreen } from '@/features/connect/screens/create-event-screen';
import { CreateOpportunityScreen } from '@/features/connect/screens/create-opportunity-screen';
import { MemberProfileScreen } from '@/features/connect/screens/member-profile-screen';
import type {
    ConnectMember,
    ConnectTab,
    ConnectViewMode,
    OpportunityType,
} from '@/features/connect/types/connect.types';
import { GlowBackground } from '@/components/ui';
import { AppBottomTabs, AppStickyHeader } from '@/layouts';
import { openTab } from '@/lib/navigation/app-navigation';
import { GlassColorScope, useAppTheme } from '@/theme/app-theme';

const opportunityTab = (type: OpportunityType): ConnectTab => (type === 'INTERNSHIP' ? 'internships' : 'jobs');

export function ConnectHubScreen() {
  const router = useRouter();
  const { colors: Colors } = useAppTheme();
  const { user } = useAuthSession();
  const campusName = user?.campusName?.replace(/\s*campus\s*/i, '').trim() || DEFAULT_CAMPUS_SHORT_NAME;

  const params = connectRouteParamsSchema.parse(useLocalSearchParams());
  const [mode, setMode] = useState<ConnectViewMode>(params.mode || (params.tab ? 'feed' : 'hub'));
  const [previousMode, setPreviousMode] = useState<ConnectViewMode>('hub');
  const [selectedMember, setSelectedMember] = useState<ConnectMember | null>(null);
  const [selectedFeedTab, setSelectedFeedTab] = useState<ConnectTab>(params.tab || 'events');
  const [opportunityType, setOpportunityType] = useState<OpportunityType>('INTERNSHIP');

  const [seenParams, setSeenParams] = useState({ tab: params.tab, mode: params.mode });
  if (seenParams.tab !== params.tab || seenParams.mode !== params.mode) {
    setSeenParams({ tab: params.tab, mode: params.mode });
    if (params.tab) {
      setSelectedFeedTab(params.tab);
      setMode('feed');
    } else if (params.mode) {
      setMode(params.mode);
    }
  }

  const transitionTo = (nextMode: ConnectViewMode, tab?: ConnectTab) => {
    if (tab) setSelectedFeedTab(tab);
    setMode(nextMode);
  };

  const handleSubViewBack = useCallback(() => {
    if (mode === 'feed' || mode === 'directory') {
      setMode('hub');
    } else if (mode === 'create_event') {
      setSelectedFeedTab('events');
      setMode('feed');
    } else if (mode === 'create_club') {
      setSelectedFeedTab('clubs');
      setMode('feed');
    } else if (mode === 'create_opportunity') {
      setSelectedFeedTab(opportunityTab(opportunityType));
      setMode('feed');
    } else if (mode === 'member_profile') {
      setMode(previousMode);
    }
  }, [mode, opportunityType, previousMode]);

  // Android hardware back returns to the Connect hub/previous sub-view instead of jumping straight to Home.
  useEffect(() => {
    if (mode === 'hub') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      handleSubViewBack();
      return true;
    });
    return () => sub.remove();
  }, [mode, handleSubViewBack]);

  const handleOpenCreateOpportunity = (type: OpportunityType) => {
    setOpportunityType(type);
    transitionTo('create_opportunity');
  };

  const handleViewMemberProfile = (member: ConnectMember) => {
    setSelectedMember(member);
    setPreviousMode(mode);
    transitionTo('member_profile');
  };

  const showTabs = !(FULL_SCREEN_MODES as readonly ConnectViewMode[]).includes(mode);

  return (
    <View style={{ flex: 1, backgroundColor: Colors.background.canvas }}>
      <GlowBackground />
      <GlassColorScope>
        <AppStickyHeader
          showBackButton={mode !== 'hub'}
          onBackPress={handleSubViewBack}
        />

        {mode === 'hub' && (
          <ConnectHomeScreen
            onSelectCategory={(tab) => transitionTo('feed', tab)}
            onOpenClubsFeed={() => transitionTo('feed', 'clubs')}
            onOpenEventsFeed={() => transitionTo('feed', 'events')}
            onViewMemberProfile={handleViewMemberProfile}
          />
        )}

        {mode === 'directory' && (
          <ConnectDirectoryScreen onBack={() => transitionTo('hub')} onViewMemberProfile={handleViewMemberProfile} />
        )}

        {mode === 'feed' && (
          <ConnectFeedScreen
            campusName={campusName}
            initialTab={selectedFeedTab}
            onBack={() => transitionTo('hub')}
            onOpenCreateEvent={() => transitionTo('create_event')}
            onOpenCreateClub={() => transitionTo('create_club')}
            onOpenCreateOpportunity={handleOpenCreateOpportunity}
          />
        )}

        {mode === 'create_event' && (
          <CreateEventScreen
            campusName={campusName}
            onBack={() => transitionTo('feed', 'events')}
            onEventCreated={() => transitionTo('feed', 'events')}
          />
        )}

        {mode === 'create_club' && (
          <CreateClubScreen
            campusName={campusName}
            onBack={() => transitionTo('feed', 'clubs')}
            onClubCreated={() => transitionTo('feed', 'clubs')}
          />
        )}

        {mode === 'create_opportunity' && (
          <CreateOpportunityScreen
            campusName={campusName}
            type={opportunityType}
            onBack={() => transitionTo('feed', opportunityTab(opportunityType))}
            onOpportunityCreated={() => transitionTo('feed', opportunityTab(opportunityType))}
          />
        )}

        {mode === 'member_profile' && selectedMember && (
          <MemberProfileScreen member={selectedMember} onBack={() => transitionTo(previousMode)} />
        )}

        {showTabs && <AppBottomTabs activeTab="connect" onTabChange={(tab) => openTab(router, tab)} />}
      </GlassColorScope>
    </View>
  );
}
