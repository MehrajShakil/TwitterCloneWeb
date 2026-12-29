"use client";

// The ♥ button for a tweet or a comment. `target` is { id, liked, likeCount }.
import { useLike } from "@/hooks/useLike";
import styles from "./LikeButton.module.css";

export default function LikeButton({ target, like, unlike, onChange }) {
  const { error, toggle } = useLike(target, { like, unlike, onChange });
  const { liked, likeCount } = target;

  return (
    <>
      <button
        type="button"
        className={`${styles.likeBtn} ${liked ? styles.liked : ""}`}
        onClick={toggle}
        aria-pressed={liked}
        aria-label={`Like, ${likeCount} ${likeCount === 1 ? "like" : "likes"}`}
      >
        {liked ? "♥" : "♡"} {likeCount}
      </button>
      {error && (
        <span className={styles.error} role="alert">
          {error}
        </span>
      )}
    </>
  );
}
