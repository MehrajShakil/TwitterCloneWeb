"use client";

// One comment in a thread. Like Tweet.jsx, it only tracks its own delete button.
import { useEffect, useRef, useState } from "react";
import MentionText from "@/components/mention/MentionText";
import UserAvatar from "@/components/user/UserAvatar";
import { likeComment, unlikeComment } from "@/services/likes";
import { formatDate } from "@/utils/formatDate";
import LikeButton from "./LikeButton";
import styles from "./Comments.module.css";

export default function Comment({ comment, canDelete, onDelete, onUpdate, highlighted = false }) {
  const itemRef = useRef(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState(null);

  // opened from a notification about this comment
  useEffect(() => {
    if (highlighted) itemRef.current.scrollIntoView({ block: "center" });
  }, [highlighted]);

  async function handleDelete() {
    if (!window.confirm("Delete this comment? This can't be undone.")) return;
    setDeleting(true);
    setError(null);
    const result = await onDelete(comment.id);
    // on success the parent removes this comment
    if (result.error) {
      setError(result.error);
      setDeleting(false);
    }
  }

  return (
    <li ref={itemRef} className={`${styles.comment} ${highlighted ? styles.highlighted : ""}`}>
      <UserAvatar user={comment} size={32} />
      <div className={styles.body}>
        <p>
          <span className={styles.name}>{comment.name}</span>{" "}
          <span className={styles.muted}>
            {comment.handle} ·{" "}
            <time dateTime={comment.createdAt}>{formatDate(comment.createdAt)}</time>
          </span>
        </p>
        <p className={styles.text}>
          <MentionText text={comment.text} />
        </p>

        <div className={styles.actions}>
          <LikeButton
            target={comment}
            like={likeComment}
            unlike={unlikeComment}
            onChange={onUpdate}
          />
          {error && (
            <span className={styles.error} role="alert">
              {error}
            </span>
          )}
          {canDelete && (
            <button
              type="button"
              className={styles.deleteBtn}
              onClick={handleDelete}
              disabled={deleting}
              aria-label="Delete comment"
            >
              🗑️
            </button>
          )}
        </div>
      </div>
    </li>
  );
}
