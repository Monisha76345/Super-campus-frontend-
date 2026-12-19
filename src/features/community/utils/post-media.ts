import type { CommunityPost } from '@/features/community/types/community.types';

const isRemoteUri = (uri: string) => uri.startsWith('http://') || uri.startsWith('https://');

export function partitionMediaUris(uris: string[]): { remote: string[]; local: string[] } {
  return { remote: uris.filter(isRemoteUri), local: uris.filter((uri) => !isRemoteUri(uri)) };
}

/** Flips the viewer's like on one post; applying it twice restores the original. */
export const toggleLikeOn = (postId: string) => (post: CommunityPost): CommunityPost => {
  if (post.id !== postId) return post;
  const isLiked = !post.isLikedByMe;
  return { ...post, isLikedByMe: isLiked, likeCount: isLiked ? post.likeCount + 1 : Math.max(0, post.likeCount - 1) };
};
