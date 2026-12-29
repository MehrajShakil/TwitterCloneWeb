// Like and unlike, for tweets and comments.
// Every call returns { targetId, likeCount, likedByMe } from the API, and is safe to repeat.
import { api, withMessages } from "./api";

const TWEET_GONE = { 404: "This tweet no longer exists." };
const COMMENT_GONE = { 404: "This comment no longer exists." };

export const likeTweet = (id) =>
  withMessages(api(`/api/tweets/${id}/like`, { method: "POST" }), TWEET_GONE);

export const unlikeTweet = (id) =>
  withMessages(api(`/api/tweets/${id}/like`, { method: "DELETE" }), TWEET_GONE);

export const likeComment = (id) =>
  withMessages(api(`/api/comments/${id}/like`, { method: "POST" }), COMMENT_GONE);

export const unlikeComment = (id) =>
  withMessages(api(`/api/comments/${id}/like`, { method: "DELETE" }), COMMENT_GONE);
