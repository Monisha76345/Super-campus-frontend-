import { MS_PER_HOUR, MS_PER_MINUTE } from '@/features/community/constants/community.constants';
import type {
  CommunityStory,
  ComposerMediaItem,
  StoryAuthorGroup,
  StoryMediaType,
} from '@/features/community/types/community.types';
import { profilePhotoUri } from '@/lib/api/media-upload';

const isRemoteUri = (uri: string) => uri.startsWith('http://') || uri.startsWith('https://');

/** `authorAvatar` is a profile photo storage key; older or external values may already be URLs. */
export function storyAvatarUri(avatar: string | null): string | null {
  if (!avatar) return null;
  return isRemoteUri(avatar) ? avatar : profilePhotoUri(avatar);
}

export function storyMediaTypeOf(item: ComposerMediaItem): StoryMediaType {
  return item.type === 'video' ? 'VIDEO' : 'IMAGE';
}

/** Short Instagram-style age, e.g. `now`, `12m`, `5h`. */
export function formatStoryAge(createdAt: string, now: number = Date.now()): string {
  const elapsed = Math.max(0, now - new Date(createdAt).getTime());
  if (elapsed < MS_PER_MINUTE) return 'now';
  if (elapsed < MS_PER_HOUR) return `${Math.floor(elapsed / MS_PER_MINUTE)}m`;
  return `${Math.floor(elapsed / MS_PER_HOUR)}h`;
}

export function initialOf(name: string | null | undefined): string {
  return (name?.trim().charAt(0) || 'U').toUpperCase();
}

/** Marks one story as seen and recomputes its group's unseen ring. */
export function withStoryViewed(groups: StoryAuthorGroup[], storyId: string): StoryAuthorGroup[] {
  return groups.map((group) => {
    if (!group.stories.some((story) => story.id === storyId)) return group;
    const stories = group.stories.map((story) => (story.id === storyId ? { ...story, isViewedByMe: true } : story));
    return { ...group, stories, hasUnseen: stories.some((story) => !story.isViewedByMe) };
  });
}

export function withStoryLiked(groups: StoryAuthorGroup[], storyId: string, liked: boolean): StoryAuthorGroup[] {
  return groups.map((group) => {
    if (!group.stories.some((story) => story.id === storyId)) return group;
    return {
      ...group,
      stories: group.stories.map((story) =>
        story.id === storyId ? { ...story, isLikedByMe: liked, isViewedByMe: true } : story,
      ),
    };
  });
}

/** Where playback starts in a group: the first story the viewer has not seen, or the first one. */
export function firstUnseenIndex(group: StoryAuthorGroup | undefined): number {
  const index = group?.stories.findIndex((story) => !story.isViewedByMe) ?? -1;
  return index >= 0 ? index : 0;
}

/** Appends a just-shared story to the caller's own group, creating that group at the front if needed. */
export function withNewStory(groups: StoryAuthorGroup[], story: CommunityStory): StoryAuthorGroup[] {
  const own = groups.find((group) => group.isMine);
  if (own) {
    return groups.map((group) =>
      group.isMine ? { ...group, stories: [...group.stories, story], latestCreatedAt: story.createdAt } : group,
    );
  }
  return [
    {
      authorId: story.authorId,
      authorName: story.authorName,
      authorHandle: story.authorHandle,
      authorAvatar: story.authorAvatar,
      isMine: true,
      hasUnseen: false,
      latestCreatedAt: story.createdAt,
      stories: [story],
    },
    ...groups,
  ];
}

/** Removes one story and drops author groups left empty. */
export function withoutStory(groups: StoryAuthorGroup[], storyId: string): StoryAuthorGroup[] {
  return groups
    .map((group) => ({ ...group, stories: group.stories.filter((story) => story.id !== storyId) }))
    .filter((group) => group.stories.length > 0);
}
