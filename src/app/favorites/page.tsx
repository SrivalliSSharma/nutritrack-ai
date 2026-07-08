"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import {
  Heart,
  Clock,
  PlusCircle,
  Loader2,
  Bookmark,
  Search,
  BookOpen
} from "lucide-react";

interface Recipe {
  id: string; // edamamId
  label: string;
  image: string;
  url: string;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  fiber?: number;
  sugar?: number;
  sodium?: number;
  ingredients: string[];
  healthLabels: string[];
  cuisineType: string[];
  mealType: string[];
  totalTime: number;
}

export default function FavoritesPage() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);

  const loadFavorites = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/favorites");
      if (res.ok) {
        const data = await res.json();
        setRecipes(data);
      } else {
        toast.error("Failed to load favorite recipes");
      }
    } catch (e) {
      toast.error("Error loading favorites");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFavorites();
  }, []);

  const removeFavorite = async (recipeId: string) => {
    try {
      const res = await fetch(`/api/favorites?edamamId=${recipeId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setRecipes((prev) => prev.filter((r) => r.id !== recipeId));
        toast.success("Removed from Favorites");
      } else {
        toast.error("Failed to remove recipe");
      }
    } catch (error) {
      toast.error("Network error removing favorite");
    }
  };

  return (
    <DashboardLayout>
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight">Saved Favorites</h2>
        <p className="text-xs text-muted-foreground font-medium">Quick access to your curated and favorited recipe list.</p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground font-medium animate-pulse">Loading saved recipes...</p>
        </div>
      ) : recipes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center text-xs text-muted-foreground border border-dashed border-border/30 rounded-2xl bg-card/45 p-6 max-w-lg mx-auto">
          <Heart className="h-10 w-10 mb-2 stroke-1 text-rose-500/40" />
          <p className="font-semibold text-foreground text-sm">No saved recipes</p>
          <p className="mt-1 mb-4">When searching recipes, click the heart icon on any card to save it here.</p>
          <Link href="/recipes">
            <Button size="sm" className="rounded-xl px-5 text-xs gap-1">
              <Search className="h-3.5 w-3.5 text-slate-950" /> Search Recipes
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recipes.map((item) => (
            <Card key={item.id} className="flex flex-col h-full group overflow-hidden hover:border-primary/20 transition-all duration-300">
              <div className="relative h-44 w-full overflow-hidden shrink-0 bg-secondary">
                <img
                  src={item.image || "https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=600"}
                  alt={item.label}
                  className="h-full w-full object-cover"
                />
                {/* Heart button to unfavorite */}
                <button
                  onClick={() => removeFavorite(item.id)}
                  className="absolute top-3 right-3 p-1.5 bg-black/40 backdrop-blur-md rounded-full text-white hover:bg-black/60 transition-colors shadow"
                  title="Remove from favorites"
                >
                  <Heart className="h-4.5 w-4.5 text-rose-500 fill-current" />
                </button>
                {/* Calories badge */}
                <div className="absolute bottom-3 left-3 px-2.5 py-1 bg-black/50 backdrop-blur-md text-white font-extrabold rounded-lg text-[10px]">
                  {item.calories} kcal / serving
                </div>
              </div>

              <CardContent className="p-4 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[10px] text-muted-foreground font-bold">
                    <span className="uppercase text-primary tracking-wide">
                      {item.cuisineType?.[0] || "World"} • {item.mealType?.[0]?.split("/")?.[0] || "Meal"}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {item.totalTime || 20}m
                    </span>
                  </div>

                  <Link
                    href={`/recipes/${item.id}`}
                    className="block font-bold text-foreground text-sm hover:text-primary transition-colors line-clamp-1 cursor-pointer"
                  >
                    {item.label}
                  </Link>

                  {/* Macros stats */}
                  <div className="grid grid-cols-3 gap-1.5 text-center text-[10px] bg-secondary/35 py-1.5 px-2 rounded-lg border border-border/10">
                    <div>
                      <span className="text-slate-400 block mb-0.5">Protein</span>
                      <strong className="text-emerald-500">{item.protein}g</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block mb-0.5">Carbs</span>
                      <strong className="text-cyan-500">{item.carbs}g</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block mb-0.5">Fat</span>
                      <strong className="text-violet-500">{item.fat}g</strong>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-4 pt-3 border-t border-border/10">
                  <Link href={`/recipes/${item.id}`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full text-xs h-8 rounded-lg">
                      View Details
                    </Button>
                  </Link>
                  <Button
                    onClick={() => removeFavorite(item.id)}
                    variant="ghost"
                    size="sm"
                    className="h-8 text-xs text-rose-500 hover:bg-rose-500/10 hover:text-rose-500 rounded-lg"
                  >
                    Unsave
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
