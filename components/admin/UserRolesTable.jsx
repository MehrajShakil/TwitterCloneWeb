"use client";

// Lists every user with their roles. Loads users and roles once,
// then each <UserRolesRow> saves itself.
import { useEffect, useState } from "react";
import { api, toUser } from "@/services/api";
import { useAuth } from "@/components/auth/AuthProvider";
import { hasRole, ROLES } from "@/services/permissions";
import UserRolesRow from "./UserRolesRow";
import styles from "./Admin.module.css";

// Mirrors the API rules, so the page doesn't offer what the API refuses.
function lockReason(target, me, iAmSuperAdmin) {
  if (target.id === me.id) return "You can't change your own roles.";
  if (hasRole(target, ROLES.superAdmin)) return "Set in configuration.";
  if (hasRole(target, ROLES.admin) && !iAmSuperAdmin) return "Only the super admin can change an admin.";
  return null;
}

export default function UserRolesTable() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]); // assignable role names, highest first
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false; // the page closed before the response arrived

    async function load() {
      try {
        const [userDtos, roleDtos] = await Promise.all([api("/api/users"), api("/api/roles")]);
        if (ignore) return;
        setUsers(userDtos.map(toUser));
        setRoles(roleDtos.filter((r) => r.assignable).map((r) => r.name));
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
  }, []);

  function replaceUser(updated) {
    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
  }

  if (loading) return <p className={styles.muted}>Loading users…</p>;
  if (error) {
    return (
      <p className={styles.notice} role="alert">
        ❌ {error}
      </p>
    );
  }

  const iAmSuperAdmin = hasRole(me, ROLES.superAdmin);
  const q = query.trim().toLowerCase();
  const visible = q
    ? users.filter((u) => `${u.name} ${u.username} ${u.email}`.toLowerCase().includes(q))
    : users;

  return (
    <>
      <input
        type="search"
        className={styles.search}
        placeholder="Search by name, username, or email"
        aria-label="Search users"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      <p className={styles.muted}>Role changes take effect the next time that person signs in.</p>

      <ul className={styles.list}>
        {visible.map((u) => (
          <UserRolesRow
            key={u.id}
            user={u}
            roles={roles}
            canGrantAdmin={iAmSuperAdmin}
            lockedReason={lockReason(u, me, iAmSuperAdmin)}
            onSaved={replaceUser}
          />
        ))}
      </ul>

      {visible.length === 0 && <p className={styles.muted}>No users match “{query}”.</p>}
    </>
  );
}
