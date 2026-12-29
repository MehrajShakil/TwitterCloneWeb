// Every comment request lives here, so hooks and components never see raw API data.
import { api, withMessages } from "./api";

export const MAX_COMMENT_LENGTH = 200; // same as Comment.MaxContentLength in the API

const TWEET_GONE = { 404: "This tweet no longer exists." };

// ---- API comment -> the shape the UI uses (same author fields as a tweet) ----
function toComment(dto) {
  return {
    id: dto.id,
    authorId: dto.userId,
    name: dto.authorName,
    username: dto.authorUsername,
    handle: `@${dto.authorUsername}`,
    avatar: dto.authorAvatarUrl ?? "", // "" -> initials
    text: dto.content,
    createdAt: dto.createdAt,
    likeCount: dto.likeCount ?? 0,
    liked: dto.likedByMe ?? false,
  };
}

// All comments on one tweet, oldest first (the API doesn't page this one).
export async function getComments(tweetId) {
  const dtos = await withMessages(api(`/api/tweets/${tweetId}/comments`), TWEET_GONE);
  return dtos.map(toComment);
}

export async function createComment(tweetId, content) {
  const request = api(`/api/tweets/${tweetId}/comments`, { method: "POST", body: { content } });
  return toComment(await withMessages(request, TWEET_GONE));
}

export async function deleteComment(id) {
  try {
    await withMessages(api(`/api/comments/${id}`, { method: "DELETE" }), {
      403: "You can't delete this comment.",
    });
  } catch (err) {
    if (err.status !== 404) throw err; // 404 = already deleted, which is what we wanted
  }
}
