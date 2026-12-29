"use client";

import Link from "next/link";
import { useAuth } from "@/components/auth/AuthProvider";
import { useUserTweets } from "@/hooks/useUserTweets";
import UserAvatar from "./UserAvatar";
import Tweet from "@/components/tweet/Tweet";
import styles from "./Profile.module.css";

export default function ProfileView() {
  const { user } = useAuth();
  const { tweets, loading, error, retry, removeTweet, updateTweet } = useUserTweets();

  // sessions saved before createdAt was stored don't have it until the next sign-in
  const joined =
    user.createdAt &&
    new Date(user.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" });

  return (
    <>
      <section className={styles.card}>
        <div className={styles.cover} />
        <div className={styles.headerRow}>
          <div className={styles.avatarRing}>
            <UserAvatar user={user} size={96} />
          </div>
          <Link href="/settings#profile" className={styles.editBtn}>
            Edit profile
          </Link>
        </div>

        <h1 className={styles.name}>{user.name}</h1>
        <p className={styles.handle}>@{user.username}</p>
        {user.bio && <p className={styles.bio}>{user.bio}</p>}
        {joined && <p className={styles.meta}>📅 Joined {joined}</p>}

        {!loading && !error && (
          <div className={styles.stats}>
            <span>
              <strong>{tweets.length}</strong> Tweets
            </span>
          </div>
        )}
      </section>

      <h2 className={styles.sectionTitle}>Your tweets</h2>

      {error && (
        <div className={styles.error} role="alert">
          <p>{error}</p>
          <button type="button" className={styles.retryBtn} onClick={retry}>
            Try again
          </button>
        </div>
      )}

      {loading && tweets.length === 0 && (
        <p className={styles.empty} role="status">
          Loading tweets…
        </p>
      )}

      {!loading && !error && tweets.length === 0 && (
        <p className={styles.empty}>
          You haven&apos;t tweeted yet. <Link href="/home">Write your first one ✍️</Link>
        </p>
      )}

      {tweets.map((tweet) => (
        <Tweet key={tweet.id} tweet={tweet} onDelete={removeTweet} onUpdate={updateTweet} />
      ))}
    </>
  );
}
