"use client";

// One tweet card. The parent's hook talks to the API; the card only tracks
// its own delete button.
import { useState } from "react";
import UserAvatar from "@/components/user/UserAvatar";
import styles from "./Tweet.module.css";

function formatDate(iso) {
  return new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
}

export default function Tweet({ tweet, onDelete }) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState(null);

  async function handleDelete() {
    if (!window.confirm("Delete this tweet? This can't be undone.")) return;
    setDeleting(true);
    setError(null);
    const result = await onDelete(tweet.id);
    // on success the parent removes this card
    if (result.error) {
      setError(result.error);
      setDeleting(false);
    }
  }

  return (
    <article className={styles.tweet}>
      <UserAvatar user={tweet} />

      <div className={styles.tweetContent}>
        <p>
          <span className={styles.name}>{tweet.name}</span>{" "}
          <span className={styles.handle}>
            {tweet.handle} · <time dateTime={tweet.createdAt}>{formatDate(tweet.createdAt)}</time>
          </span>
        </p>
        <p className={styles.tweetText}>{tweet.text}</p>

        {/* only the author sees the delete button */}
        {tweet.isMine && (
          <div className={styles.tweetActions}>
            {error && (
              <span className={styles.error} role="alert">
                {error}
              </span>
            )}
            <button
              type="button"
              className={styles.deleteBtn}
              onClick={handleDelete}
              disabled={deleting}
              aria-label="Delete tweet"
            >
              🗑️
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
