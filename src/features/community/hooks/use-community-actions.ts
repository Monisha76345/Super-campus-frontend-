import { communityApi } from '@/features/community/api/community-api';
import type { CommunityPost, CreatePostPayload } from '@/features/community/types/community.types';
import { partitionMediaUris } from '@/features/community/utils/post-media';
import { useMutation } from '@/hooks/use-mutation';
import { uploadMediaBatch } from '@/lib/api/media-upload';

async function createPost(payload: CreatePostPayload): Promise<CommunityPost> {
  const { remote, local } = partitionMediaUris(payload.mediaUrls);
  const uploaded = local.length ? await uploadMediaBatch(local, { entityType: 'community', entityId: 'post' }) : [];
  return communityApi.createPost({ ...payload, mediaUrls: [...remote, ...uploaded] });
}

export function useCommunityActions() {
  return {
    createPost: useMutation(createPost, 'Could not publish post. Please try again.'),
    toggleLike: useMutation(communityApi.toggleLike, 'Could not update like.'),
    addComment: useMutation(communityApi.addComment, 'Could not post comment.'),
    deletePost: useMutation(communityApi.deletePost, 'Failed to delete post.'),
  };
}
