import Link from "next/link";
import MemberForm from "@/components/MemberForm";

export default function NewMemberPage() {
  return (
    <main className="mx-auto max-w-5xl space-y-10 px-4 py-12">
      <section className="relative overflow-hidden rounded-[32px] border border-emerald-100 bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-500 p-10 text-white shadow-2xl">
        <div
          className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.35),_transparent_60%)]"
          aria-hidden
        />
        <div className="relative space-y-4">
          <h1 className="text-3xl font-bold leading-tight sm:text-4xl">สร้างข้อมูลสมาชิกคนใหม่</h1>
          <p className="max-w-2xl text-sm text-white/80">
            กรอกข้อมูลสำคัญของสมาชิกเพื่อบันทึกเข้าสู่ระบบ คุณสามารถเพิ่มรูปโปรไฟล์เพื่อให้ง่ายต่อการจดจำได้เช่นกัน
          </p>
        </div>
      </section>

      <section className="rounded-[32px] border border-slate-200 bg-white/90 p-8 shadow-xl">
        <div className="mb-6 space-y-2">
          <h2 className="text-lg font-semibold text-slate-800">แบบฟอร์มเพิ่มสมาชิก</h2>
          <p className="text-sm text-slate-500">
            กรอกข้อมูลให้ครบถ้วนแล้วกดยืนยันเพื่อเพิ่มสมาชิกใหม่เข้าระบบ
          </p>
        </div>
        <MemberForm mode="create" />
      </section>

      <Link
        href="/"
        className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2 text-sm font-medium text-slate-600 shadow-sm transition hover:border-emerald-400 hover:text-emerald-600"
      >
        ← กลับไปหน้ารายชื่อ
      </Link>
    </main>
  );
}