import RequirePermission from "@/components/auth/RequirePermission";
import UserRolesTable from "@/components/admin/UserRolesTable";
import { PERMISSIONS } from "@/services/permissions";
import styles from "@/components/admin/Admin.module.css";

export const metadata = {
  title: "Manage users",
};

export default function ManageUsersPage() {
  return (
    <>
      <h1 className={styles.pageTitle}>Manage users</h1>
      <RequirePermission permission={PERMISSIONS.rolesManage}>
        <UserRolesTable />
      </RequirePermission>
    </>
  );
}
