import Link from "next/link";
import MemberChart from "@/components/MemberChart";
import MemberTable from "@/components/MemberTable";

export default function HomePage() {
  return (
    <main className="mx-auto min-h-screen max-w-6xl space-y-10 px-4 py-12">
      <section className="relative overflow-hidden rounded-[32px] border border-indigo-100 bg-gradient-to-br from-indigo-500 via-blue-500 to-blue-400 p-10 text-white shadow-2xl">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.35),_transparent_55%)]" aria-hidden />
        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3">
            <h1 className="text-3xl font-bold sm:text-4xl">ระบบบันทึกข้อมูลสมาชิก</h1>
          </div>
          <Link
            href="/members/new"
            className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-semibold text-indigo-600 shadow-lg transition hover:scale-[1.02] hover:text-indigo-700"
          >
            เพิ่มสมาชิกใหม่
          </Link>
        </div>
      </section>

      <section className="grid gap-8 grid-cols-1">
        <div>
          <MemberTable />
        </div>
        <div>
          <MemberChart />
        </div>
      </section>

    </main>
  );
}
