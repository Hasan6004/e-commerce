"use client";

import { handleError } from "@/lib/utils/handleError";
import formatPrice from "@/lib/utils/formatPrice";
import { User } from "@/types/user";
import axios from "axios";
import ConfirmModal from "@/components/ui/modal/ConfirmModal";
import { TableSkeleton } from "@/components/ui/skeleton/Skeletons";
import { Search, Users } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

const UserManagementPage = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [pendingRoleUser, setPendingRoleUser] = useState<User | null>(null);
  const [updatingRole, setUpdatingRole] = useState(false);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await axios.get<{ users: User[] }>("/api/admin/users", {
          withCredentials: true,
        });
        setUsers(res.data.users ?? []);
      } catch (error) {
        handleError(error);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const handleConfirmRoleToggle = async () => {
    if (!pendingRoleUser) return;
    const nextRole = pendingRoleUser.role === "admin" ? "customer" : "admin";
    setUpdatingRole(true);
    try {
      const res = await axios.patch<{ user: User }>(
        "/api/admin/users",
        { userId: pendingRoleUser.id, role: nextRole },
        { withCredentials: true },
      );
      setUsers((prev) =>
        prev.map((u) => (u.id === pendingRoleUser.id ? res.data.user : u)),
      );
      toast.success("نقش کاربر با موفقیت تغییر یافت", {
        className: "font-vazir text-[14px] mt-10",
      });
      setPendingRoleUser(null);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        handleError(error.response?.data?.error || "خطا در تغییر نقش کاربر");
      } else {
        handleError(error);
      }
    } finally {
      setUpdatingRole(false);
    }
  };

  const filteredUsers = users.filter((u) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      u.firstName.toLowerCase().includes(q) ||
      u.lastName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 pb-20" dir="rtl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl border border-gray-200/80 bg-gradient-to-l from-gray-50 via-white to-gray-100 p-6 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-black text-white">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-vazir text-[20px] sm:text-[24px] font-bold text-gray-900">
              مدیریت کاربران
            </h1>
            <p className="font-vazir text-[13px] text-gray-500">
              {formatPrice(filteredUsers.length) || "۰"} کاربر ثبت‌نام‌شده
            </p>
          </div>
        </div>

        <div className="relative w-full sm:w-[280px]">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جست‌وجو (نام یا ایمیل)..."
            className="w-full rounded-xl border border-gray-200 bg-white pl-4 pr-9 py-2.5 font-vazir text-[13px] sm:text-[14px] text-gray-900 focus:border-black focus:outline-none transition"
          />
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        </div>
      </div>

      <div className="rounded-3xl border border-gray-200/80 bg-white p-4 sm:p-6 shadow-xs">
        {loading ? (
          <TableSkeleton rows={5} />
        ) : filteredUsers.length === 0 ? (
          <p className="font-vazir text-center text-[15px] py-10 text-gray-500">
            کاربری یافت نشد
          </p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-gray-100">
            <table className="w-full border-collapse text-center font-vazir">
              <thead className="bg-gray-50 text-gray-600 text-[13px] sm:text-[14px] border-b border-gray-200">
                <tr>
                  <th className="p-3.5 font-semibold">نام و نام خانوادگی</th>
                  <th className="p-3.5 font-semibold">ایمیل</th>
                  <th className="p-3.5 font-semibold">شماره تماس</th>
                  <th className="p-3.5 font-semibold">نقش</th>
                  <th className="p-3.5 font-semibold">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredUsers.map((u) => (
                  <tr
                    key={u.id}
                    className="hover:bg-gray-50/70 transition text-[13px] sm:text-[14px] text-gray-800"
                  >
                    <td className="p-3.5 font-semibold">
                      {u.firstName} {u.lastName}
                    </td>
                    <td className="p-3.5 text-gray-600">{u.email}</td>
                    <td className="p-3.5 text-gray-500">{u.phone || "-"}</td>
                    <td className="p-3.5">
                      <span
                        className={`rounded-full px-3 py-1 text-[12px] font-medium ${
                          u.role === "admin"
                            ? "bg-black text-white"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {u.role === "admin" ? "ادمین" : "مشتری"}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <button
                        type="button"
                        disabled={updatingRole}
                        onClick={() => setPendingRoleUser(u)}
                        className="rounded-xl border border-gray-300 bg-white px-3.5 py-1.5 text-[12px] font-medium text-gray-800 hover:bg-black hover:text-white hover:border-black disabled:opacity-50 transition cursor-pointer"
                      >
                        {u.role === "admin" ? "تغییر به مشتری" : "ارتقا به ادمین"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmModal
        open={Boolean(pendingRoleUser)}
        title="تایید تغییر نقش کاربر"
        description={
          pendingRoleUser
            ? `آیا مطمئن هستید که می‌خواهید نقش «${pendingRoleUser.firstName} ${pendingRoleUser.lastName}» را به «${pendingRoleUser.role === "admin" ? "مشتری" : "ادمین"}» تغییر دهید؟`
            : ""
        }
        confirmLabel="تایید تغییر نقش"
        variant={pendingRoleUser?.role === "admin" ? "danger" : "default"}
        loading={updatingRole}
        onConfirm={handleConfirmRoleToggle}
        onCancel={() => setPendingRoleUser(null)}
      />
    </div>
  );
};

export default UserManagementPage;
