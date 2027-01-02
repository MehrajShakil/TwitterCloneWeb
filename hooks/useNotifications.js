"use client";

// The list on the Notifications page, loaded one page at a time.
import { useEffect, useRef, useState } from "react";
import { useUnreadNotifications } from "@/components/notification/NotificationProvider";
import { getNotifications, markAllAsRead, markAsRead } from "@/services/notifications";

export function useNotifications() {
  const { unread, arrivals, refresh } = useUnreadNotifications();
  const [notifications, setNotifications] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null); // loading the first page failed
  const [actionError, setActionError] = useState(null); // "Load more" or "Mark all" failed
  const [attempt, setAttempt] = useState(0); // +1 -> load again
  const version = useRef(0); // +1 each time the first page is (re)loaded

  // Loads on mount, after a retry, and when new notifications arrive.
  useEffect(() => {
    let ignore = false; // the page closed before the response arrived
    version.current += 1;

    async function load() {
      try {
        const page = await getNotifications();
        if (ignore) return;
        setNotifications(page.notifications);
        setHasMore(page.hasMore);
        setError(null);
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    load();

    return () => {
      ignore = true;
    };
  }, [attempt, arrivals]);

  function retry() {
    setLoading(true);
    setError(null);
    setAttempt((n) => n + 1);
  }

  async function loadMore() {
    const startedAt = version.current;
    setLoadingMore(true);
    setActionError(null);
    try {
      const page = await getNotifications(notifications.at(-1).createdAt);
      if (startedAt !== version.current) return; // the list was reloaded meanwhile
      setNotifications((prev) => [...prev, ...page.notifications]);
      setHasMore(page.hasMore);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setLoadingMore(false);
    }
  }

  // Runs while the link opens the tweet, so a failure only leaves it unread.
  async function read(id) {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    try {
      await markAsRead(id);
    } catch {
      // the next load shows it as unread again
    }
    refresh();
  }

  async function readAll() {
    setActionError(null);
    try {
      await markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      refresh();
    } catch (err) {
      setActionError(err.message);
    }
  }

  return {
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
  };
}
