import { NextRequest, NextResponse } from "next/server";
import { searchRecipes } from "@/lib/edamam";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const isHistory = searchParams.get("history") === "true";
  const isPopular = searchParams.get("popular") === "true";

  // If requesting search history
  if (isHistory) {
    try {
      const history = await prisma.searchHistory.findMany({
        where: { userId: session.user.id },
        orderBy: { timestamp: "desc" },
        distinct: ["query"],
        take: 5,
      });
      return NextResponse.json(history.map(h => h.query));
    } catch (e) {
      return NextResponse.json({ error: "Failed to fetch history" }, { status: 500 });
    }
  }

  // If requesting popular search queries
  if (isPopular) {
    return NextResponse.json([
      "Avocado Toast",
      "Salmon",
      "Keto Chicken",
      "Chia Pudding",
      "Salad Bowls",
      "Protein Smoothie"
    ]);
  }

  const query = searchParams.get("q") || "";
  const filterString = searchParams.get("filters") || "";
  const healthFilters = filterString ? filterString.split(",") : [];

  // Store in search history if query is provided
  if (query.trim().length > 1) {
    try {
      await prisma.searchHistory.create({
        data: {
          userId: session.user.id,
          query: query.trim(),
        },
      });
    } catch (e) {
      console.error("Search history logging error:", e);
    }
  }

  try {
    const recipes = await searchRecipes(query, healthFilters);
    return NextResponse.json(recipes);
  } catch (error) {
    return NextResponse.json({ error: "Failed to search recipes" }, { status: 500 });
  }
}
