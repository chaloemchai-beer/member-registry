"use client";

import { useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";

export type MemberPayload = {
  prefix: "นาย" | "นาง" | "นางสาว";
  firstName: string;
  lastName: string;
  birthDate: string; // YYYY-MM-DD
  profileImage?: string | null;
};

interface MemberFormProps {
  mode?: "create" | "edit";
  memberId?: number;
  initial?: Partial<MemberPayload>;
}

const PREFIXES = ["นาย", "นาง", "นางสาว"] as const;
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

function calcAgeFromStr(birthDate?: string) {
  if (!birthDate) return "-";
  const date = new Date(birthDate);
  if (Number.isNaN(date.getTime())) return "-";
  const now = new Date();
  let age = now.getFullYear() - date.getFullYear();
  const month = now.getMonth() - date.getMonth();
  if (month < 0 || (month === 0 && now.getDate() < date.getDate())) age--;
  return String(age);
}

export default function MemberForm({ mode = "create", memberId, initial = {} }: MemberFormProps) {
  const router = useRouter();

  const [prefix, setPrefix] = useState<MemberPayload["prefix"]>((initial.prefix as MemberPayload["prefix"]) || "นาย");
  const [firstName, setFirstName] = useState(initial.firstName || "");
  const [lastName, setLastName] = useState(initial.lastName || "");
  const [birthDate, setBirthDate] = useState(initial.birthDate || "");
  const [currentImage, setCurrentImage] = useState<string | null>(initial.profileImage ?? null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedPreview, setSelectedPreview] = useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (mode === "edit" && memberId && !initial.firstName) {
      (async () => {
        const res = await fetch(`/api/members/${memberId}`, { cache: "no-store" });
        if (!res.ok) return;
        const member = await res.json();
        setPrefix(member.prefix);
        setFirstName(member.firstName);
        setLastName(member.lastName);
        setBirthDate(member.birthDate.substring(0, 10));
        setCurrentImage(member.profileImage ?? null);
        setSelectedFile(null);
        setSelectedPreview(null);
      })();
    }
  }, [mode, memberId, initial]);

  useEffect(() => {
    if (!selectedFile) {
      setSelectedPreview(null);
      return;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    setSelectedPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  const previewUrl = selectedPreview ?? currentImage;
  const age = useMemo(() => calcAgeFromStr(birthDate), [birthDate]);
  const actionLabel = mode === "edit" ? "บันทึกการแก้ไข" : "เพิ่มสมาชิก";
  const submittingLabel = mode === "edit" ? "กำลังบันทึก..." : "กำลังเพิ่ม...";

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_FILE_SIZE) {
      setFileError("ไฟล์ต้องมีขนาดไม่เกิน 5MB");
      setSelectedFile(null);
      return;
    }
    setFileError(null);
    setSelectedFile(file);
  }

  function handleRemoveImage() {
    setSelectedFile(null);
    setCurrentImage(null);
    if (selectedPreview) {
      URL.revokeObjectURL(selectedPreview);
      setSelectedPreview(null);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!firstName.trim() || !lastName.trim()) {
      setError("กรุณากรอกชื่อและนามสกุลให้ครบถ้วน");
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) {
      setError("กรุณาระบุวันเกิดในรูปแบบ YYYY-MM-DD");
      return;
    }

    if (fileError) {
      setError(fileError);
      return;
    }

    setSubmitting(true);

    try {
      let profileImageUrl = currentImage;

      if (selectedFile) {
        const formData = new FormData();
        formData.append("file", selectedFile);
        const uploadResponse = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        if (!uploadResponse.ok) {
          const data = await uploadResponse.json().catch(() => null);
          throw new Error(data?.error || "อัปโหลดรูปภาพไม่สำเร็จ");
        }

        const { url } = await uploadResponse.json();
        profileImageUrl = url;
      }

      const payload: MemberPayload = {
        prefix,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        birthDate,
        profileImage: profileImageUrl ?? null,
      };

      const url = mode === "edit" && memberId ? `/api/members/${memberId}` : "/api/members";
      const method = mode === "edit" && memberId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "ไม่สามารถบันทึกข้อมูลสมาชิกได้");
      }

      if (mode === "edit" && memberId) {
        router.push(`/members/${memberId}`);
      } else {
        router.push(`/members/${data.id}`);
      }
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "เกิดข้อผิดพลาดไม่ทราบสาเหตุ");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-600">คำนำหน้า</label>
          <div className="relative">
            <select
              value={prefix}
              onChange={(event) => setPrefix(event.target.value as MemberPayload["prefix"])}
              className="w-full appearance-none rounded-xl border border-slate-200 bg-white/70 px-4 py-3 pr-10 text-sm text-slate-700 shadow-sm transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            >
              {PREFIXES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-slate-400">
              ▾
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-600">ชื่อ</label>
          <input
            value={firstName}
            onChange={(event) => setFirstName(event.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white/70 px-4 py-3 text-sm text-slate-700 shadow-sm transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            placeholder="กรอกชื่อ"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-600">นามสกุล</label>
          <input
            value={lastName}
            onChange={(event) => setLastName(event.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white/70 px-4 py-3 text-sm text-slate-700 shadow-sm transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            placeholder="กรอกนามสกุล"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-600">วันเกิด</label>
          <input
            type="date"
            value={birthDate}
            onChange={(event) => setBirthDate(event.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white/70 px-4 py-3 text-sm text-slate-700 shadow-sm transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
          <p className="text-xs text-slate-400">
            อายุโดยประมาณ: <span className="font-semibold text-indigo-600">{age}</span> ปี
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-start">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-600">รูปโปรไฟล์</label>
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 p-4 text-sm text-slate-500 shadow-sm">
            <p>อัปโหลดไฟล์รูปด้วยนามสกุล JPG หรือ PNG ขนาดไม่เกิน 5MB</p>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="mt-3 block w-full text-sm text-slate-600"
            />
            {fileError && <p className="mt-2 text-xs text-rose-500">{fileError}</p>}
            {previewUrl && (
              <button
                type="button"
                onClick={handleRemoveImage}
                className="mt-3 inline-flex items-center gap-2 text-sm text-rose-500 hover:text-rose-600"
              >
                ลบรูปภาพ
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col items-center justify-center gap-3">
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="preview"
              className="h-28 w-28 rounded-full border-4 border-white/80 object-cover shadow-lg"
            />
          ) : (
            <div className="flex h-28 w-28 items-center justify-center rounded-full border-4 border-dashed border-slate-200 bg-white text-xs text-slate-400">
              ไม่มีรูป
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-600">
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-full bg-indigo-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {submitting ? submittingLabel : actionLabel}
        </button>
        {mode === "edit" && (
          <button
            type="button"
            onClick={() => {
              setPrefix((initial.prefix as MemberPayload["prefix"]) || "นาย");
              setFirstName(initial.firstName || "");
              setLastName(initial.lastName || "");
              setBirthDate(initial.birthDate || "");
              setCurrentImage(initial.profileImage ?? null);
              setSelectedFile(null);
              setSelectedPreview(null);
              setError(null);
              setFileError(null);
            }}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-medium text-slate-600 shadow-sm transition hover:border-indigo-300 hover:text-indigo-600"
          >
            รีเซ็ตตามค่าดั้งเดิม
          </button>
        )}
      </div>
    </form>
  );
}