"use client";

// The signed-in user's own tweets, for the Profile page.
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { deleteTweet, getUserTweets } from "@/services/tweets";

export function useUserTweets() {
  const { user } = useAuth();
  const userId = user?.id;
  const [tweets, setTweets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0); // +1 -> load again

  useEffect(() => {
    if (!userId) return;
    let ignore = false; // the page closed before the response arrived

    async function load() {
      try {
        const own = await getUserTweets(userId);
        if (ignore) return;
        setTweets(own.map((t) => ({ ...t, isMine: true })));
        setError(null);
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
  }, [userId, attempt]);

  function retry() {
    setLoading(true);
    setError(null);
    setAttempt((n) => n + 1);
  }

  // {} on success or { error } on failure
  async function removeTweet(id) {
    try {
      await deleteTweet(id);
      setTweets((prev) => prev.filter((t) => t.id !== id));
      return {};
    } catch (err) {
      return { error: err.message };
    }
  }

  // Likes and comments change one tweet in the list. `change` is the new fields, or a
  // function of the current tweet that returns them. useCallback keeps the function
  // the same between renders, because useComments uses it inside an effect.
  const updateTweet = useCallback((id, change) => {
    setTweets((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, ...(typeof change === "function" ? change(t) : change) } : t,
      ),
    );
  }, []);

  return { tweets, loading, error, retry, removeTweet, updateTweet };
}
