"use client";

// The thread under one tweet: the comments, and a box to write a new one.
import { useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import MentionInput from "@/components/mention/MentionInput";
import { useComments } from "@/hooks/useComments";
import { MAX_COMMENT_LENGTH } from "@/services/comments";
import Comment from "./Comment";
import styles from "./Comments.module.css";

export default function Comments({ tweet, onTweetUpdate, highlightedCommentId }) {
  const { user } = useAuth();
  const { comments, loading, error, retry, addComment, removeComment, updateComment } =
    useComments(tweet.id, onTweetUpdate);
  const [text, setText] = useState("");
  const [posting, setPosting] = useState(false);
  const [postError, setPostError] = useState(null);

  // Wait for the first load: its response would overwrite a comment added before it.
  const canPost = text.trim() !== "" && !posting && !loading && !error;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!canPost) return;
    setPosting(true);
    setPostError(null);
    const result = await addComment(text.trim());
    setPosting(false);
    if (result.error) setPostError(result.error); // keep the text so the user can try again
    else setText("");
  }

  return (
    <section className={styles.comments} aria-label="Comments">
      {loading && (
        <p className={styles.muted} role="status">
          Loading comments…
        </p>
      )}

      {error && (
        <div className={styles.error} role="alert">
          <p>{error}</p>
          <button type="button" className={styles.retryBtn} onClick={retry}>
            Try again
          </button>
        </div>
      )}

      {!loading && !error && comments.length === 0 && (
        <p className={styles.muted}>No comments yet. Be the first.</p>
      )}

      {comments.length > 0 && (
        <ul className={styles.list}>
          {comments.map((comment) => (
            <Comment
              key={comment.id}
              comment={comment}
              // Same rule as the API: the comment's author or the tweet's author.
              canDelete={comment.authorId === user?.id || tweet.authorId === user?.id}
              onDelete={removeComment}
              onUpdate={updateComment}
              highlighted={comment.id === highlightedCommentId}
            />
          ))}
        </ul>
      )}

      <form className={styles.form} onSubmit={handleSubmit}>
        <MentionInput
          as="input"
          value={text}
          onChange={setText}
          maxLength={MAX_COMMENT_LENGTH}
          readOnly={posting}
          placeholder="Write a reply"
          aria-label="Write a reply"
        />
        <button type="submit" disabled={!canPost}>
          {posting ? "Posting…" : "Reply"}
        </button>
      </form>
      {postError && (
        <p className={styles.error} role="alert">
          {postError}
        </p>
      )}
    </section>
  );
}
