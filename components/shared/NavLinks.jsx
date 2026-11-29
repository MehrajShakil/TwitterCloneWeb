"use client";

// The URL is the source of truth, so usePathname() decides which link is active.
// Links with a `permission` show only to users who have it.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { navLinks } from "@/data/data";
import { useAuth } from "@/components/auth/AuthProvider";
import { hasPermission } from "@/services/permissions";
import styles from "./Sidebar.module.css";

export default function NavLinks() {
  const pathname = usePathname();
  const { user } = useAuth();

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
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
