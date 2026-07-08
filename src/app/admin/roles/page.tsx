import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { can, PERMISSIONS } from "@/lib/permissions";
import { getAllPermissions, getRoles } from "@/lib/repo";
import RoleManager from "@/components/RoleManager";

export default async function AdminRolesPage() {
  const session = await getServerSession(authOptions);
  if (!can(session, PERMISSIONS.ROLES_MANAGE)) redirect("/admin");

  const roles = getRoles();
  const permissions = getAllPermissions();

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-900">Vai trò &amp; phân quyền ({roles.length})</h1>
      <p className="text-sm text-slate-500">
        Tạo vai trò mới và tick chọn quyền cho từng vai trò. Người dùng đang có vai trò được chỉnh sẽ thấy quyền
        mới ngay ở lần tải trang kế tiếp, không cần đăng nhập lại.
      </p>
      <RoleManager initialRoles={roles} permissions={permissions} />
    </div>
  );
}
