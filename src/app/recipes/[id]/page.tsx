"use client";

import React, { use, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import {
  ChevronLeft,
  Clock,
  Heart,
  PlusCircle,
  AlertCircle,
  CheckCircle,
  Loader2,
  Bookmark,
  Scale,
  UtensilsCrossed,
  Layers,
  ChefHat
} from "lucide-react";

interface Recipe {
  id: string;
  label: string;
  image: string;
  url: string;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  fiber?: number;
  sugar?: number;
  shadow?: number; // sodium mapping
  sodium?: number;
  ingredients: string[];
  healthLabels: string[];
  cuisineType: string[];
  mealType: string[];
  totalTime: number;
  instructions: string[];
}

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function RecipeDetails({ params }: PageProps) {
  const router = useRouter();
  const { id } = use(params);

  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFav, setIsFav] = useState(false);

  // Log Modal State
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [logMealType, setLogMealType] = useState<"BREAKFAST" | "LUNCH" | "DINNER" | "SNACK">("BREAKFAST");
  const [logQuantity, setLogQuantity] = useState("1");
  const [logDate, setLogDate] = useState(new Date().toISOString().split("T")[0]);
  const [logNotes, setLogNotes] = useState("");
  const [loggingProgress, setLoggingProgress] = useState(false);

  useEffect(() => {
    if (!id) return;

    const loadRecipe = async () => {
      try {
        setLoading(true);
        // Load details
        const res = await fetch(`/api/recipes/${id}`);
        if (!res.ok) {
          throw new Error("Failed to load recipe details");
        }
        const data = await res.json();
        setRecipe(data);

        // Load if is favorite
        const favRes = await fetch("/api/favorites");
        if (favRes.ok) {
          const favs = await favRes.json();
          const found = favs.some((f: any) => f.edamamId === id || f.id === id);
          setIsFav(found);
        }
      } catch (err) {
        toast.error("Failed to load recipe info");
      } finally {
        setLoading(false);
      }
    };

    loadRecipe();
  }, [id]);

  const toggleFavorite = async () => {
    if (!recipe) return;
    try {
      if (isFav) {
        const res = await fetch(`/api/favorites?edamamId=${recipe.id}`, {
          method: "DELETE",
        });
        if (res.ok) {
          setIsFav(false);
          toast.success("Removed from Favorites");
        }
      } else {
        const res = await fetch("/api/favorites", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(recipe),
        });
        if (res.ok) {
          setIsFav(true);
          toast.success("Added to Favorites");
        }
      }
    } catch (error) {
      toast.error("Failed to update favorites");
    }
  };

  const submitMealLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipe) return;

    setLoggingProgress(true);
    try {
      const q = parseFloat(logQuantity) || 1;
      const res = await fetch("/api/meals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: recipe.label,
          mealType: logMealType,
          quantity: q,
          calories: recipe.calories,
          protein: recipe.protein,
          carbs: recipe.carbs,
          fat: recipe.fat,
          notes: logNotes,
          date: logDate,
        }),
      });

      if (res.ok) {
        toast.success(`Logged ${recipe.label} to your nutrition log!`, "Meal Logged");
        setIsLogModalOpen(false);
        setLogNotes("");
        setLogQuantity("1");
      } else {
        toast.error("Failed to log meal");
      }
    } catch (err) {
      toast.error("Logging failed. Please try again.");
    } finally {
      setLoggingProgress(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground font-medium animate-pulse">Loading recipe blueprints...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (!recipe) {
    return (
      <DashboardLayout>
        <div className="text-center py-20 border border-dashed border-border/30 rounded-2xl p-6 max-w-md mx-auto">
          <AlertCircle className="h-10 w-10 text-rose-500 mx-auto mb-2" />
          <h3 className="font-bold text-base">Recipe Not Found</h3>
          <p className="text-xs text-muted-foreground mt-1 mb-4">
            The recipe might have been removed or the ID is invalid.
          </p>
          <Link href="/recipes">
            <Button variant="outline" size="sm" className="rounded-xl">
              Back to Curation
            </Button>
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {/* Back Button */}
      <div className="mb-2">
        <Link
          href="/recipes"
          className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground font-medium transition-colors"
        >
          <ChevronLeft className="h-4 w-4" /> Back to Recipes
        </Link>
      </div>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Image, Tags, Description */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="overflow-hidden border-border/10">
            <div className="relative h-64 md:h-[350px] w-full bg-secondary">
              <img
                src={recipe.image || "https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=1200"}
                alt={recipe.label}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />

              <div className="absolute bottom-6 left-6 right-6 text-white space-y-2">
                <span className="text-[10px] uppercase tracking-wider font-extrabold bg-primary text-slate-950 px-2.5 py-1 rounded-md">
                  {recipe.cuisineType?.[0] || "World"} • {recipe.mealType?.[0]?.split("/")?.[0] || "Meal"}
                </span>
                <h1 className="text-xl md:text-3xl font-black tracking-tight drop-shadow-sm leading-tight">
                  {recipe.label}
                </h1>
                <div className="flex items-center gap-4 text-xs font-semibold text-slate-300">
                  <span className="flex items-center gap-1">
                    <Clock className="h-4 w-4 text-primary" /> {recipe.totalTime || 20} min prep
                  </span>
                  <span>|</span>
                  <span>{recipe.ingredients.length} ingredients</span>
                </div>
              </div>
            </div>

            {/* Quick Actions Panel */}
            <CardContent className="p-6 flex items-center justify-between border-t border-border/10 bg-secondary/15">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-black text-primary">{recipe.calories} kcal</span>
                <span className="text-xs text-muted-foreground">/ serving</span>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  onClick={toggleFavorite}
                  variant="outline"
                  size="sm"
                  className="rounded-xl border-border hover:bg-secondary/80 h-9 px-4 gap-1.5 text-xs font-semibold"
                >
                  <Heart className={`h-4.5 w-4.5 ${isFav ? "text-rose-500 fill-current" : ""}`} />
                  {isFav ? "Favorited" : "Favorite"}
                </Button>
                <Button onClick={() => setIsLogModalOpen(true)} size="sm" className="rounded-xl h-9 px-4 gap-1.5 text-xs">
                  <PlusCircle className="h-4.5 w-4.5" /> Log Meal
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Cooking Instructions Fallback block */}
          <Card>
            <CardHeader className="pb-3 flex items-center gap-2 flex-row">
              <ChefHat className="h-5 w-5 text-primary shrink-0" />
              <div>
                <CardTitle className="text-base font-bold">Preparation & Instructions</CardTitle>
                <CardDescription className="text-xs">Follow these steps to prepare this meal</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <ol className="space-y-4 text-xs leading-relaxed text-muted-foreground list-decimal pl-4">
                {recipe.instructions.map((step, idx) => (
                  <li key={idx} className="pl-1">
                    <span className="text-foreground font-medium">{step}</span>
                  </li>
                ))}
              </ol>

              {recipe.url && (
                <div className="mt-6 pt-4 border-t border-border/10 text-xs">
                  <span className="text-muted-foreground">Original source recipe blueprint: </span>
                  <a
                    href={recipe.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary hover:underline font-semibold"
                  >
                    View Original Instructions website &rarr;
                  </a>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Nutrition details, ingredients checklist */}
        <div className="space-y-6">
          {/* Detailed Nutrition Facts */}
          <Card className="border-primary/10">
            <CardHeader className="pb-3 border-b border-border/10">
              <CardTitle className="text-base font-bold flex items-center gap-1.5">
                <Scale className="h-4.5 w-4.5 text-primary" /> Nutrition Facts
              </CardTitle>
              <CardDescription className="text-xs">Macros and minerals per portion serving size</CardDescription>
            </CardHeader>
            <CardContent className="divide-y divide-border/15 pt-2">
              <div className="py-3 flex justify-between text-xs font-bold text-foreground">
                <span>Calories</span>
                <span className="text-primary">{recipe.calories} kcal</span>
              </div>
              <div className="py-3 flex justify-between text-xs">
                <span className="font-semibold text-emerald-500">Protein</span>
                <strong>{recipe.protein}g</strong>
              </div>
              <div className="py-3 flex justify-between text-xs">
                <span className="font-semibold text-cyan-500">Carbs</span>
                <strong>{recipe.carbs}g</strong>
              </div>
              <div className="py-3 flex justify-between text-xs">
                <span className="font-semibold text-violet-500">Fat</span>
                <strong>{recipe.fat}g</strong>
              </div>
              <div className="py-2.5 flex justify-between text-[11px] text-muted-foreground pl-3">
                <span>Dietary Fiber</span>
                <span>{recipe.fiber !== undefined ? `${recipe.fiber}g` : "1.5g"}</span>
              </div>
              <div className="py-2.5 flex justify-between text-[11px] text-muted-foreground pl-3">
                <span>Sugar</span>
                <span>{recipe.sugar !== undefined ? `${recipe.sugar}g` : "2.0g"}</span>
              </div>
              <div className="py-2.5 flex justify-between text-[11px] text-muted-foreground pl-3">
                <span>Sodium</span>
                <span>{recipe.sodium !== undefined ? `${recipe.sodium}mg` : "220mg"}</span>
              </div>
            </CardContent>
          </Card>

          {/* Ingredients list */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold flex items-center gap-1.5">
                <Layers className="h-4.5 w-4.5 text-primary" /> Ingredients Checklist
              </CardTitle>
              <CardDescription className="text-xs">Items needed for {recipe.ingredients.length} parts</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2.5 text-xs text-muted-foreground">
                {recipe.ingredients.map((ing, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <input
                      type="checkbox"
                      className="mt-0.5 h-3.5 w-3.5 rounded border-gray-300 text-primary focus:ring-primary shrink-0 cursor-pointer"
                    />
                    <span>{ing}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Log Meal Dialog Overlay */}
      <Dialog
        isOpen={isLogModalOpen}
        onClose={() => setIsLogModalOpen(false)}
        title={`Log "${recipe.label}"`}
      >
        <form onSubmit={submitMealLog} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">Meal Selection</label>
              <Select
                value={logMealType}
                onChange={(e) => setLogMealType(e.target.value as any)}
                className="bg-background border-border text-xs rounded-xl"
              >
                <option value="BREAKFAST">Breakfast</option>
                <option value="LUNCH">Lunch</option>
                <option value="DINNER">Dinner</option>
                <option value="SNACK">Snack</option>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">Servings (Multiplier)</label>
              <Input
                type="number"
                step="0.1"
                min="0.1"
                value={logQuantity}
                onChange={(e) => setLogQuantity(e.target.value)}
                className="bg-background border-border text-xs rounded-xl h-9"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">Date Logged</label>
              <Input
                type="date"
                value={logDate}
                onChange={(e) => setLogDate(e.target.value)}
                className="bg-background border-border text-xs rounded-xl h-9"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-400 block mb-1">Calories preview:</label>
              <span className="text-sm font-black text-primary">
                {Math.round(recipe.calories * (parseFloat(logQuantity) || 1))} kcal
              </span>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted-foreground">Notes (Optional)</label>
            <textarea
              placeholder="e.g. post-workout protein lunch, added spinach..."
              value={logNotes}
              onChange={(e) => setLogNotes(e.target.value)}
              className="flex w-full rounded-xl border border-input bg-background/50 px-3 py-2 text-xs shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring min-h-16"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsLogModalOpen(false)}
              className="text-xs rounded-xl"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loggingProgress} className="text-xs rounded-xl">
              {loggingProgress ? (
                <div className="flex items-center gap-1">
                  <Loader2 className="h-3 w-3 animate-spin text-slate-950" />
                  Logging...
                </div>
              ) : (
                "Confirm & Log"
              )}
            </Button>
          </div>
        </form>
      </Dialog>
    </DashboardLayout>
  );
}
