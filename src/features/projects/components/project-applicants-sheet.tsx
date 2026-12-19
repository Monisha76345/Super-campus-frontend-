import { useMemo } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { ProjectSubSheet } from '@/features/projects/components/project-sub-sheet';
import { useProjectApplications } from '@/features/projects/hooks/use-project-people';
import { useColors } from '@/theme/app-theme';

const LIST_MAX_HEIGHT = 340;
const LOADER_PADDING = 20;

type ProjectApplicantsSheetProps = {
  projectId: string;
  onClose: () => void;
};

export function ProjectApplicantsSheet({ projectId, onClose }: ProjectApplicantsSheetProps) {
  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const applicants = useProjectApplications(projectId);
  const list = applicants.data ?? [];

  return (
    <ProjectSubSheet title={`Team Applicants (${list.length})`} onClose={onClose}>
      {applicants.isLoading ? (
        <ActivityIndicator size="small" color={Colors.primary.accent} style={styles.loader} />
      ) : applicants.error ? (
        <Pressable accessibilityRole="button" onPress={applicants.refetch}>
          <Text style={styles.emptyListText}>{applicants.error} Tap to retry.</Text>
        </Pressable>
      ) : (
        <FlatList
          style={styles.list}
          data={list}
          keyExtractor={(application) => application.id}
          ListEmptyComponent={<Text style={styles.emptyListText}>No applications received yet.</Text>}
          renderItem={({ item }) => (
            <View style={styles.applicantRow}>
              <View style={styles.applicantAvatar}>
                <Text style={styles.applicantAvatarText}>{(item.applicantName || 'A').charAt(0).toUpperCase()}</Text>
              </View>
              <View style={styles.rowBody}>
                <Text style={styles.applicantNameText}>{item.applicantName}</Text>
                <Text style={styles.applicantRoleText}>
                  Role: {item.roleApplied} {item.applicantUsn ? `• ${item.applicantUsn}` : ''}
                </Text>
                {item.message ? <Text style={styles.applicantMessageText}>“{item.message}”</Text> : null}
              </View>
            </View>
          )}
        />
      )}
    </ProjectSubSheet>
  );
}

function createStyles(Colors: ColorTokens) {
  return StyleSheet.create({
    list: {
      maxHeight: LIST_MAX_HEIGHT,
    },
    loader: {
      padding: LOADER_PADDING,
    },
    rowBody: {
      flex: 1,
    },
    applicantRow: {
      flexDirection: 'row',
      gap: 12,
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: Colors.border.subtle,
      alignItems: 'center',
    },
    applicantAvatar: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: Colors.primary.main,
      alignItems: 'center',
      justifyContent: 'center',
    },
    applicantAvatarText: {
      fontFamily: Typography.bold,
      fontSize: 15,
      color: Colors.text.onBrand,
    },
    applicantNameText: {
      fontFamily: Typography.bold,
      fontSize: 13.5,
      color: Colors.text.primary,
    },
    applicantRoleText: {
      fontFamily: Typography.medium,
      fontSize: 12,
      color: Colors.text.secondary,
    },
    applicantMessageText: {
      fontFamily: Typography.regular,
      fontSize: 11.5,
      color: Colors.text.tertiary,
      fontStyle: 'italic',
      marginTop: 2,
    },
    emptyListText: {
      fontFamily: Typography.regular,
      fontSize: 13,
      color: Colors.text.tertiary,
      textAlign: 'center',
      paddingVertical: 24,
    },
  });
}
