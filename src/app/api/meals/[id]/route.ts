import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;
  const { id } = await params;
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type"); // "water" or "meal"

  try {
    if (type === "water") {
      const log = await prisma.waterLog.findFirst({
        where: { id, userId },
      });
      if (!log) {
        return NextResponse.json({ error: "Water log not found" }, { status: 404 });
      }
      await prisma.waterLog.delete({ where: { id } });
      return NextResponse.json({ success: true });
    }

    const log = await prisma.mealLog.findFirst({
      where: { id, userId },
    });
    if (!log) {
      return NextResponse.json({ error: "Meal log not found" }, { status: 404 });
    }
    await prisma.mealLog.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete log error:", error);
    return NextResponse.json({ error: "Failed to delete log" }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;
  const { id } = await params;

  try {
    const body = await req.json();
    const log = await prisma.mealLog.findFirst({
      where: { id, userId },
    });

    if (!log) {
      return NextResponse.json({ error: "Meal log not found" }, { status: 404 });
    }

    const q = Number(body.quantity) || log.quantity;

    const updated = await prisma.mealLog.update({
      where: { id },
      data: {
        name: body.name || log.name,
        mealType: body.mealType || log.mealType,
        quantity: q,
        calories: body.calories !== undefined ? Number(body.calories) * q : log.calories,
        protein: body.protein !== undefined ? Number(body.protein) * q : log.protein,
        carbs: body.carbs !== undefined ? Number(body.carbs) * q : log.carbs,
        fat: body.fat !== undefined ? Number(body.fat) * q : log.fat,
        notes: body.notes !== undefined ? body.notes : log.notes,
        date: body.date ? new Date(body.date) : log.date,
      },
    });

    return NextResponse.json({ success: true, log: updated });
  } catch (error) {
    console.error("Update log error:", error);
    return NextResponse.json({ error: "Failed to update log" }, { status: 500 });
  }
}
