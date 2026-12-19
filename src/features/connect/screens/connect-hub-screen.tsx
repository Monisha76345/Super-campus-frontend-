import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { View } from 'react-native';

import { useAuthSession } from '@/features/auth';
import { AppBottomTabs } from '@/layouts';
import { openTab } from '@/lib/navigation/app-navigation';
import { useAppTheme } from '@/theme/app-theme';
import { LogoLoader } from '@/components/ui';
import { ConnectHomeScreen } from '@/features/connect/screens/connect-home-screen';
import { ConnectDirectoryScreen } from '@/features/connect/screens/connect-directory-screen';
import { ConnectFeedScreen } from '@/features/connect/screens/connect-feed-screen';
import { CreateEventScreen } from '@/features/connect/screens/create-event-screen';
import { CreateClubScreen } from '@/features/connect/screens/create-club-screen';
import { CreateOpportunityScreen } from '@/features/connect/screens/create-opportunity-screen';
import { MemberProfileScreen } from '@/features/connect/screens/member-profile-screen';
import { ConnectMember, ConnectTab } from '@/features/connect/types/connect.types';

type ConnectViewMode =
  | 'hub'
  | 'directory'
  | 'feed'
  | 'create_event'
  | 'create_club'
  | 'create_opportunity'
  | 'member_profile';

export function ConnectHubScreen() {
  const router = useRouter();
  const { colors: Colors } = useAppTheme();
  const { user } = useAuthSession();
  const token = user?.token || '';
  const tenantId = user?.tenantId || 'nmit';
  const campusName = user?.campusName?.replace(/\s*campus\s*/i, '').trim() || 'NMIT';

  const params = useLocalSearchParams<{ tab?: ConnectTab; mode?: ConnectViewMode }>();
  const [mode, setMode] = useState<ConnectViewMode>(params.mode || (params.tab ? 'feed' : 'hub'));
  const [previousMode, setPreviousMode] = useState<ConnectViewMode>('hub');
  const [selectedMember, setSelectedMember] = useState<ConnectMember | null>(null);
  const [selectedFeedTab, setSelectedFeedTab] = useState<ConnectTab>(params.tab || 'events');
  const [opportunityType, setOpportunityType] = useState<'INTERNSHIP' | 'JOB'>('INTERNSHIP');

  useEffect(() => {
    if (params.tab) {
      setSelectedFeedTab(params.tab);
      setMode('feed');
    } else if (params.mode) {
      setMode(params.mode);
    }
  }, [params.tab, params.mode]);

  const transitionTo = (nextMode: ConnectViewMode, tab?: ConnectTab) => {
    if (tab) setSelectedFeedTab(tab);
    setMode(nextMode);
  };

  const handleSelectCategory = (tab: ConnectTab) => {
    transitionTo('feed', tab);
  };

  const handleOpenCreateOpportunity = (type: 'INTERNSHIP' | 'JOB') => {
    setOpportunityType(type);
    transitionTo('create_opportunity');
  };

  const handleViewMemberProfile = (member: ConnectMember) => {
    setSelectedMember(member);
    setPreviousMode(mode);
    transitionTo('member_profile');
  };

  return (
    <View style={{ flex: 1, backgroundColor: Colors.background.canvas }}>
      {mode === 'hub' && (
        <ConnectHomeScreen
          campusName={campusName}
          token={token}
          tenantId={tenantId}
          onRefresh={() => transitionTo('hub')}
          onOpenNotifications={() => router.push('/notifications')}
          onSelectCategory={handleSelectCategory}
          onOpenClubsFeed={() => transitionTo('feed', 'clubs')}
          onOpenEventsFeed={() => transitionTo('feed', 'events')}
          onViewMemberProfile={handleViewMemberProfile}
        />
      )}

      {mode === 'directory' && (
        <ConnectDirectoryScreen
          token={token}
          tenantId={tenantId}
          onBack={() => transitionTo('hub')}
          onViewMemberProfile={handleViewMemberProfile}
        />
      )}

      {mode === 'feed' && (
        <ConnectFeedScreen
          campusName={campusName}
          initialTab={selectedFeedTab}
          token={token}
          tenantId={tenantId}
          onBack={() => transitionTo('hub')}
          onOpenCreateEvent={() => transitionTo('create_event')}
          onOpenCreateClub={() => transitionTo('create_club')}
          onOpenCreateOpportunity={handleOpenCreateOpportunity}
        />
      )}

      {mode === 'create_event' && (
        <CreateEventScreen
          campusName={campusName}
          token={token}
          tenantId={tenantId}
          onBack={() => transitionTo('feed', 'events')}
          onEventCreated={() => transitionTo('feed', 'events')}
        />
      )}

      {mode === 'create_club' && (
        <CreateClubScreen
          campusName={campusName}
          token={token}
          tenantId={tenantId}
          onBack={() => transitionTo('feed', 'clubs')}
          onClubCreated={() => transitionTo('feed', 'clubs')}
        />
      )}

      {mode === 'create_opportunity' && (
        <CreateOpportunityScreen
          campusName={campusName}
          type={opportunityType}
          token={token}
          tenantId={tenantId}
          onBack={() => transitionTo('feed', opportunityType === 'INTERNSHIP' ? 'internships' : 'jobs')}
          onOpportunityCreated={() => transitionTo('feed', opportunityType === 'INTERNSHIP' ? 'internships' : 'jobs')}
        />
      )}

      {mode === 'member_profile' && selectedMember && (
        <MemberProfileScreen
          member={selectedMember}
          token={token}
          tenantId={tenantId}
          onBack={() => transitionTo(previousMode)}
        />
      )}

      {/* Floating 5-tab Bottom Navigation Bar (hidden on dedicated modals/screens) */}
      {mode !== 'member_profile' &&
        mode !== 'create_event' &&
        mode !== 'create_club' &&
        mode !== 'create_opportunity' && (
        <AppBottomTabs
          activeTab="connect"
          onTabChange={(tab) => openTab(router, tab)}
        />
      )}
    </View>
  );
}
