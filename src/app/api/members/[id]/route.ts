import { z } from "zod";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { calcAge } from "@/lib/age";
import type { Member } from "@prisma/client";

const PREFIX_OPTIONS = ["นาย", "นาง", "นางสาว"] as const;

type UpdatableFields = Pick<Member, "prefix" | "firstName" | "lastName" | "birthDate" | "profileImage">;

const IdSchema = z.object({ id: z.coerce.number().int().positive() });

const UpdateSchema = z.object({
  prefix: z.enum(PREFIX_OPTIONS).optional(),
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  birthDate: z.string().refine((value) => !Number.isNaN(Date.parse(value)), "Invalid date").optional(),
  profileImage: z.string().url().nullable().optional(),
});

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const { id } = IdSchema.parse({ id: params.id });
  const member = await prisma.member.findUnique({ where: { id } });

  if (!member) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ ...member, age: calcAge(new Date(member.birthDate)) });
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const { id } = IdSchema.parse({ id: params.id });
  const json = await req.json().catch(() => null);
  const parsed = UpdateSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const data: Partial<UpdatableFields> = { ...parsed.data };
  if (typeof data.birthDate === "string") {
    data.birthDate = new Date(data.birthDate);
  }

  const updated = await prisma.member.update({ where: { id }, data });
  return NextResponse.json({ ...updated, age: calcAge(new Date(updated.birthDate)) });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const { id } = IdSchema.parse({ id: params.id });
  await prisma.member.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}