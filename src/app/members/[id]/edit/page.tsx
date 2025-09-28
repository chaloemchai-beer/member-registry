import Link from "next/link";
import DeleteMemberButton from "@/components/DeleteMemberButton";
import MemberForm, { type MemberPayload } from "@/components/MemberForm";
import { prisma } from "@/lib/prisma";
import type { Member } from "@prisma/client";

async function getMember(id: string): Promise<Member | null> {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return null;
  }

  return prisma.member.findUnique({ where: { id: numericId } });
}

export default async function EditMemberPage({ params }: { params: { id: string } }) {
  const member = await getMember(params.id);

  if (!member) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-4xl items-center justify-center px-4 py-12">
        <div className="w-full rounded-[32px] border border-rose-100 bg-white/80 p-10 text-center text-rose-500 shadow-xl">
          <h1 className="text-2xl font-semibold">ไม่พบข้อมูลสมาชิก</h1>
          <p className="mt-3 text-sm text-rose-400">
            ไม่สามารถแก้ไขข้อมูลได้เนื่องจากไม่พบสมาชิกในระบบ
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
  const initial: Partial<MemberPayload> = {
    prefix: member.prefix as MemberPayload["prefix"],
    firstName: member.firstName,
    lastName: member.lastName,
    birthDate: member.birthDate.toISOString().slice(0, 10),
    profileImage: member.profileImage ?? null,
  };

  return (
    <main className="mx-auto max-w-5xl space-y-10 px-4 py-12">
      <section className="relative overflow-hidden rounded-[32px] border border-purple-100 bg-gradient-to-br from-purple-500 via-fuchsia-500 to-rose-500 p-10 text-white shadow-2xl">
        <div
          className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.35),_transparent_60%)]"
          aria-hidden
        />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-4">
            <div>
              <h1 className="text-3xl font-bold leading-tight sm:text-4xl">แก้ไขข้อมูลสมาชิก</h1>
              <p className="mt-2 text-sm text-white/80">{fullName}</p>
            </div>
            <p className="text-sm text-white/75">
              ปรับปรุงข้อมูลสมาชิกและบันทึกเพื่อให้ข้อมูลในระบบเป็นปัจจุบันอยู่เสมอ
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={`/members/${member.id}`}
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-sm font-semibold text-purple-600 shadow-lg transition hover:scale-[1.02] hover:text-purple-700"
              >
                ดูรายละเอียดสมาชิก
              </Link>
              <DeleteMemberButton id={member.id} name={fullName} />
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-[32px] border border-slate-200 bg-white/90 p-8 shadow-xl">
        <div className="mb-6 space-y-2">
          <h2 className="text-lg font-semibold text-slate-800">ฟอร์มแก้ไขข้อมูล</h2>
          <p className="text-sm text-slate-500">
            ตรวจสอบข้อมูลและปรับแก้เฉพาะส่วนที่ต้องการ จากนั้นกดบันทึกการแก้ไข
          </p>
        </div>
        <MemberForm mode="edit" memberId={member.id} initial={initial} />
      </section>

      <div className="flex flex-wrap gap-3">
        <Link
          href={`/members/${member.id}`}
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2 text-sm font-medium text-slate-600 shadow-sm transition hover:border-purple-400 hover:text-purple-600"
        >
          ← ย้อนกลับไปหน้ารายละเอียด
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2 text-sm font-medium text-slate-600 shadow-sm transition hover:border-purple-400 hover:text-purple-600"
        >
          กลับไปหน้ารายชื่อ
        </Link>
      </div>
    </main>
  );
}