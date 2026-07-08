import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { getAIMealSuggestions } from "@/lib/gemini";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { dailyCaloriesGoal, caloriesConsumedToday, caloriesRemaining, fitnessGoal } = body;

    const suggestions = await getAIMealSuggestions(
      Number(dailyCaloriesGoal) || 2000,
      Number(caloriesConsumedToday) || 0,
      Number(caloriesRemaining) || 2000,
      fitnessGoal || "MAINTAIN"
    );

    return NextResponse.json(suggestions);
  } catch (error) {
    console.error("AI suggestions API error:", error);
    return NextResponse.json({ error: "Failed to generate suggestions" }, { status: 500 });
  }
}
