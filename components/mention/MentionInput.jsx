"use client";

// A text box that suggests users while you type "@name".
// `as` is "textarea" or "input". `onChange` gets the new text, not the event.
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { searchUsers } from "@/services/users";
import { findMentionAt } from "@/utils/mentions";
import UserAvatar from "@/components/user/UserAvatar";
import styles from "./Mention.module.css";

export default function MentionInput({
  as: Tag = "textarea",
  inputRef,
  value,
  onChange,
  onKeyDown,
  maxLength,
  ...rest
}) {
  const listId = useId();
  const ownRef = useRef(null);
  const ref = inputRef ?? ownRef;
  const nextCaret = useRef(null); // where to put the caret after a pick
  const [query, setQuery] = useState(null); // null = not typing a mention
  const [found, setFound] = useState({ query: null, users: [] });
  const [active, setActive] = useState(0);

  // search 200ms after the user stops typing
  useEffect(() => {
    if (!query) return;
    let ignore = false;
    const timerId = setTimeout(async () => {
      try {
        const users = await searchUsers(query);
        if (ignore) return;
        setFound({ query, users });
        setActive(0);
      } catch {
        // suggestions are a bonus - you can still type the full username
      }
    }, 200);
    return () => {
      ignore = true;
      clearTimeout(timerId);
    };
  }, [query]);

  useLayoutEffect(() => {
    if (nextCaret.current === null) return;
    ref.current.setSelectionRange(nextCaret.current, nextCaret.current);
    nextCaret.current = null;
  }, [value, ref]);

  // only results for what is typed now, never for an older query
  const users = query && found.query === query ? found.users : [];
  const open = users.length > 0;

  // the caret moved or the text changed: is there a mention at the caret?
  function track(el) {
    const mention =
      el.selectionStart === el.selectionEnd && findMentionAt(el.value, el.selectionStart);
    setQuery(mention ? mention.query : null);
  }

  function pick(user) {
    const el = ref.current;
    const mention = findMentionAt(value, el.selectionStart);
    setQuery(null);
    if (!mention) return;

    const before = `${value.slice(0, mention.start)}@${user.username}`;
    // also replace the rest of the word, if the caret is in the middle of it
    const after = value.slice(el.selectionStart).replace(/^[a-zA-Z0-9_]+/, "");
    const space = after.startsWith(" ") ? "" : " ";
    const next = before + space + after;
    if (next.length > maxLength) return; // no room for it

    nextCaret.current = before.length + 1;
    onChange(next);
    el.focus();
  }

  function handleKeyDown(e) {
    if (open && !e.nativeEvent.isComposing && !e.ctrlKey && !e.metaKey) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const step = e.key === "ArrowDown" ? 1 : -1;
        setActive((i) => (i + step + users.length) % users.length);
        return;
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault(); // don't submit the form or leave the box
        pick(users[active]);
        return;
      }
      if (e.key === "Escape") {
        setQuery(null);
        return;
      }
    }
    onKeyDown?.(e);
  }

  return (
    <div className={styles.wrapper}>
      <Tag
        {...rest}
        ref={ref}
        value={value}
        maxLength={maxLength}
        onChange={(e) => {
          onChange(e.target.value);
          track(e.target);
        }}
        onClick={(e) => track(e.target)}
        onBlur={() => setQuery(null)}
        onKeyDown={handleKeyDown}
        autoComplete="off"
        aria-autocomplete="list"
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
      />

      {open && (
        <ul id={listId} className={styles.suggestions} role="listbox" aria-label="Users to mention">
          {users.map((user, i) => (
            <li
              key={user.id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              className={`${styles.option} ${i === active ? styles.active : ""}`}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => e.preventDefault()} // keep the focus in the box
              onClick={() => pick(user)}
            >
              <UserAvatar user={user} size={28} />
              <span className={styles.who}>
                <strong>{user.name}</strong> <span className={styles.handle}>@{user.username}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
