"use client";

// Main section of /home. Loading, posting and deleting live in the useFeed()
// hook; Feed only handles search + layout.
import { useState, useMemo } from "react";
import { useFeed } from "@/hooks/useFeed";
import NewTweet from "./NewTweet";
import Tweet from "./Tweet";
import ConnectionStatus from "./ConnectionStatus";
import UserToolbar from "@/components/user/UserToolbar";
import styles from "./Feed.module.css";

export default function Feed() {
  const {
    tweets,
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
  } = useFeed();
  const [search, setSearch] = useState("");

  // The API has no search, so this only looks through the tweets loaded so far.
  const visibleTweets = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (query === "") return tweets;

    return tweets.filter((t) => `${t.text} ${t.name} ${t.handle}`.toLowerCase().includes(query));
  }, [tweets, search]);

  return (
    <>
      <div className={styles.feedHeader}>
        <h1 className={styles.feedTitle}>Home</h1>
        <div className={styles.headerRight}>
          <ConnectionStatus />
          <UserToolbar />
        </div>
      </div>

      <input
        className={styles.searchInput}
        placeholder="🔍 Search loaded tweets"
        aria-label="Search loaded tweets"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <NewTweet onAdd={addTweet} />

      {error && (
        <div className={styles.feedError} role="alert">
          <p>{error}</p>
          <button type="button" className={styles.feedBtn} onClick={retry}>
            Try again
          </button>
        </div>
      )}

      {loading && tweets.length === 0 && (
        <p className={styles.emptyFeed} role="status">
          Loading tweets…
        </p>
      )}

      {!loading && !error && tweets.length === 0 && !hasMore && (
        <p className={styles.emptyFeed}>No tweets yet. Write one! ✍️</p>
      )}

      {tweets.length > 0 && visibleTweets.length === 0 && (
        <p className={styles.emptyFeed}>No loaded tweets match &quot;{search}&quot; 🤷</p>
      )}

      {visibleTweets.map((tweet) => (
        <Tweet key={tweet.id} tweet={tweet} onDelete={removeTweet} onUpdate={updateTweet} />
      ))}

      {hasMore && (
        <div className={styles.loadMore}>
          {loadMoreError && (
            <p className={styles.errorText} role="alert">
              {loadMoreError}
            </p>
          )}
          <button
            type="button"
            className={styles.feedBtn}
            onClick={loadMore}
            disabled={loadingMore}
          >
            {loadingMore ? "Loading…" : "Load more"}
          </button>
        </div>
      )}
    </>
  );
}
