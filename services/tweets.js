// Every tweet request lives here, so hooks and components never see raw API data.
import { api } from "./api";

export const MAX_TWEET_LENGTH = 200; // same as Tweet.MaxContentLength in the API
export const PAGE_SIZE = 20;

// ---- API tweet -> the shape the UI uses ----
function toTweet(dto) {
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
    commentCount: dto.commentCount ?? 0,
    liked: dto.likedByMe ?? false, // liked by the signed-in user
  };
}

// Everyone's tweets, newest first, one page at a time.
export async function getFeedPage(page) {
  const res = await api(`/api/tweets/feed?page=${page}&pageSize=${PAGE_SIZE}`);
  return { tweets: res.tweets.map(toTweet), hasMore: res.hasMore };
}

// All tweets from one user, newest first (the API doesn't page this one).
export async function getUserTweets(userId) {
  const dtos = await api(`/api/tweets?userId=${userId}`);
  return dtos.map(toTweet);
}

export async function createTweet(content) {
  return toTweet(await api("/api/tweets", { method: "POST", body: { content } }));
}

export async function deleteTweet(id) {
  try {
    await api(`/api/tweets/${id}`, { method: "DELETE" });
  } catch (err) {
    if (err.status !== 404) throw err; // 404 = already deleted, which is what we wanted
  }
}
