"use client";

// Like or unlike one tweet or comment. The screen changes first (optimistic),
// then the API answers: its numbers win, and an error puts the old ones back.
//
// The liked state and the count live in the PARENT's list, not here. Search
// removes cards from the page, and a card that kept its own copy would lose it.
import { useRef, useState } from "react";

export function useLike(target, { like, unlike, onChange }) {
  const [error, setError] = useState(null);
  const busy = useRef(false); // ignore clicks while a request is running

  async function toggle() {
    if (busy.current) return;
    busy.current = true;
    setError(null);

    const { id, liked, likeCount } = target; // the values to go back to
    onChange(id, { liked: !liked, likeCount: likeCount + (liked ? -1 : 1) });

    try {
      const summary = await (liked ? unlike(id) : like(id));
      onChange(id, { liked: summary.likedByMe, likeCount: summary.likeCount });
    } catch (err) {
      onChange(id, { liked, likeCount });
      setError(err.message);
    } finally {
      busy.current = false;
    }
  }

  return { error, toggle };
}
