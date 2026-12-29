"use client";

// The comments under one tweet. They load when the thread opens.
// `onTweetUpdate` (from useFeed / useUserTweets) keeps the tweet's 💬 count right.
// It must be a stable function, because the effect below depends on it.
import { useEffect, useState } from "react";
import { toFormError } from "@/services/api";
import { createComment, deleteComment, getComments } from "@/services/comments";

export function useComments(tweetId, onTweetUpdate) {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0); // +1 -> load again

  useEffect(() => {
    let ignore = false; // the thread closed before the response arrived

    async function load() {
      try {
        const list = await getComments(tweetId);
        if (ignore) return;
        setComments(list);
        setError(null);
        // the list is complete, so it also corrects an old count
        onTweetUpdate(tweetId, { commentCount: list.length });
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    load();

    return () => {
      ignore = true;
    };
  }, [tweetId, onTweetUpdate, attempt]);

  function retry() {
    setLoading(true);
    setError(null);
    setAttempt((n) => n + 1);
  }

  function changeCount(by) {
    onTweetUpdate(tweetId, (tweet) => ({ commentCount: tweet.commentCount + by }));
  }

  // Both return {} on success or { error } on failure, like useFeed.
  async function addComment(text) {
    try {
      const created = await createComment(tweetId, text);
      setComments((prev) => [...prev, created]); // oldest first, so the new one goes last
      changeCount(1);
      return {};
    } catch (err) {
      return { error: toFormError(err).error };
    }
  }

  async function removeComment(id) {
    try {
      await deleteComment(id);
      setComments((prev) => prev.filter((c) => c.id !== id));
      changeCount(-1);
      return {};
    } catch (err) {
      return { error: err.message };
    }
  }

  function updateComment(id, fields) {
    setComments((prev) => prev.map((c) => (c.id === id ? { ...c, ...fields } : c)));
  }

  return { comments, loading, error, retry, addComment, removeComment, updateComment };
}
