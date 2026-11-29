"use client";

// Shows children only when the signed-in user has `permission`.
// UI only - the API checks the token on every call.
import { useAuth } from "./AuthProvider";
import { hasPermission } from "@/services/permissions";
import styles from "@/components/admin/Admin.module.css";

export default function RequirePermission({ permission, children }) {
  const { user } = useAuth();

  if (!hasPermission(user, permission)) {
    return (
      <p className={styles.notice} role="alert">
        You don&apos;t have permission to view this page. If an admin just gave you a
        new role, sign out and sign in again.
      </p>
    );
  }

  return children;
}
