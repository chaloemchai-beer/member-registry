"use client";

import { useRouter } from "next/navigation";

interface DeleteMemberButtonProps {
  id: number;
  name?: string;
}

export default function DeleteMemberButton({ id, name }: DeleteMemberButtonProps) {
  const router = useRouter();

  async function handleDelete() {
    const targetLabel = name ? `สมาชิก ${name}` : "สมาชิกนี้";
    if (!confirm(`ยืนยันการลบ ${targetLabel}?`)) return;

    try {
      const res = await fetch(`/api/members/${id}`, { method: "DELETE" });
      if (!res.ok) {
        throw new Error("Delete member failed");
      }

      router.push("/");
      router.refresh();
    } catch {
      alert("ไม่สามารถลบสมาชิกได้");
    }
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      className="inline-flex items-center gap-2 rounded-full bg-rose-500 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-rose-500/30 transition hover:bg-rose-600 focus:outline-none focus:ring-2 focus:ring-rose-300 focus:ring-offset-2"
    >
      ลบ{name ? ` ${name}` : ""}
    </button>
  );
}