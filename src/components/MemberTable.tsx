"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import SearchBar from "./SearchBar";

interface Member {
  id: number;
  prefix: string;
  firstName: string;
  lastName: string;
  birthDate: string;
  profileImage: string | null;
  updatedAt: string;
  age: number;
}

export default function MemberTable() {
  const [members, setMembers] = useState<Member[]>([]);
  const [query, setQuery] = useState("");
  const [order, setOrder] = useState<"asc" | "desc">("desc");
  const [loading, setLoading] = useState(false);

  const fetchMembers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/members?q=${encodeURIComponent(query)}&sort=age&order=${order}`,
        { cache: "no-store" }
      );
      const data = await res.json();
      setMembers(data.items || []);
    } catch (err) {
      console.error("Fetch members error", err);
    } finally {
      setLoading(false);
    }
  }, [order, query]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  const totalMembers = useMemo(() => members.length, [members]);

  return (
    <div className="rounded-3xl border border-slate-200 bg-white/80 p-6 shadow-lg backdrop-blur">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-slate-400">สมาชิกทั้งหมด</p>
          <h2 className="text-2xl font-semibold text-slate-800">
            {totalMembers.toLocaleString()} คน
          </h2>
        </div>
        <button
          onClick={() => setOrder(order === "asc" ? "desc" : "asc")}
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 shadow-sm transition hover:border-blue-400 hover:text-blue-600"
        >
          เรียงตามอายุ
          <span className="rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-500">
            {order === "asc" ? "น้อย → มาก" : "มาก → น้อย"}
          </span>
        </button>
      </div>

      <div className="pt-2">
        <SearchBar onSearch={(q) => setQuery(q)} />
      </div>


      {loading ? (
        <div className="space-y-3">
          {[...Array(5).keys()].map((key) => (
            <div
              key={key}
              className="h-12 animate-pulse rounded-xl bg-slate-100"
            />
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200">
          <table className="w-full border-collapse bg-white text-sm">
            <thead className="bg-slate-50 text-left text-slate-500">
              <tr>
                <th className="px-4 py-3">รูป</th>
                <th className="px-4 py-3">ชื่อ-นามสกุล</th>
                <th className="px-4 py-3">วันเกิด</th>
                <th className="px-4 py-3 text-center">อายุ</th>
                <th className="px-4 py-3">อัปเดตล่าสุด</th>
                <th className="px-4 py-3 text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {members.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-slate-400">
                    ไม่พบข้อมูลสมาชิก
                  </td>
                </tr>
              ) : (
                members.map((member) => (
                  <tr
                    key={member.id}
                    className="border-t border-slate-100 transition hover:bg-slate-50"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center">
                        {member.profileImage ? (
                          <img
                            src={member.profileImage}
                            alt="profile"
                            className="h-12 w-12 rounded-full object-cover shadow-sm"
                          />
                        ) : (
                          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                            ไม่มีรูป
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-700">
                      {member.prefix} {member.firstName} {member.lastName}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {new Date(member.birthDate).toLocaleDateString("th-TH")}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="inline-flex min-w-[48px] items-center justify-center rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-600">
                        {member.age} ปี
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {new Date(member.updatedAt).toLocaleString("th-TH")}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Link
                        href={`/members/${member.id}`}
                        className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-600 transition hover:bg-blue-100"
                      >
                        ดูรายละเอียด
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}