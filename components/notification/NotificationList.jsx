"use client";

// Main section of /notifications.
import Link from "next/link";
import { useNotifications } from "@/hooks/useNotifications";
import UserAvatar from "@/components/user/UserAvatar";
import { formatDate } from "@/utils/formatDate";
import feedStyles from "@/components/tweet/Feed.module.css";
import styles from "./Notifications.module.css";

function NotificationItem({ notification: n, onRead }) {
  const href = `/tweet/${n.tweetId}${n.commentId ? `?comment=${n.commentId}` : ""}`;

  return (
    <li>
      <Link
        href={href}
        className={`${styles.item} ${n.isRead ? "" : styles.unread}`}
        onClick={() => !n.isRead && onRead(n.id)}
      >
        <UserAvatar user={n} size={40} />
        <div className={styles.body}>
          <p>
            <strong>{n.name}</strong> {n.message}
            {!n.isRead && <span className={styles.srOnly}> (unread)</span>}
          </p>
          {n.preview && <p className={styles.preview}>{n.preview}</p>}
          <time className={styles.time} dateTime={n.createdAt}>
            {formatDate(n.createdAt)}
          </time>
        </div>
      </Link>
    </li>
  );
}

export default function NotificationList() {
  const {
    notifications,
    unread,
    hasMore,
    loading,
    loadingMore,
    error,
    actionError,
    retry,
    loadMore,
    read,
    readAll,
  } = useNotifications();

  return (
    <>
      <div className={feedStyles.feedHeader}>
        <h1 className={feedStyles.feedTitle}>Notifications</h1>
        {unread > 0 && (
          <button type="button" className={feedStyles.feedBtn} onClick={readAll}>
            Mark all as read
          </button>
        )}
      </div>

      {error && (
        <div className={feedStyles.feedError} role="alert">
          <p>{error}</p>
          <button type="button" className={feedStyles.feedBtn} onClick={retry}>
            Try again
          </button>
        </div>
      )}

      {loading && notifications.length === 0 && (
        <p className={feedStyles.emptyFeed} role="status">
          Loading notifications…
        </p>
      )}

      {!loading && !error && notifications.length === 0 && (
        <p className={feedStyles.emptyFeed}>
          No notifications yet. You&apos;ll see mentions, likes, and comments here.
        </p>
      )}

      {notifications.length > 0 && (
        <ul className={styles.list}>
          {notifications.map((n) => (
            <NotificationItem key={n.id} notification={n} onRead={read} />
          ))}
        </ul>
      )}

      {actionError && (
        <p className={feedStyles.errorText} role="alert">
          {actionError}
        </p>
      )}

      {hasMore && (
        <div className={feedStyles.loadMore}>
          <button
            type="button"
            className={feedStyles.feedBtn}
            onClick={loadMore}
            disabled={loadingMore}
          >
            {loadingMore ? "Loading…" : "Load more"}
          </button>
        </div>
      )}
    </>
  );
}
