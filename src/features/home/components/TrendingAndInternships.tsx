import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/ui';
import { ColorTokens, Typography, useColors } from '@/theme';

import { useAuthSession } from '@/features/auth';
import { fetchCommunityFeedApi } from '@/features/community';
import type { CommunityPost } from '@/features/community';
import { fetchOpportunitiesApi, OpportunityType } from '@/features/connect';
import type { CampusOpportunity } from '@/features/connect';
import { resolveCampusDisplayName, resolveTenantId } from '@/lib/config/tenant';

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}

export function TrendingAndInternships() {
  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const router = useRouter();
  const { user } = useAuthSession();
  const campusName = resolveCampusDisplayName(user);
  const token = user?.token;
  const tenantId = resolveTenantId(user);

  const [post, setPost] = useState<CommunityPost | null>(null);
  const [internships, setInternships] = useState<CampusOpportunity[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!token) {
      setPost(null);
      setInternships([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [feed, opps] = await Promise.all([
        fetchCommunityFeedApi(token, tenantId, undefined, 1, 1).catch(() => [] as CommunityPost[]),
        fetchOpportunitiesApi(token, tenantId, OpportunityType.Internship).catch(() => [] as CampusOpportunity[]),
      ]);
      setPost(feed[0] ?? null);
      setInternships(opps.slice(0, 2));
    } finally {
      setLoading(false);
    }
  }, [token, tenantId]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <View style={styles.gridContainer}>
      <View style={styles.column}>
        <View style={styles.headerColumn}>
          <Text style={styles.sectionHeaderTitle}>Campus Buzz</Text>
          <Text style={styles.sectionHeaderSub}>{`${campusName} trending`}</Text>
        </View>

        {loading ? (
          <Card style={styles.postCard}>
            <ActivityIndicator color={Colors.primary.main} />
          </Card>
        ) : post ? (
          <Card style={styles.postCard}>
            <View style={styles.userRow}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarText}>{initialsFromName(post.authorName)}</Text>
              </View>
              <View style={styles.userInfo}>
                <Text style={styles.userName} numberOfLines={1}>
                  {post.authorName}
                </Text>
                <Text style={styles.userSub} numberOfLines={1}>
                  {post.authorRole}
                </Text>
              </View>
            </View>

            <Text style={styles.postContent} numberOfLines={3}>
              {post.content}
            </Text>

            <View style={styles.statsRow}>
              <View style={styles.statButton}>
                <Ionicons
                  name={post.isLikedByMe ? 'heart' : 'heart-outline'}
                  size={16}
                  color={post.isLikedByMe ? Colors.primary.main : Colors.text.secondary}
                />
                <Text style={styles.statText}>{post.likeCount}</Text>
              </View>
              <View style={styles.statButton}>
                <Ionicons name="chatbubble-outline" size={14} color={Colors.text.secondary} />
                <Text style={styles.statText}>{post.commentCount}</Text>
              </View>
            </View>
          </Card>
        ) : (
          <Card style={styles.postCard}>
            <Text style={styles.emptyText}>No campus posts yet</Text>
          </Card>
        )}

        <Pressable
          onPress={() => router.push('/buzz')}
          style={({ pressed }) => [styles.seeAllBtn, pressed && styles.pressed]}>
          <Text style={styles.seeAllText}>Explore community</Text>
          <Ionicons name="arrow-forward" size={13} color={Colors.primary.light} />
        </Pressable>
      </View>

      <View style={styles.column}>
        <View style={styles.headerColumn}>
          <Text style={styles.sectionHeaderTitle}>Career Radar</Text>
          <Text style={styles.sectionHeaderSub}>Internships & roles</Text>
        </View>

        {loading ? (
          <View style={styles.internshipCard}>
            <ActivityIndicator color={Colors.primary.main} />
          </View>
        ) : internships.length > 0 ? (
          internships.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => router.push({ pathname: '/connect', params: { tab: 'internships' } })}
              style={({ pressed }) => [styles.internshipCard, pressed && styles.cardPressed]}>
              <View style={styles.cardHeaderSmall}>
                <View style={styles.briefcaseIconBox}>
                  <Ionicons name="briefcase" size={16} color={Colors.primary.lavender} />
                </View>
                {item.stipendOrSalary ? (
                  <View style={styles.stipendPill}>
                    <Text style={styles.stipendText} numberOfLines={1}>
                      {item.stipendOrSalary}
                    </Text>
                  </View>
                ) : null}
              </View>
              <Text style={styles.internshipRole} numberOfLines={1}>
                {item.title}
              </Text>
              <Text style={styles.internshipCompany} numberOfLines={1}>
                {item.company}
              </Text>
              <Text style={styles.internshipMeta} numberOfLines={1}>
                {item.location || item.type || 'Campus opportunity'}
              </Text>
            </Pressable>
          ))
        ) : (
          <View style={styles.internshipCard}>
            <Text style={styles.emptyText}>No internships listed</Text>
          </View>
        )}

        <Pressable
          onPress={() => router.push({ pathname: '/connect', params: { tab: 'internships' } })}
          style={({ pressed }) => [styles.seeAllBtn, pressed && styles.pressed]}>
          <Text style={[styles.seeAllText, { color: Colors.primary.cyan }]}>Explore internships</Text>
          <Ionicons name="arrow-forward" size={13} color={Colors.primary.cyan} />
        </Pressable>
      </View>
    </View>
  );
}

function createStyles(Colors: ColorTokens) {
  return StyleSheet.create({
    gridContainer: {
      flexDirection: 'row',
      gap: 12,
      marginBottom: 24,
    },
    column: {
      flex: 1,
    },
    headerColumn: {
      marginBottom: 10,
      minHeight: 38,
      justifyContent: 'center',
    },
    sectionHeaderTitle: {
      fontFamily: Typography.black,
      fontSize: 16,
      fontWeight: '900',
      color: Colors.text.primary,
      letterSpacing: -0.3,
    },
    sectionHeaderSub: {
      fontFamily: Typography.regular,
      fontSize: 11,
      color: Colors.text.secondary,
      marginTop: 1,
    },
    postCard: {
      padding: 14,
      borderRadius: 20,
      backgroundColor: Colors.background.surface,
      borderWidth: 1.2,
      borderColor: Colors.border.subtle,
      marginBottom: 10,
      minHeight: 120,
      justifyContent: 'center',
    },
    userRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 8,
    },
    avatarCircle: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: Colors.primary.main,
      justifyContent: 'center',
      alignItems: 'center',
    },
    avatarText: {
      fontFamily: Typography.bold,
      fontSize: 11,
      fontWeight: '700',
      color: Colors.text.onBrand,
    },
    userInfo: {
      flex: 1,
    },
    userName: {
      fontFamily: Typography.bold,
      fontSize: 12,
      fontWeight: '700',
      color: Colors.text.primary,
    },
    userSub: {
      fontFamily: Typography.regular,
      fontSize: 10,
      color: Colors.text.secondary,
    },
    postContent: {
      fontFamily: Typography.regular,
      fontSize: 12,
      color: Colors.text.primary,
      marginBottom: 8,
      lineHeight: 16,
    },
    statsRow: {
      flexDirection: 'row',
      gap: 12,
    },
    statButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    statText: {
      fontFamily: Typography.medium,
      fontSize: 11,
      color: Colors.text.secondary,
    },
    emptyText: {
      fontFamily: Typography.regular,
      fontSize: 12,
      color: Colors.text.secondary,
      textAlign: 'center',
    },
    seeAllBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      marginTop: 2,
    },
    seeAllText: {
      fontFamily: Typography.semiBold,
      fontSize: 12,
      color: Colors.primary.lavender,
    },
    pressed: {
      opacity: 0.7,
    },
    internshipCard: {
      padding: 12,
      borderRadius: 18,
      backgroundColor: Colors.background.surface,
      borderWidth: 1.2,
      borderColor: Colors.border.subtle,
      marginBottom: 10,
      minHeight: 96,
      justifyContent: 'center',
    },
    cardPressed: {
      opacity: 0.85,
    },
    cardHeaderSmall: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
    briefcaseIconBox: {
      width: 28,
      height: 28,
      borderRadius: 8,
      backgroundColor: 'rgba(167, 139, 250, 0.2)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    stipendPill: {
      maxWidth: '55%',
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 999,
      backgroundColor: 'rgba(167, 139, 250, 0.2)',
    },
    stipendText: {
      fontFamily: Typography.semiBold,
      fontSize: 10,
      color: Colors.primary.lavender,
    },
    internshipRole: {
      fontFamily: Typography.bold,
      fontSize: 13,
      fontWeight: '700',
      color: Colors.text.primary,
    },
    internshipCompany: {
      fontFamily: Typography.medium,
      fontSize: 11,
      color: Colors.text.secondary,
      marginTop: 2,
    },
    internshipMeta: {
      fontFamily: Typography.regular,
      fontSize: 10,
      color: Colors.text.tertiary,
      marginTop: 4,
    },
  });
}
