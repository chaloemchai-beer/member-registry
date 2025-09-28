import Link from "next/link";
import DeleteMemberButton from "@/components/DeleteMemberButton";
import { prisma } from "@/lib/prisma";
import { calcAge } from "@/lib/age";
import type { Member } from "@prisma/client";

type MemberWithAge = Member & { age: number };

async function getMember(id: string): Promise<MemberWithAge | null> {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return null;
  }

  const member = await prisma.member.findUnique({ where: { id: numericId } });
  if (!member) {
    return null;
  }

  return {
    ...member,
    age: calcAge(member.birthDate),
  };
}

export default async function MemberDetailPage({ params }: { params: { id: string } }) {
  const member = await getMember(params.id);

  if (!member) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-4xl items-center justify-center px-4 py-12">
        <div className="w-full rounded-[32px] border border-rose-100 bg-white/80 p-10 text-center text-rose-500 shadow-xl">
          <h1 className="text-2xl font-semibold">ไม่พบข้อมูลสมาชิก</h1>
          <p className="mt-3 text-sm text-rose-400">
            ข้อมูลที่คุณค้นหาอาจถูกลบไปแล้วหรือไม่มีอยู่ในระบบ
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center justify-center rounded-full bg-rose-500 px-6 py-3 text-sm font-medium text-white shadow-lg shadow-rose-500/30 transition hover:bg-rose-600"
          >
            กลับไปหน้ารายชื่อ
          </Link>
        </div>
      </main>
    );
  }

  const fullName = `${member.prefix} ${member.firstName} ${member.lastName}`;
  const initials = `${member.firstName?.[0] ?? ""}${member.lastName?.[0] ?? ""}`.trim() || "สมาชิก";
  const birthDate = member.birthDate.toLocaleDateString("th-TH", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const updatedAt = member.updatedAt.toLocaleString("th-TH", {
    dateStyle: "long",
    timeStyle: "short",
  });
  const createdAt = member.createdAt.toLocaleString("th-TH", {
    dateStyle: "long",
    timeStyle: "short",
  });

  return (
    <main className="mx-auto max-w-5xl space-y-10 px-4 py-12">
      <section className="relative overflow-hidden rounded-[32px] border border-indigo-100 bg-gradient-to-br from-indigo-500 via-blue-500 to-blue-400 p-10 text-white shadow-2xl">
        <div
          className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.35),_transparent_60%)]"
          aria-hidden
        />
        <div className="relative grid gap-8 md:grid-cols-[1fr_auto] md:items-center">
          <div className="space-y-4">
            <h1 className="text-3xl font-bold leading-tight sm:text-4xl">{fullName}</h1>
            <p className="text-sm text-white/80">
              แก้ไขหรือลบข้อมูลสมาชิกได้จากปุ่มด้านขวา ข้อมูลทั้งหมดจะอัปเดตทันทีหลังทำรายการ
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={`/members/${member.id}/edit`}
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-sm font-semibold text-indigo-600 shadow-lg transition hover:scale-[1.02] hover:text-indigo-700"
              >
                แก้ไขข้อมูล
              </Link>
              <DeleteMemberButton id={member.id} name={fullName} />
            </div>
          </div>
          <div className="flex items-center justify-center">
            {member.profileImage ? (
              <img
                src={member.profileImage}
                alt={fullName}
                className="h-40 w-40 rounded-full border-4 border-white/40 object-cover shadow-2xl shadow-indigo-900/30"
              />
            ) : (
              <div className="flex h-40 w-40 items-center justify-center rounded-full border-4 border-white/40 bg-white/30 text-3xl font-semibold text-white shadow-2xl shadow-indigo-900/30">
                {initials}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[320px,1fr]">
        <div className="rounded-[28px] border border-slate-200 bg-white/80 p-6 text-slate-600 shadow-xl">
          <h2 className="text-lg font-semibold text-slate-800">ภาพรวม</h2>
          <p className="mt-1 text-sm text-slate-400">ข้อมูลพื้นฐานของสมาชิกคนนี้</p>
          <dl className="mt-6 space-y-4">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">อายุ</dt>
              <dd className="mt-1 text-2xl font-semibold text-indigo-600">{member.age} ปี</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">วันเกิด</dt>
              <dd className="mt-1 text-base font-medium text-slate-700">{birthDate}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">เวลาที่สร้างข้อมูล</dt>
              <dd className="mt-1 text-sm text-slate-500">{createdAt}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">อัปเดตล่าสุด</dt>
              <dd className="mt-1 text-sm text-slate-500">{updatedAt}</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-[28px] border border-slate-200 bg-white/90 p-6 shadow-xl">
          <h2 className="text-lg font-semibold text-slate-800">รายละเอียดเพิ่มเติม</h2>
          <p className="mt-1 text-sm text-slate-400">ข้อมูลที่บันทึกไว้ทั้งหมดจะแสดงในส่วนนี้</p>
          <dl className="mt-6 grid gap-x-6 gap-y-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">คำนำหน้า</dt>
              <dd className="mt-1 text-base font-medium text-slate-700">{member.prefix}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">ชื่อจริง</dt>
              <dd className="mt-1 text-base font-medium text-slate-700">{member.firstName}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">นามสกุล</dt>
              <dd className="mt-1 text-base font-medium text-slate-700">{member.lastName}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">วันเกิด</dt>
              <dd className="mt-1 text-base font-medium text-slate-700">{birthDate}</dd>
            </div>
          </dl>
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2 text-sm font-medium text-slate-600 shadow-sm transition hover:border-indigo-400 hover:text-indigo-600"
        >
          ← กลับไปหน้ารายชื่อ
        </Link>
        <Link
          href={`/members/${member.id}/edit`}
          className="inline-flex items-center gap-2 rounded-full bg-indigo-500 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:bg-indigo-600"
        >
          แก้ไขข้อมูลสมาชิก
        </Link>
      </div>
    </main>
  );
}