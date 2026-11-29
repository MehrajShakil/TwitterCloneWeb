"use client";

// One user: avatar, name, a checkbox per role, and a Save button.
import { useState } from "react";
import { api, toUser } from "@/services/api";
import { hasRole, ROLES } from "@/services/permissions";
import UserAvatar from "@/components/user/UserAvatar";
import styles from "./Admin.module.css";

// Everyone has "User", so it's always checked.
const withUserRole = (roles) => (roles.includes(ROLES.user) ? roles : [...roles, ROLES.user]);

const sameRoles = (a, b) => a.length === b.length && a.every((role) => b.includes(role));

export default function UserRolesRow({ user, roles, canGrantAdmin, lockedReason, onSaved }) {
  const [selected, setSelected] = useState(() => withUserRole(user.roles));
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null); // { type: "success" | "error", text }

  const locked = Boolean(lockedReason);
  const isSuperAdmin = hasRole(user, ROLES.superAdmin);
  const dirty = !sameRoles(selected, user.roles);

  function toggle(role) {
    setStatus(null);
    setSelected((prev) => (prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]));
  }

  async function save() {
    setSaving(true);
    setStatus(null);
    try {
      const dto = await api(`/api/users/${user.id}/roles`, {
        method: "PUT",
        body: { roles: selected },
      });
      const updated = toUser(dto);
      setSelected(withUserRole(updated.roles));
      onSaved(updated);
      setStatus({ type: "success", text: "Saved ✅" });
    } catch (err) {
      // the API's own message, for example "Only the super admin can grant the Admin role."
      setStatus({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <li className={styles.row}>
      <div className={styles.who}>
        <UserAvatar user={user} size={40} />
        <div className={styles.whoText}>
          <p className={styles.name}>
            {user.name}
            {isSuperAdmin && <span className={styles.badge}>Super admin</span>}
          </p>
          <p className={styles.meta}>
            @{user.username} · {user.email}
          </p>
        </div>
      </div>

      <fieldset className={styles.roles} disabled={locked || saving}>
        <legend className={styles.srOnly}>Roles for {user.name}</legend>
        {roles.map((role) => {
          const fixed = role === ROLES.user || (role === ROLES.admin && !canGrantAdmin);
          return (
            <label key={role} className={styles.role}>
              <input
                type="checkbox"
                checked={selected.includes(role)}
                disabled={fixed}
                onChange={() => toggle(role)}
              />
              {role}
            </label>
          );
        })}
      </fieldset>

      <div className={styles.actions}>
        {locked ? (
          <span className={styles.muted}>{lockedReason}</span>
        ) : (
          <button type="button" className={styles.saveBtn} onClick={save} disabled={!dirty || saving}>
            {saving ? "Saving…" : "Save"}
          </button>
        )}
        {status && (
          <span className={status.type === "error" ? styles.error : styles.success} role="status">
            {status.text}
          </span>
        )}
      </div>
    </li>
  );
}
