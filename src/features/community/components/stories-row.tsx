import { useMemo } from 'react';
import { FlatList, StyleSheet } from 'react-native';

import { StoryAvatar } from '@/features/community/components/story-avatar';
import type { StoryAuthorGroup } from '@/features/community/types/community.types';
import { initialOf, storyAvatarUri } from '@/features/community/utils/story-utils';
import { useThemedStyles } from '@/theme/app-theme';

type StoriesRowProps = {
  groups: StoryAuthorGroup[];
  userInitial: string;
  onOpenGroup: (groupIndex: number) => void;
  onAddStory: () => void;
};

type StoryRowItem =
  | { kind: 'add'; key: string }
  | { kind: 'group'; key: string; group: StoryAuthorGroup; groupIndex: number };

/** Horizontal Instagram-style story strip: "Your story" first, then other authors. */
export function StoriesRow({ groups, userInitial, onOpenGroup, onAddStory }: StoriesRowProps) {
  const styles = useThemedStyles(createStyles);

  const items = useMemo<StoryRowItem[]>(() => {
    const groupItems: StoryRowItem[] = groups.map((group, groupIndex) => ({
      kind: 'group',
      key: group.authorId,
      group,
      groupIndex,
    }));
    return groups[0]?.isMine ? groupItems : [{ kind: 'add', key: '__add_story__' }, ...groupItems];
  }, [groups]);

  return (
    <FlatList
      horizontal
      data={items}
      keyExtractor={(item) => item.key}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.content}
      renderItem={({ item }) => {
        if (item.kind === 'add') {
          return (
            <StoryAvatar
              label="Your story"
              initial={userInitial}
              avatarUri={null}
              ringState="empty"
              showAddBadge
              accessibilityLabel="Add a story"
              onPress={onAddStory}
            />
          );
        }
        const { group, groupIndex } = item;
        return (
          <StoryAvatar
            label={group.isMine ? 'Your story' : group.authorName}
            initial={group.isMine ? userInitial : initialOf(group.authorName)}
            avatarUri={storyAvatarUri(group.authorAvatar)}
            ringState={group.hasUnseen ? 'unseen' : 'seen'}
            showAddBadge={group.isMine}
            accessibilityLabel={group.isMine ? 'View your story' : `View ${group.authorName}'s story`}
            onPress={() => onOpenGroup(groupIndex)}
            onAddPress={group.isMine ? onAddStory : undefined}
          />
        );
      }}
    />
  );
}

function createStyles() {
  return StyleSheet.create({
    content: {
      paddingHorizontal: 12,
      paddingBottom: 12,
      gap: 6,
    },
  });
}
