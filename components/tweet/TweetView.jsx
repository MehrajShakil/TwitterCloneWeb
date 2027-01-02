"use client";

// Main section of /tweet/[id]: one tweet with its comments open.
// Notifications link here, with ?comment=<id> to point at one comment.
import { use } from "react";
import { useRouter } from "next/navigation";
import { useTweet } from "@/hooks/useTweet";
import Tweet from "./Tweet";
import styles from "./Feed.module.css";

export default function TweetView({ params, searchParams }) {
  const { id } = use(params);
  const { comment } = use(searchParams);
  // `key` gives every tweet its own state
  return <TweetDetails key={id} id={id} commentId={comment} />;
}

function TweetDetails({ id, commentId }) {
  const router = useRouter();
  const { tweet, error, retry, removeTweet, updateTweet } = useTweet(id);

  async function handleDelete() {
    const result = await removeTweet();
    if (!result.error) router.replace("/home");
    return result;
  }

  return (
    <>
      <div className={styles.feedHeader}>
        <h1 className={styles.feedTitle}>Tweet</h1>
      </div>

      {error && (
        <div className={styles.feedError} role="alert">
          <p>{error}</p>
          <button type="button" className={styles.feedBtn} onClick={retry}>
            Try again
          </button>
        </div>
      )}

      {!tweet && !error && (
        <p className={styles.emptyFeed} role="status">
          Loading tweet…
        </p>
      )}

      {tweet && (
        <Tweet
          tweet={tweet}
          onDelete={handleDelete}
          onUpdate={updateTweet}
          commentsOpen
          highlightedCommentId={commentId}
        />
      )}
    </>
  );
}
