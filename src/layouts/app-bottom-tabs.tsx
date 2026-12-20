import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { FloatingTabBar } from '@/constants/theme';
import { useAppTheme } from '@/theme/app-theme';
import type { TabKey } from '@/types/navigation.types';

type TabItem = {
  key: TabKey;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  activeIcon: keyof typeof Ionicons.glyphMap;
  badge?: boolean;
};

type AppBottomTabsProps = {
  activeTab: TabKey;
  onTabChange: (tab: TabKey) => void;
  onCenterActionPress?: () => void;
};

const TABS: TabItem[] = [
  { key: 'home', label: 'Home', icon: 'home-outline', activeIcon: 'home' },
  { key: 'discover', label: 'Discover', icon: 'compass-outline', activeIcon: 'compass' },
  { key: 'connect', label: 'Connect', icon: 'people-outline', activeIcon: 'people' },
  { key: 'inbox', label: 'Inbox', icon: 'chatbubble-outline', activeIcon: 'chatbubble' },
  { key: 'profile', label: 'Profile', icon: 'person-outline', activeIcon: 'person' },
];

const TAB_ICON_SIZE = 22;
const TAB_BAR_BLUR_INTENSITY = 42;

export function AppBottomTabs({ activeTab, onTabChange }: AppBottomTabsProps) {
  const { scheme, colors } = useAppTheme();
  const isDark = scheme === 'dark';
  const tabBar = colors.tabBar;
  const styles = useMemo(() => createStyles(colors, isDark), [colors, isDark]);
  const insets = useSafeAreaInsets();
  const bottomOffset = Math.max(insets.bottom, FloatingTabBar.minBottomInset) + FloatingTabBar.bottomGap;

  const isTabActive = (tabKey: TabKey) => {
    if (activeTab === tabKey) return true;
    if (tabKey === 'inbox' && activeTab === 'community') return true;
    if (tabKey === 'discover' && activeTab === 'services') return true;
    return false;
  };

  const renderTab = (tab: TabItem) => {
    const isActive = isTabActive(tab.key);

    return (
      <Pressable
        key={tab.key}
        onPress={() => onTabChange(tab.key)}
        style={({ pressed }) => [styles.tabButton, pressed && styles.tabPressed]}
        hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
        accessibilityRole="button"
        accessibilityLabel={tab.label}
        accessibilityState={{ selected: isActive }}>
        <View style={[styles.iconContainer, isActive && styles.iconContainerActive]}>
          <Ionicons
            name={isActive ? tab.activeIcon : tab.icon}
            size={TAB_ICON_SIZE}
            color={isActive ? tabBar.active : tabBar.inactive}
          />
          {tab.badge && !isActive ? <View style={styles.tabBadgeDot} /> : null}
        </View>

        <Text numberOfLines={1} style={[styles.tabLabel, isActive ? styles.activeLabel : styles.inactiveLabel]}>
          {tab.label}
        </Text>

        {isActive ? (
          <LinearGradient
            colors={['transparent', tabBar.underlineEdge, tabBar.underlineCore, tabBar.underlineEdge, 'transparent']}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.activeUnderline}
          />
        ) : (
          <View style={styles.activeUnderlinePlaceholder} />
        )}
      </Pressable>
    );
  };

  return (
    <View style={[styles.capsuleWrapper, { bottom: bottomOffset }]} pointerEvents="box-none">
      <View style={styles.ambientGlow} pointerEvents="none" />

      <View style={styles.capsuleShell}>
        <LinearGradient
          colors={tabBar.rimGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />

        <View style={styles.capsuleInner}>
          {isDark ? (
            <BlurView intensity={TAB_BAR_BLUR_INTENSITY} tint="dark" style={StyleSheet.absoluteFill} />
          ) : null}
          <LinearGradient colors={tabBar.fillGradient} style={StyleSheet.absoluteFill} pointerEvents="none" />
          {/* Top blue hairline */}
          <LinearGradient
            colors={['transparent', tabBar.topLine, 'transparent']}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.topBlueLine}
            pointerEvents="none"
          />
          {/* Bottom blue shade line */}
          <LinearGradient
            colors={['transparent', tabBar.bottomLineEdge, tabBar.bottomLineCore, tabBar.bottomLineEdge, 'transparent']}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.bottomBlueLine}
            pointerEvents="none"
          />

          <View style={styles.tabsRow}>{TABS.map(renderTab)}</View>
        </View>
      </View>
    </View>
  );
}

function createStyles(colors: ColorTokens, isDark: boolean) {
  const tabBar = colors.tabBar;
  return StyleSheet.create({
    capsuleWrapper: {
      position: 'absolute',
      left: 16,
      right: 16,
      alignItems: 'center',
      zIndex: 99,
    },
    ambientGlow: {
      position: 'absolute',
      bottom: -8,
      width: '90%',
      height: 48,
      borderRadius: 24,
      backgroundColor: tabBar.ambientGlow,
    },
    capsuleShell: {
      width: '100%',
      borderRadius: 36,
      padding: 1.5,
      overflow: 'hidden',
      shadowColor: tabBar.shadow,
      shadowOffset: { width: 0, height: isDark ? 10 : 6 },
      shadowOpacity: isDark ? 0.35 : 0.12,
      shadowRadius: isDark ? 20 : 14,
      elevation: isDark ? 18 : 8,
    },
    capsuleInner: {
      height: FloatingTabBar.height,
      borderRadius: 34.5,
      overflow: 'hidden',
      backgroundColor: tabBar.surface,
    },
    topBlueLine: {
      position: 'absolute',
      top: 0,
      left: 18,
      right: 18,
      height: 1.5,
      zIndex: 2,
    },
    bottomBlueLine: {
      position: 'absolute',
      bottom: 0,
      left: 12,
      right: 12,
      height: 2,
      zIndex: 2,
    },
    tabsRow: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-around',
      paddingHorizontal: 4,
      zIndex: 3,
    },
    tabButton: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingTop: 6,
      paddingBottom: 4,
      flex: 1,
    },
    tabPressed: {
      opacity: 0.75,
      transform: [{ scale: 0.94 }],
    },
    iconContainer: {
      position: 'relative',
      alignItems: 'center',
      justifyContent: 'center',
      height: 28,
      width: 40,
      marginBottom: 1,
      borderRadius: 14,
    },
    iconContainerActive: {
      backgroundColor: tabBar.activeIconFill,
    },
    tabBadgeDot: {
      position: 'absolute',
      top: 0,
      right: 4,
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: tabBar.active,
      borderWidth: 1,
      borderColor: tabBar.badgeRing,
    },
    tabLabel: {
      fontFamily: Typography.medium,
      fontSize: 10.5,
      letterSpacing: 0.2,
      textAlign: 'center',
    },
    activeLabel: {
      color: tabBar.active,
      fontFamily: Typography.bold,
      fontWeight: '700',
    },
    inactiveLabel: {
      color: tabBar.inactive,
    },
    activeUnderline: {
      marginTop: 3,
      height: 2,
      width: 22,
      borderRadius: 2,
    },
    activeUnderlinePlaceholder: {
      marginTop: 3,
      height: 2,
      width: 22,
    },
  });
}
