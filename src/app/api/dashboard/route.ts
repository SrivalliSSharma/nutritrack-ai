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
  const dateStr = searchParams.get("date");
  const targetDate = dateStr ? new Date(dateStr) : new Date();

  // Range of target date
  const startOfToday = new Date(targetDate);
  startOfToday.setHours(0, 0, 0, 0);
  const endOfToday = new Date(targetDate);
  endOfToday.setHours(23, 59, 59, 999);

  try {
    // 1. Profile information
    let profile = await prisma.profile.findUnique({
      where: { userId },
    });

    if (!profile) {
      profile = await prisma.profile.create({
        data: {
          userId,
          dailyCaloriesGoal: 2000,
          dailyProteinGoal: 130,
          dailyCarbsGoal: 250,
          dailyFatGoal: 70,
          dailyWaterGoal: 2500,
          activityLevel: "SEDENTARY",
        },
      });
    }

    // 2. Logging summary for today
    const mealsToday = await prisma.mealLog.findMany({
      where: {
        userId,
        date: { gte: startOfToday, lte: endOfToday },
      },
    });

    const waterToday = await prisma.waterLog.findMany({
      where: {
        userId,
        date: { gte: startOfToday, lte: endOfToday },
      },
    });

    const loggedCalories = mealsToday.reduce((sum, m) => sum + m.calories, 0);
    const loggedProtein = mealsToday.reduce((sum, m) => sum + m.protein, 0);
    const loggedCarbs = mealsToday.reduce((sum, m) => sum + m.carbs, 0);
    const loggedFat = mealsToday.reduce((sum, m) => sum + m.fat, 0);
    const loggedWater = waterToday.reduce((sum, w) => sum + w.amount, 0);

    // 3. Weekly Trends
    const sevenDaysAgo = new Date(startOfToday);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

    const weeklyMeals = await prisma.mealLog.findMany({
      where: {
        userId,
        date: { gte: sevenDaysAgo, lte: endOfToday },
      },
    });

    const weeklyWater = await prisma.waterLog.findMany({
      where: {
        userId,
        date: { gte: sevenDaysAgo, lte: endOfToday },
      },
    });

    const weeklyWeight = await prisma.weightLog.findMany({
      where: {
        userId,
        date: { gte: sevenDaysAgo, lte: endOfToday },
      },
      orderBy: { date: "asc" },
    });

    // Generate daily buckets
    const trendData = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(sevenDaysAgo);
      d.setDate(d.getDate() + i);
      
      const dayStart = new Date(d);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(d);
      dayEnd.setHours(23, 59, 59, 999);

      const dayMeals = weeklyMeals.filter((m) => m.date >= dayStart && m.date <= dayEnd);
      const dayWater = weeklyWater.filter((w) => w.date >= dayStart && w.date <= dayEnd);
      const dayWeight = weeklyWeight.find((w) => w.date >= dayStart && w.date <= dayEnd) || 
                         (weeklyWeight.length > 0 ? weeklyWeight[weeklyWeight.length - 1] : null);

      trendData.push({
        date: d.toLocaleDateString("en-US", { weekday: "short" }),
        fullDate: d.toISOString().split("T")[0],
        calories: Math.round(dayMeals.reduce((sum, m) => sum + m.calories, 0)),
        protein: Math.round(dayMeals.reduce((sum, m) => sum + m.protein, 0)),
        carbs: Math.round(dayMeals.reduce((sum, m) => sum + m.carbs, 0)),
        fat: Math.round(dayMeals.reduce((sum, m) => sum + m.fat, 0)),
        water: dayWater.reduce((sum, w) => sum + w.amount, 0),
        weight: dayWeight ? dayWeight.weight : (profile.currentWeight || 70),
      });
    }

    // 4. Analytics: Top Food Logs
    const foodMap: Record<string, { count: number; calories: number; protein: number; fat: number; carbs: number }> = {};
    const allMeals = await prisma.mealLog.findMany({
      where: { userId },
      take: 100,
    });

    allMeals.forEach((m) => {
      const name = m.name.trim();
      if (!foodMap[name]) {
        foodMap[name] = { count: 0, calories: 0, protein: 0, fat: 0, carbs: 0 };
      }
      foodMap[name].count += m.quantity;
      foodMap[name].calories += m.calories;
      foodMap[name].protein += m.protein;
      foodMap[name].fat += m.fat;
      foodMap[name].carbs += m.carbs;
    });

    const topFoods = Object.entries(foodMap)
      .map(([name, stats]) => ({
        name,
        count: Math.round(stats.count * 10) / 10,
        calories: Math.round(stats.calories / stats.count),
        protein: Math.round(stats.protein / stats.count),
        carbs: Math.round(stats.carbs / stats.count),
        fat: Math.round(stats.fat / stats.count),
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // 5. Streak calculation
    let streak = 0;
    let checkDate = new Date();
    checkDate.setHours(0, 0, 0, 0);

    // Give it a safety max of 30 checks
    for (let c = 0; c < 30; c++) {
      const dayStart = new Date(checkDate);
      const dayEnd = new Date(checkDate);
      dayEnd.setHours(23, 59, 59, 999);

      const log = await prisma.mealLog.findFirst({
        where: {
          userId,
          date: { gte: dayStart, lte: dayEnd },
        },
      });

      if (log) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        // If checked date is today and no logs, check yesterday before stopping
        if (c === 0) {
          const yesterdayStart = new Date();
          yesterdayStart.setDate(yesterdayStart.getDate() - 1);
          yesterdayStart.setHours(0, 0, 0, 0);
          const yesterdayEnd = new Date();
          yesterdayEnd.setDate(yesterdayEnd.getDate() - 1);
          yesterdayEnd.setHours(23, 59, 59, 999);

          const logYesterday = await prisma.mealLog.findFirst({
            where: {
              userId,
              date: { gte: yesterdayStart, lte: yesterdayEnd },
            },
          });

          if (logYesterday) {
            streak = 1;
            checkDate = yesterdayStart;
            checkDate.setDate(checkDate.getDate() - 1);
            continue;
          }
        }
        break;
      }
    }

    return NextResponse.json({
      profile: {
        dailyCaloriesGoal: profile.dailyCaloriesGoal,
        dailyProteinGoal: profile.dailyProteinGoal,
        dailyCarbsGoal: profile.dailyCarbsGoal,
        dailyFatGoal: profile.dailyFatGoal,
        dailyWaterGoal: profile.dailyWaterGoal,
        height: profile.height,
        currentWeight: profile.currentWeight,
        targetWeight: profile.targetWeight,
        activityLevel: profile.activityLevel,
        gender: profile.gender,
        age: profile.age,
      },
      summary: {
        calories: Math.round(loggedCalories),
        protein: Math.round(loggedProtein),
        carbs: Math.round(loggedCarbs),
        fat: Math.round(loggedFat),
        water: loggedWater,
        mealsCount: mealsToday.length,
      },
      streak: streak === 0 ? 1 : streak, // Default to a welcoming 1 day streak
      trendData,
      topFoods,
    });
  } catch (error) {
    console.error("Dashboard analytics route error:", error);
    return NextResponse.json({ error: "Failed to compile dashboard metrics" }, { status: 500 });
  }
}
