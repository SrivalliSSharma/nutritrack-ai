import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;
  const { searchParams } = new URL(req.url);
  const dateStr = searchParams.get("date"); // Format YYYY-MM-DD
  const targetDate = dateStr ? new Date(dateStr) : new Date();

  const startOfDay = new Date(targetDate);
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date(targetDate);
  endOfDay.setHours(23, 59, 59, 999);

  try {
    const meals = await prisma.mealLog.findMany({
      where: {
        userId,
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const water = await prisma.waterLog.findMany({
      where: {
        userId,
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({ meals, water });
  } catch (error) {
    console.error("Meals fetching error:", error);
    return NextResponse.json({ error: "Failed to fetch logs" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;

  try {
    const body = await req.json();

    // Check if it is a water log or quick water log
    if (body.quickWater !== undefined || body.amount !== undefined) {
      const amount = body.quickWater !== undefined ? Number(body.quickWater) : Number(body.amount);
      const date = body.date ? new Date(body.date) : new Date();

      const waterLog = await prisma.waterLog.create({
        data: {
          userId,
          amount,
          date,
        },
      });

      // Hydration goal achievement check
      const profile = await prisma.profile.findUnique({ where: { userId } });
      if (profile) {
        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);

        const totalWaterToday = await prisma.waterLog.aggregate({
          where: {
            userId,
            date: { gte: startOfDay, lte: endOfDay },
          },
          _sum: { amount: true },
        });

        const currentTotal = totalWaterToday._sum.amount || 0;
        const previousTotal = currentTotal - amount;

        if (currentTotal >= profile.dailyWaterGoal && previousTotal < profile.dailyWaterGoal) {
          // Trigger notification
          await prisma.notification.create({
            data: {
              userId,
              message: `Hydration Goal Completed! You logged ${currentTotal}ml of water, reaching your target of ${profile.dailyWaterGoal}ml.`,
              type: "GOAL_ACHIEVED",
            },
          });
        }
      }

      return NextResponse.json({ success: true, log: waterLog, type: "water" });
    }

    // Otherwise it is a meal log
    const { name, mealType, quantity, calories, protein, carbs, fat, notes, date } = body;

    if (!name || !mealType || !date) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const q = Number(quantity) || 1;

    const mealLog = await prisma.mealLog.create({
      data: {
        userId,
        name,
        mealType,
        quantity: q,
        calories: Number(calories) * q,
        protein: Number(protein) * q,
        carbs: Number(carbs) * q,
        fat: Number(fat) * q,
        notes: notes || "",
        date: new Date(date),
      },
    });

    // Check calories goal completion
    const profile = await prisma.profile.findUnique({ where: { userId } });
    if (profile) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      const totalCaloriesToday = await prisma.mealLog.aggregate({
        where: {
          userId,
          date: { gte: startOfDay, lte: endOfDay },
        },
        _sum: { calories: true },
      });

      const currentTotal = totalCaloriesToday._sum.calories || 0;
      const previousTotal = currentTotal - mealLog.calories;

      if (currentTotal >= profile.dailyCaloriesGoal && previousTotal < profile.dailyCaloriesGoal) {
        await prisma.notification.create({
          data: {
            userId,
            message: `Calorie Goal Achieved! You consumed ${Math.round(currentTotal)} kcal of your ${profile.dailyCaloriesGoal} kcal target today.`,
            type: "GOAL_ACHIEVED",
          },
        });
      }
    }

    return NextResponse.json({ success: true, log: mealLog, type: "meal" });
  } catch (error) {
    console.error("Meal logging error:", error);
    return NextResponse.json({ error: "Failed to log meal" }, { status: 500 });
  }
}
