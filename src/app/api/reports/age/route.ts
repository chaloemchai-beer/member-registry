import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { calcAge } from "@/lib/age";

interface AgeBucket {
  age: number;
  count: number;
}

export async function GET() {
  const members = await prisma.member.findMany({
    select: { birthDate: true },
  });

  const bucketMap = new Map<number, number>();

  members.forEach(({ birthDate }: { birthDate: Date }) => {
    const age = calcAge(new Date(birthDate));
    if (Number.isNaN(age)) {
      return;
    }

    bucketMap.set(age, (bucketMap.get(age) ?? 0) + 1);
  });

  const buckets: AgeBucket[] = Array.from(bucketMap.entries())
    .map(([age, count]) => ({ age, count }))
    .sort((a, b) => a.age - b.age);

  return NextResponse.json({ buckets });
}