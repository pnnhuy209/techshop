"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";

interface RoleWithPerms {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  userCount: number;
}

interface Permission {
  id: string;
  key: string;
  description: string;
}

const BUILT_IN_ROLES = ["ADMIN", "USER"];

export default function RoleManager({
  initialRoles,
  permissions,
}: {
  initialRoles: RoleWithPerms[];
  permissions: Permission[];
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [savingCell, setSavingCell] = useState<string | null>(null);

  async function createRole() {
    setCreating(true);
    setCreateError("");
    const res = await fetch("/api/roles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description }),
    });
    setCreating(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setCreateError(data.error || "Tạo vai trò thất bại");
      return;
    }
    setName("");
    setDescription("");
    router.refresh();
  }

  async function togglePermission(role: RoleWithPerms, perm: Permission) {
    const cellKey = `${role.id}:${perm.key}`;
    setSavingCell(cellKey);
    const hasPerm = role.permissions.includes(perm.key);
    const nextKeys = hasPerm ? role.permissions.filter((k) => k !== perm.key) : [...role.permissions, perm.key];
    const nextIds = nextKeys
      .map((k) => permissions.find((p) => p.key === k)?.id)
      .filter((v): v is string => Boolean(v));

    await fetch(`/api/roles/${role.id}/permissions`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ permissionIds: nextIds }),
    });
    setSavingCell(null);
    router.refresh();
  }

  async function removeRole(role: RoleWithPerms) {
    if (!confirm(`Xóa vai trò "${role.name}"?`)) return;
    const res = await fetch(`/api/roles/${role.id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      alert(data.error || "Xóa thất bại");
      return;
    }
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <Card className="max-w-xl space-y-3 p-6">
        <h3 className="text-sm font-semibold text-slate-900">Tạo vai trò mới</h3>
        <Input
          value={name}
          onChange={(e) => setName(e.target.value.toUpperCase())}
          placeholder="Tên vai trò (vd: STAFF)"
        />
        <Input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Mô tả (tùy chọn)"
        />
        {createError && <p className="text-sm text-red-600">{createError}</p>}
        <Button disabled={creating || !name.trim()} onClick={createRole}>
          {creating ? "Đang tạo..." : "Tạo vai trò"}
        </Button>
      </Card>

      <Card className="overflow-x-auto p-4">
        <table className="w-full min-w-[640px] border-collapse text-sm">
          <thead>
            <tr>
              <th className="p-2 text-left align-bottom font-medium text-slate-500">Vai trò</th>
              {permissions.map((perm) => (
                <th key={perm.id} className="p-2 text-center align-bottom text-xs font-medium text-slate-500">
                  {perm.description}
                </th>
              ))}
              <th className="p-2" />
            </tr>
          </thead>
          <tbody>
            {initialRoles.map((role) => (
              <tr key={role.id} className="border-t border-slate-100">
                <td className="p-2">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-800">{role.name}</span>
                    {BUILT_IN_ROLES.includes(role.name) && <Badge variant="brand">hệ thống</Badge>}
                  </div>
                  <p className="text-xs text-slate-400">
                    {role.description || "—"} · {role.userCount} người dùng
                  </p>
                </td>
                {permissions.map((perm) => {
                  const cellKey = `${role.id}:${perm.key}`;
                  return (
                    <td key={perm.id} className="p-2 text-center">
                      <input
                        type="checkbox"
                        checked={role.permissions.includes(perm.key)}
                        disabled={savingCell === cellKey}
                        onChange={() => togglePermission(role, perm)}
                        className="h-4 w-4 accent-brand-600"
                      />
                    </td>
                  );
                })}
                <td className="p-2 text-right">
                  {!BUILT_IN_ROLES.includes(role.name) && (
                    <button onClick={() => removeRole(role)} className="text-sm text-red-500 hover:text-red-600">
                      Xóa
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
