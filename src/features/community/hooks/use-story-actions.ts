import { storyApi } from '@/features/community/api/story-api';
import type { CommunityStory, CreateStoryValues, StoryActions } from '@/features/community/types/community.types';
import { useMutation } from '@/hooks/use-mutation';
import { uploadMediaAsset } from '@/lib/api/media-upload';

async function createStory(values: CreateStoryValues): Promise<CommunityStory> {
  const isVideo = values.mediaType === 'VIDEO';
  const uploaded = await uploadMediaAsset({
    uri: values.mediaUri,
    mimeType: isVideo ? 'video/mp4' : 'image/jpeg',
    entityType: 'community',
    entityId: 'story',
  });
  return storyApi.createStory({
    mediaUrl: uploaded.url,
    mediaType: values.mediaType,
    caption: values.caption || undefined,
    visibility: values.visibility,
  });
}

export function useStoryActions(): StoryActions {
  return {
    createStory: useMutation(createStory, 'Could not share your story. Please try again.'),
    markViewed: useMutation(storyApi.markViewed, 'Could not mark the story as seen.'),
    deleteStory: useMutation(storyApi.deleteStory, 'Could not delete the story.'),
    setLike: useMutation(storyApi.setLike, 'Could not update the like.'),
    reply: useMutation(storyApi.reply, 'Could not send your message.'),
  };
}
