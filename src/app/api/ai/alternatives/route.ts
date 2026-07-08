import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { getAIHealthyAlternatives } from "@/lib/gemini";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { foodName } = body;

    if (!foodName || foodName.trim() === "") {
      return NextResponse.json({ error: "Food name is required" }, { status: 400 });
    }

    const alternative = await getAIHealthyAlternatives(foodName);
    return NextResponse.json(alternative);
  } catch (error) {
    console.error("AI alternatives API error:", error);
    return NextResponse.json({ error: "Failed to generate alternative" }, { status: 500 });
  }
}
