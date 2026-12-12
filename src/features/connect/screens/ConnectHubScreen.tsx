import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { View } from 'react-native';

import { useAuthSession } from '@/features/auth';
import { openTab } from '@/features/campus';
import { HomeBottomTabs, TabKey } from '@/features/home';
import { useAppTheme } from '@/theme';
import { LogoLoader } from '@/components/ui/LogoLoader';
import { ConnectHomeScreen } from './ConnectHomeScreen';
import { ConnectDirectoryScreen } from './ConnectDirectoryScreen';
import { ConnectFeedScreen } from './ConnectFeedScreen';
import { CreateEventScreen } from './CreateEventScreen';
import { CreateClubScreen } from './CreateClubScreen';
import { CreateOpportunityScreen } from './CreateOpportunityScreen';
import { MemberProfileScreen } from './MemberProfileScreen';
import {
  ConnectMember,
  ConnectTab,
  OpportunityType,
} from '../types/connect-types';
import { resolveCampusDisplayName, resolveTenantId } from '@/lib/config/tenant';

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
  const tenantId = resolveTenantId(user);
  const campusName = resolveCampusDisplayName(user);

  const params = useLocalSearchParams<{ tab?: ConnectTab; mode?: ConnectViewMode }>();
  const [mode, setMode] = useState<ConnectViewMode>(params.mode || (params.tab ? 'feed' : 'hub'));
  const [previousMode, setPreviousMode] = useState<ConnectViewMode>('hub');
  const [selectedMember, setSelectedMember] = useState<ConnectMember | null>(null);
  const [selectedFeedTab, setSelectedFeedTab] = useState<ConnectTab>(params.tab || ConnectTab.Events);
  const [opportunityType, setOpportunityType] = useState<OpportunityType>(OpportunityType.Internship);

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

  const handleOpenCreateOpportunity = (type: OpportunityType) => {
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
          onOpenClubsFeed={() => transitionTo('feed', ConnectTab.Clubs)}
          onOpenEventsFeed={() => transitionTo('feed', ConnectTab.Events)}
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
          onBack={() => transitionTo('feed', ConnectTab.Events)}
          onEventCreated={() => transitionTo('feed', ConnectTab.Events)}
        />
      )}

      {mode === 'create_club' && (
        <CreateClubScreen
          campusName={campusName}
          token={token}
          tenantId={tenantId}
          onBack={() => transitionTo('feed', ConnectTab.Clubs)}
          onClubCreated={() => transitionTo('feed', ConnectTab.Clubs)}
        />
      )}

      {mode === 'create_opportunity' && (
        <CreateOpportunityScreen
          campusName={campusName}
          type={opportunityType}
          token={token}
          tenantId={tenantId}
          onBack={() => transitionTo('feed', opportunityType === OpportunityType.Internship ? ConnectTab.Internships : ConnectTab.Jobs)}
          onOpportunityCreated={() => transitionTo('feed', opportunityType === OpportunityType.Internship ? ConnectTab.Internships : ConnectTab.Jobs)}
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
        <HomeBottomTabs
          activeTab={TabKey.Connect}
          onTabChange={(tab) => openTab(router, tab)}
        />
      )}
    </View>
  );
}
