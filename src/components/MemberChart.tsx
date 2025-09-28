"use client";

import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface AgeBucket {
  age: number;
  count: number;
}

const fetchErrorMessage = "ไม่สามารถโหลดข้อมูลอายุได้";
const unknownErrorMessage = "เกิดข้อผิดพลาดไม่ทราบสาเหตุ";

export default function MemberChart() {
  const [data, setData] = useState<AgeBucket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        setLoading(true);
        const res = await fetch("/api/reports/age", {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!res.ok) {
          throw new Error(fetchErrorMessage);
        }

        const json = (await res.json()) as { buckets?: AgeBucket[] };
        setData(Array.isArray(json.buckets) ? json.buckets : []);
        setError(null);
      } catch (err) {
        if ((err as { name?: string } | undefined)?.name === "AbortError") {
          return;
        }
        const message = err instanceof Error ? err.message : unknownErrorMessage;
        setError(message || unknownErrorMessage);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();

    return () => controller.abort();
  }, []);

  const hasData = data.length > 0;
  const total = data.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="relative overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-6 shadow-lg">
      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-indigo-100/60 to-transparent" aria-hidden />
      <div className="relative flex items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-indigo-400">สถิติสมาชิก</p>
          <h3 className="text-2xl font-semibold text-slate-800">จำนวนสมาชิกตามช่วงอายุ</h3>
          {!loading && hasData && (
            <p className="text-sm text-slate-500">รวมทั้งหมด {total.toLocaleString()} คน</p>
          )}
        </div>
      </div>

      <div className="relative mt-6 h-80">
        {loading && (
          <div className="flex h-full flex-col justify-between">
            {[...Array(6).keys()].map((key) => (
              <div
                key={key}
                className="mx-4 h-8 animate-pulse rounded-2xl bg-white/60"
              />
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="flex h-full items-center justify-center rounded-2xl border border-red-100 bg-white/80 text-red-500">
            {error}
          </div>
        )}

        {!loading && !error && !hasData && (
          <div className="flex h-full items-center justify-center rounded-2xl border border-slate-100 bg-white/70 text-slate-400">
            ยังไม่มีข้อมูลเพียงพอสำหรับสร้างกราฟ
          </div>
        )}

        {!loading && !error && hasData && (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 20, right: 16, left: 10, bottom: 16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E0E7FF" />
              <XAxis
                dataKey="age"
                tick={{ fill: "#6366F1", fontSize: 12 }}
                label={{ value: "อายุ (ปี)", position: "insideBottom", offset: -6, fill: "#4338CA" }}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: "#4338CA", fontSize: 12 }}
                label={{ value: "จำนวนสมาชิก", angle: -90, position: "insideLeft", fill: "#4338CA" }}
              />
              <Tooltip
                cursor={{ fill: "rgba(99, 102, 241, 0.1)" }}
                contentStyle={{ borderRadius: 16, border: "none", boxShadow: "0 10px 25px rgba(79, 70, 229, 0.15)" }}
                formatter={(value: number) => [`${value.toLocaleString()} คน`, "จำนวน"]}
                labelFormatter={(label) => `อายุ ${label} ปี`}
              />
              <Bar dataKey="count" radius={[12, 12, 0, 0]} fill="url(#colorAge)" />
              <defs>
                <linearGradient id="colorAge" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#6366F1" stopOpacity={0.9} />
                  <stop offset="95%" stopColor="#A855F7" stopOpacity={0.7} />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}