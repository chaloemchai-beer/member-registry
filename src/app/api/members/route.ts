import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { calcAge } from "@/lib/age";

const PREFIX_OPTIONS = ["นาย", "นาง", "นางสาว"] as const;

const MemberSchema = z.object({
  prefix: z.enum(PREFIX_OPTIONS),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  birthDate: z.string().refine((value) => !Number.isNaN(Date.parse(value)), "Invalid date"),
  profileImage: z.string().url().optional().nullable(),
});

type OrderBy = { updatedAt: "asc" | "desc" } | { firstName: "asc" | "desc" } | { lastName: "asc" | "desc" } | { birthDate: "asc" | "desc" };

function translateSort(sort?: string, order?: string): OrderBy {
  const direction = order === "asc" ? "asc" : "desc";
  if (sort === "age") {
    return { birthDate: direction === "asc" ? "desc" : "asc" };
  }
  if (sort === "firstName") {
    return { firstName: direction };
  }
  if (sort === "lastName") {
    return { lastName: direction };
  }
  return { updatedAt: direction };
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() || "";
  const sort = searchParams.get("sort") || "updatedAt";
  const order = searchParams.get("order") || "desc";
  const page = Math.max(1, Number(searchParams.get("page") || 1));
  const pageSize = Math.min(100, Math.max(1, Number(searchParams.get("pageSize") || 20)));

  const where = q
    ? {
        OR: [
          { firstName: { contains: q } },
          { lastName: { contains: q } },
          {
            AND: [
              { firstName: { contains: q.split(" ")[0] || "" } },
              { lastName: { contains: q.split(" ")[1] || "" } },
            ],
          },
        ],
      }
    : {};

  const orderBy = translateSort(sort, order);

  const [total, data] = await Promise.all([
    prisma.member.count({ where }),
    prisma.member.findMany({ where, orderBy, skip: (page - 1) * pageSize, take: pageSize }),
  ]);

  const items = data.map((member: { birthDate: string | number | Date; }) => ({
    ...member,
    age: calcAge(new Date(member.birthDate)),
  }));

  return NextResponse.json({ total, page, pageSize, items });
}

export async function POST(req: NextRequest) {
  const json = await req.json().catch(() => null);
  const parsed = MemberSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { prefix, firstName, lastName, birthDate, profileImage } = parsed.data;

  const created = await prisma.member.create({
    data: {
      prefix,
      firstName,
      lastName,
      birthDate: new Date(birthDate),
      profileImage: profileImage ?? null,
    },
  });

  return NextResponse.json({ ...created, age: calcAge(new Date(created.birthDate)) }, { status: 201 });
}