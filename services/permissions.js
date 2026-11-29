// Names must match TwitterClone.Domain/Constants/RoleNames.cs.
export const PERMISSIONS = {
  usersRead: "users.read",
  usersDelete: "users.delete",
  rolesManage: "roles.manage",
};

export const ROLES = {
  superAdmin: "SuperAdmin",
  admin: "Admin",
  moderator: "Moderator",
  user: "User",
};

// For showing or hiding UI only. The API makes the real decision.
export function hasPermission(user, permission) {
  return Boolean(user?.permissions?.includes(permission));
}

export function hasRole(user, role) {
  return Boolean(user?.roles?.includes(role));
}
