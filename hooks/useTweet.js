"use client";

// One tweet, for the /tweet/[id] page.
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { deleteTweet, getTweet } from "@/services/tweets";

export function useTweet(id) {
  const { user } = useAuth();
  const [tweet, setTweet] = useState(null);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0); // +1 -> load again

  useEffect(() => {
    let ignore = false; // the page closed before the response arrived

    async function load() {
      try {
        const loaded = await getTweet(id);
        if (ignore) return;
        setTweet(loaded);
        setError(null);
      } catch (err) {
        if (ignore) return;
        setTweet(null);
        setError(err.message);
      }
    }
    load();

    return () => {
      ignore = true;
    };
  }, [id, attempt]);

  function retry() {
    setError(null);
    setAttempt((n) => n + 1);
  }

  // {} on success or { error } on failure
  async function removeTweet() {
    try {
      await deleteTweet(id);
      return {};
    } catch (err) {
      return { error: err.message };
    }
  }

  // Same contract as in useFeed: useComments needs a stable function.
  const updateTweet = useCallback((_, change) => {
    setTweet(
      (prev) => prev && { ...prev, ...(typeof change === "function" ? change(prev) : change) },
    );
  }, []);

  return {
    tweet: tweet && { ...tweet, isMine: tweet.authorId === user?.id },
    error,
    retry,
    removeTweet,
    updateTweet,
  };
}
