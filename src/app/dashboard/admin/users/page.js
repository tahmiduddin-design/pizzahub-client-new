"use client";

import { useCallback, useEffect, useState } from "react";
import { Ban, Search, SearchX, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import Spinner from "@/components/Spinner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { authFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { formatDate } from "@/lib/constants";

const selectClass =
  "flex h-10 w-full rounded-md border border-orange-200 bg-white px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 dark:border-stone-700 dark:bg-stone-900";

export default function AdminUsersPage() {
  const { data: session } = useSession();
  const currentUserId = session?.user?.id;
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("all");
  const [blocked, setBlocked] = useState("all");
  const [updatingId, setUpdatingId] = useState(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (role !== "all") params.set("role", role);
      if (blocked !== "all") params.set("blocked", blocked);
      const data = await authFetch(`/api/admin/users?${params.toString()}`);
      setUsers(data.users || []);
    } catch (err) {
      toast.error(err.message || "Could not load users");
    } finally {
      setLoading(false);
    }
  }, [search, role, blocked]);

  useEffect(() => {
    const timer = setTimeout(loadUsers, 300);
    return () => clearTimeout(timer);
  }, [loadUsers]);

  async function handleToggleBlock(user) {
    setUpdatingId(user.id);
    try {
      const data = await authFetch(`/api/admin/users/${user.id}/block`, {
        method: "PATCH",
        body: JSON.stringify({ isBlocked: !user.isBlocked }),
      });
      toast.success(
        data.user?.isBlocked
          ? `${user.name || user.email} has been blocked.`
          : `${user.name || user.email} has been unblocked.`,
      );
      await loadUsers();
    } catch (err) {
      toast.error(err.message || "Could not update this user.");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Manage Users</h1>
        <p className="mt-1 text-sm text-stone-500">
          Search and filter accounts. Blocking a user immediately rejects
          their tokens on protected Express APIs (checked against the
          database on every request).
        </p>
      </div>

      <Card className="p-4 sm:p-5">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="userSearch">Search by name or email</Label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <Input
                id="userSearch"
                placeholder="Search users…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="roleFilter">Role</Label>
            <select id="roleFilter" className={selectClass} value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="all">All roles</option>
              <option value="customer">Customer</option>
              <option value="vendor">Vendor</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="blockedFilter">Status</Label>
            <select id="blockedFilter" className={selectClass} value={blocked} onChange={(e) => setBlocked(e.target.value)}>
              <option value="all">All users</option>
              <option value="false">Active only</option>
              <option value="true">Blocked only</option>
            </select>
          </div>
        </div>
      </Card>

      {loading ? (
        <Spinner label="Loading users..." />
      ) : users.length === 0 ? (
        <Card className="flex flex-col items-center px-6 py-16 text-center">
          <SearchX className="h-10 w-10 text-orange-500" />
          <p className="mt-4 font-medium">No users match these filters</p>
        </Card>
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-orange-100 bg-orange-50/60 dark:border-stone-800 dark:bg-stone-800/60">
              <tr>
                <th className="px-4 py-3 font-semibold">User</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Plan</th>
                <th className="px-4 py-3 font-semibold">Joined</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => {
                const isSelf = user.id === currentUserId;
                return (
                  <tr key={user.id} className="border-b border-orange-50 last:border-0 dark:border-stone-800">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {user.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={user.image} alt="" className="h-9 w-9 rounded-full object-cover" />
                        ) : (
                          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-red-600 to-orange-500 text-xs font-semibold text-white">
                            {(user.name || user.email || "U")[0].toUpperCase()}
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="truncate font-medium">
                            {user.name || "—"}
                            {isSelf && <span className="ml-2 text-xs text-stone-400">(you)</span>}
                          </p>
                          <p className="truncate text-xs text-stone-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={user.role === "admin" ? "default" : "warm"} className="capitalize">
                        {user.role === "admin" && <ShieldCheck className="mr-1 h-3 w-3" />}
                        {user.role}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 capitalize">{user.subscriptionPlan}</td>
                    <td className="px-4 py-3 text-stone-500">{formatDate(user.createdAt)}</td>
                    <td className="px-4 py-3">
                      {user.isBlocked ? (
                        <Badge variant="destructive">Blocked</Badge>
                      ) : (
                        <Badge variant="success">Active</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={updatingId === user.id || (isSelf && !user.isBlocked)}
                        className={
                          user.isBlocked
                            ? ""
                            : "text-red-600 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950"
                        }
                        onClick={() => handleToggleBlock(user)}
                      >
                        <Ban className="mr-1 h-3.5 w-3.5" />
                        {updatingId === user.id
                          ? "Saving…"
                          : user.isBlocked
                            ? "Unblock"
                            : "Block"}
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
