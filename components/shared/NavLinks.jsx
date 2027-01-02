"use client";

// The URL is the source of truth, so usePathname() decides which link is active.
// Links with a `permission` show only to users who have it.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { navLinks } from "@/data/data";
import { useAuth } from "@/components/auth/AuthProvider";
import { useUnreadNotifications } from "@/components/notification/NotificationProvider";
import { hasPermission } from "@/services/permissions";
import styles from "./Sidebar.module.css";

export default function NavLinks() {
  const pathname = usePathname();
  const { user } = useAuth();
  const { unread } = useUnreadNotifications();

  const visibleLinks = navLinks.filter(
    (link) => !link.permission || hasPermission(user, link.permission),
  );

  return (
    <ul className={styles.navList}>
      {visibleLinks.map((link) => {
        const isActive = pathname === link.href;
        return (
          <li key={link.href}>
            <Link
              href={link.href}
              className={`${styles.navItem} ${isActive ? styles.active : ""}`}
              aria-current={isActive ? "page" : undefined}
            >
              {link.label}
              {link.href === "/notifications" && unread > 0 && (
                <span className={styles.badge} aria-label={`${unread} unread`}>
                  {unread > 99 ? "99+" : unread}
                </span>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
