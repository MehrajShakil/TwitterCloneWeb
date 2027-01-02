"use client";

import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import MentionInput from "@/components/mention/MentionInput";
import UserAvatar from "@/components/user/UserAvatar";
import { MAX_TWEET_LENGTH } from "@/services/tweets";
import styles from "./Tweet.module.css";

export default function NewTweet({ onAdd }) {
  const { user } = useAuth();
  const [text, setText] = useState("");
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState(null);
  const textareaRef = useRef(null); // will hold the real <textarea>

  // on mount: load the saved draft and put the cursor in the tweet box.
  // (class 28 read localStorage inside useState - that breaks on the server)
  useEffect(() => {
    const draft = localStorage.getItem("draft");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading browser-only storage on mount
    if (draft) setText(draft);
    textareaRef.current.focus();
  }, []);

  // save the draft 500ms after the user STOPS typing
  useEffect(() => {
    const timerId = setTimeout(() => {
      localStorage.setItem("draft", text);
    }, 500);
    return () => clearTimeout(timerId);
  }, [text]);

  const charsLeft = MAX_TWEET_LENGTH - text.length;
  // maxLength only limits typing - a saved draft can still be too long
  const canPost = text.trim() !== "" && charsLeft >= 0 && !posting;

  async function handleTweet() {
    if (!canPost) return;
    setPosting(true);
    setError(null);
    const result = await onAdd(text.trim()); // the parent (Feed) calls the API
    setPosting(false);
    if (result.error) {
      setError(result.error); // keep the text so the user can try again
    } else {
      setText("");
      localStorage.removeItem("draft"); // now, in case the user leaves before the 500ms save
    }
    textareaRef.current?.focus(); // ready for the next tweet
  }

  // Ctrl + Enter (Cmd + Enter on Mac) posts the tweet
  function handleKeyDown(e) {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      handleTweet();
    }
  }

  return (
    <>
      <div className={styles.newTweet}>
        <UserAvatar user={user} />
        <MentionInput
          inputRef={textareaRef}
          placeholder="What's happening?"
          aria-label="What's happening?"
          value={text}
          onChange={setText}
          onKeyDown={handleKeyDown}
          maxLength={MAX_TWEET_LENGTH}
          readOnly={posting}
        />
      </div>

      <div className={styles.newTweetFooter}>
        <span className={`${styles.charCount} ${charsLeft < 20 ? styles.warning : ""}`}>
          {charsLeft}
        </span>
        {error && (
          <span className={styles.error} role="alert">
            {error}
          </span>
        )}
        <button
          type="button"
          className={styles.tweetBtnSmall}
          onClick={handleTweet}
          disabled={!canPost}
        >
          {posting ? "Posting…" : "Tweet"}
        </button>
      </div>
    </>
  );
}
