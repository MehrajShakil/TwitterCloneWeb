"use client";

// The unread count for the whole app. It asks the API every 30 seconds while the
// tab is visible, and right away when you come back to the tab.
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { getUnreadCount } from "@/services/notifications";

const POLL_MS = 30_000;
const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  // `arrivals` goes up when the count does, so an open Notifications page can reload.
  const [state, setState] = useState({ unread: 0, arrivals: 0 });
  const latestRequest = useRef(0);

  const refresh = useCallback(async () => {
    const request = ++latestRequest.current;
    try {
      const unread = await getUnreadCount();
      if (request !== latestRequest.current) return; // a newer request has the answer
      setState((prev) => ({
        unread,
        arrivals: unread > prev.unread ? prev.arrivals + 1 : prev.arrivals,
      }));
    } catch {
      // a badge isn't worth an error message - the next check tries again
    }
  }, []);

  useEffect(() => {
    function check() {
      if (document.visibilityState === "visible") refresh();
    }
    check();
    const timerId = setInterval(check, POLL_MS);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(timerId);
      document.removeEventListener("visibilitychange", check);
    };
  }, [refresh]);

  return (
    <NotificationContext.Provider value={{ ...state, refresh }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useUnreadNotifications() {
  const context = useContext(NotificationContext);
  if (!context) throw new Error("useUnreadNotifications must be used inside <NotificationProvider>");
  return context;
}
