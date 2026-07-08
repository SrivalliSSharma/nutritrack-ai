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

  try {
    const favorites = await prisma.favoriteRecipe.findMany({
      where: { userId },
      include: { recipe: true },
      orderBy: { createdAt: "desc" },
    });

    // Map to return the original format
    return NextResponse.json(favorites.map((f) => ({
      ...f.recipe,
      id: f.recipe.edamamId // return edamamId as standard ID for recipe components
    })));
  } catch (error) {
    console.error("Favorites fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch favorites" }, { status: 500 });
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
    const {
      id: edamamId,
      label,
      image,
      url,
      calories,
      protein,
      fat,
      carbs,
      fiber,
      sugar,
      sodium,
      ingredients,
      healthLabels,
      cuisineType,
      mealType,
      totalTime,
    } = body;

    if (!edamamId || !label) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Find or create the Recipe record
    let recipe = await prisma.recipe.findUnique({
      where: { edamamId },
    });

    if (!recipe) {
      recipe = await prisma.recipe.create({
        data: {
          edamamId,
          label,
          image: image || "",
          url: url || "",
          calories: Number(calories) || 0,
          protein: Number(protein) || 0,
          fat: Number(fat) || 0,
          carbs: Number(carbs) || 0,
          fiber: fiber !== undefined ? Number(fiber) : null,
          sugar: sugar !== undefined ? Number(sugar) : null,
          sodium: sodium !== undefined ? Number(sodium) : null,
          ingredients: ingredients || [],
          healthLabels: healthLabels || [],
          cuisineType: cuisineType || [],
          mealType: mealType || [],
          totalTime: totalTime !== undefined ? Number(totalTime) : null,
        },
      });
    }

    // Link in FavoriteRecipe model
    const favorite = await prisma.favoriteRecipe.upsert({
      where: {
        userId_recipeId: {
          userId,
          recipeId: recipe.id,
        },
      },
      create: {
        userId,
        recipeId: recipe.id,
      },
      update: {},
    });

    return NextResponse.json({ success: true, favorite });
  } catch (error) {
    console.error("Favorite add error:", error);
    return NextResponse.json({ error: "Failed to add favorite" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;

  try {
    const { searchParams } = new URL(req.url);
    const edamamId = searchParams.get("edamamId");

    if (!edamamId) {
      return NextResponse.json({ error: "edamamId is required" }, { status: 400 });
    }

    const recipe = await prisma.recipe.findUnique({
      where: { edamamId },
    });

    if (!recipe) {
      return NextResponse.json({ error: "Recipe not found" }, { status: 404 });
    }

    await prisma.favoriteRecipe.deleteMany({
      where: {
        userId,
        recipeId: recipe.id,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Favorite delete error:", error);
    return NextResponse.json({ error: "Failed to remove favorite" }, { status: 500 });
  }
}
