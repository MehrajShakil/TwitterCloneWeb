"use client";

// One tweet card. The parent's hook owns the tweet, including its likes and
// comment count; the card tracks its delete button and whether the thread is open.
import { useState } from "react";
import MentionText from "@/components/mention/MentionText";
import UserAvatar from "@/components/user/UserAvatar";
import { likeTweet, unlikeTweet } from "@/services/likes";
import { formatDate } from "@/utils/formatDate";
import Comments from "./Comments";
import LikeButton from "./LikeButton";
import styles from "./Tweet.module.css";

export default function Tweet({
  tweet,
  onDelete,
  onUpdate,
  commentsOpen = false,
  highlightedCommentId,
}) {
  const [showComments, setShowComments] = useState(commentsOpen);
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
        <p className={styles.tweetText}>
          <MentionText text={tweet.text} />
        </p>

        <div className={styles.tweetActions}>
          <LikeButton target={tweet} like={likeTweet} unlike={unlikeTweet} onChange={onUpdate} />
          <button
            type="button"
            onClick={() => setShowComments((open) => !open)}
            aria-expanded={showComments}
            aria-label={`Comments, ${tweet.commentCount}`}
          >
            💬 {tweet.commentCount}
          </button>
          {error && (
            <span className={styles.error} role="alert">
              {error}
            </span>
          )}
          {/* only the author sees the delete button */}
          {tweet.isMine && (
            <button
              type="button"
              className={styles.deleteBtn}
              onClick={handleDelete}
              disabled={deleting}
              aria-label="Delete tweet"
            >
              🗑️
            </button>
          )}
        </div>

        {showComments && (
          <Comments
            tweet={tweet}
            onTweetUpdate={onUpdate}
            highlightedCommentId={highlightedCommentId}
          />
        )}
      </div>
    </article>
  );
}
