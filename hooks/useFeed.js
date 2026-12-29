"use client";

// The Home feed: everyone's tweets from the API, loaded one page at a time.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { toFormError } from "@/services/api";
import { createTweet, deleteTweet, getFeedPage, PAGE_SIZE } from "@/services/tweets";

export function useFeed() {
  const { user } = useAuth();
  const [tweets, setTweets] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null); // loading the first page failed
  const [loadMoreError, setLoadMoreError] = useState(null);
  const [attempt, setAttempt] = useState(0); // +1 -> load the first page again
  const version = useRef(0); // +1 each time the first page is (re)loaded

  useEffect(() => {
    let ignore = false; // the page closed before the response arrived
    version.current += 1;

    async function load() {
      try {
        const page = await getFeedPage(1);
        if (ignore) return;
        setTweets(page.tweets);
        setHasMore(page.hasMore);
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
  }, [attempt]);

  function retry() {
    setLoading(true);
    setError(null);
    setAttempt((n) => n + 1);
  }

  async function loadMore() {
    const startedAt = version.current;
    const loadedIds = new Set(tweets.map((t) => t.id));
    // New and deleted tweets shift the API's pages. Working out the page from what
    // we have (instead of counting clicks) means a delete never skips a tweet.
    let page = Math.floor(tweets.length / PAGE_SIZE) + 1;

    setLoadingMore(true);
    setLoadMoreError(null);
    try {
      let result;
      let hasNew;
      do {
        result = await getFeedPage(page);
        hasNew = result.tweets.some((t) => !loadedIds.has(t.id));
        page += 1;
      } while (!hasNew && result.hasMore); // only tweets we already have -> next page

      if (startedAt !== version.current) return; // the list was reloaded meanwhile
      setTweets((prev) => {
        const ids = new Set(prev.map((t) => t.id));
        return [...prev, ...result.tweets.filter((t) => !ids.has(t.id))];
      });
      setHasMore(result.hasMore);
    } catch (err) {
      setLoadMoreError(err.message);
    } finally {
      setLoadingMore(false);
    }
  }

  // Both return {} on success or { error } on failure, like the AuthProvider functions.
  async function addTweet(text) {
    try {
      const created = await createTweet(text);
      setTweets((prev) => [created, ...prev.filter((t) => t.id !== created.id)]);
      // Posted before the first page arrived: that response may miss the new tweet.
      if (loading) setAttempt((n) => n + 1);
      return {};
    } catch (err) {
      return { error: toFormError(err).error };
    }
  }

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

  const visible = useMemo(
    () => tweets.map((t) => ({ ...t, isMine: t.authorId === user?.id })),
    [tweets, user?.id],
  );

  return {
    tweets: visible,
    hasMore,
    loading,
    loadingMore,
    error,
    loadMoreError,
    retry,
    loadMore,
    addTweet,
    removeTweet,
    updateTweet,
  };
}
