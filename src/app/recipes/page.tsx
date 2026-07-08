"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Select } from "@/components/ui/select";
import { toast } from "@/components/ui/toast";
import {
  Search,
  Clock,
  Heart,
  PlusCircle,
  Sparkles,
  Loader2,
  BookOpen,
  CookingPot,
  ArrowRight,
  Filter,
  Check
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
  sodium?: number;
  ingredients: string[];
  healthLabels: string[];
  cuisineType: string[];
  mealType: string[];
  totalTime: number;
}

const HEALTH_FILTER_OPTIONS = [
  { label: "Vegetarian", value: "vegetarian" },
  { label: "Vegan", value: "vegan" },
  { label: "High-Protein", value: "high-protein" },
  { label: "Low-Carb", value: "low-carb" },
  { label: "Gluten-Free", value: "gluten-free" },
  { label: "Dairy-Free", value: "dairy-free" },
];

const MEAL_TYPE_OPTIONS = [
  { label: "Breakfast", value: "breakfast" },
  { label: "Lunch", value: "lunch" },
  { label: "Dinner", value: "dinner" },
  { label: "Snack", value: "snack" },
];

export default function RecipeSearch() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [query, setQuery] = useState("");
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]); // Array of edamamIds

  // Search History state
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [popularSearches, setPopularSearches] = useState<string[]>([]);

  // Log Modal State
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [activeLogRecipe, setActiveLogRecipe] = useState<Recipe | null>(null);
  const [logMealType, setLogMealType] = useState<"BREAKFAST" | "LUNCH" | "DINNER" | "SNACK">("BREAKFAST");
  const [logQuantity, setLogQuantity] = useState("1");
  const [logDate, setLogDate] = useState(new Date().toISOString().split("T")[0]);
  const [logNotes, setLogNotes] = useState("");
  const [loggingProgress, setLoggingProgress] = useState(false);

  // Fetch search history, popular tags, and favorites
  const loadInitialData = async () => {
    try {
      // Recent searches
      const histRes = await fetch("/api/recipes?history=true");
      if (histRes.ok) {
        const hist = await histRes.json();
        setRecentSearches(hist);
      }

      // Popular searches
      const popRes = await fetch("/api/recipes?popular=true");
      if (popRes.ok) {
        const pop = await popRes.json();
        setPopularSearches(pop);
      }

      // Favorites
      const favRes = await fetch("/api/favorites");
      if (favRes.ok) {
        const favData = await favRes.json();
        setFavorites(favData.map((f: any) => f.edamamId));
      }
    } catch (e) {
      console.error("Initial data loading error:", e);
    }
  };

  const handleSearch = async (searchQuery: string = query) => {
    setLoading(true);
    try {
      const filtersParam = selectedFilters.join(",");
      const res = await fetch(
        `/api/recipes?q=${encodeURIComponent(searchQuery)}&filters=${encodeURIComponent(filtersParam)}`
      );
      if (res.ok) {
        const data = await res.json();
        setRecipes(data);
        if (searchQuery.trim().length > 1) {
          // Refresh search history list
          const histRes = await fetch("/api/recipes?history=true");
          if (histRes.ok) {
            const hist = await histRes.json();
            setRecentSearches(hist);
          }
        }
      } else {
        toast.error("Failed to load recipes");
      }
    } catch (e) {
      toast.error("Error searching recipes");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInitialData();
    handleSearch("healthy"); // Default search load
  }, [selectedFilters]);

  const toggleFilter = (filter: string) => {
    setSelectedFilters((prev) =>
      prev.includes(filter) ? prev.filter((f) => f !== filter) : [...prev, filter]
    );
  };

  const toggleFavorite = async (recipe: Recipe) => {
    const isFav = favorites.includes(recipe.id);
    try {
      if (isFav) {
        const res = await fetch(`/api/favorites?edamamId=${recipe.id}`, {
          method: "DELETE",
        });
        if (res.ok) {
          setFavorites((prev) => prev.filter((id) => id !== recipe.id));
          toast.success("Removed from Favorites");
        }
      } else {
        const res = await fetch("/api/favorites", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(recipe),
        });
        if (res.ok) {
          setFavorites((prev) => [...prev, recipe.id]);
          toast.success("Added to Favorites");
        }
      }
    } catch (error) {
      toast.error("Failed to update favorite status");
    }
  };

  // Log Recipe as a Meal
  const openLogDialog = (recipe: Recipe) => {
    setActiveLogRecipe(recipe);
    // Auto-detect meal type if recipe lists it
    const recipeMealType = recipe.mealType?.[0]?.toLowerCase() || "";
    if (recipeMealType.includes("breakfast")) setLogMealType("BREAKFAST");
    else if (recipeMealType.includes("lunch")) setLogMealType("LUNCH");
    else if (recipeMealType.includes("dinner")) setLogMealType("DINNER");
    else if (recipeMealType.includes("snack")) setLogMealType("SNACK");
    setIsLogModalOpen(true);
  };

  const submitMealLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLogRecipe) return;

    setLoggingProgress(true);
    try {
      const q = parseFloat(logQuantity) || 1;
      const res = await fetch("/api/meals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: activeLogRecipe.label,
          mealType: logMealType,
          quantity: q,
          calories: activeLogRecipe.calories,
          protein: activeLogRecipe.protein,
          carbs: activeLogRecipe.carbs,
          fat: activeLogRecipe.fat,
          notes: logNotes,
          date: logDate,
        }),
      });

      if (res.ok) {
        toast.success(`Logged ${activeLogRecipe.label} to your journal!`, "Meal Logged");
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

  return (
    <DashboardLayout>
      {/* Title Header */}
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight">Recipe Curation</h2>
        <p className="text-xs text-muted-foreground">Search healthy dishes using the Edamam live database.</p>
      </div>

      {/* Search Input Panel */}
      <Card className="p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSearch();
          }}
          className="flex gap-2"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search recipes, ingredients (e.g. salmon, quinoa, salad)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9 h-9.5 rounded-xl border-border bg-background"
            />
          </div>
          <Button type="submit" disabled={loading} size="sm" className="h-9.5 rounded-xl px-5 text-xs">
            {loading ? <Loader2 className="h-4 w-4 animate-spin text-slate-950" /> : "Search"}
          </Button>
        </form>

        {/* History Tags */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-4 text-xs">
          {recentSearches.length > 0 && (
            <div className="flex items-center gap-1.5">
              <span className="text-muted-foreground font-semibold">Recent:</span>
              <div className="flex flex-wrap gap-1.5">
                {recentSearches.map((tag, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setQuery(tag);
                      handleSearch(tag);
                    }}
                    className="px-2.5 py-0.5 rounded-lg bg-secondary hover:bg-secondary/80 font-medium text-foreground transition-colors"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-1.5">
            <span className="text-muted-foreground font-semibold">Popular:</span>
            <div className="flex flex-wrap gap-1.5">
              {popularSearches.map((tag, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setQuery(tag);
                    handleSearch(tag);
                  }}
                  className="px-2.5 py-0.5 rounded-lg bg-primary/10 text-primary border border-primary/10 hover:bg-primary/20 transition-colors font-medium"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Filter Checkboxes Row */}
      <div className="space-y-2">
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
          <Filter className="h-3.5 w-3.5" /> Dietary & Health Filters:
        </span>
        <div className="flex flex-wrap gap-2">
          {HEALTH_FILTER_OPTIONS.map((f) => {
            const isSelected = selectedFilters.includes(f.value);
            return (
              <button
                key={f.value}
                onClick={() => toggleFilter(f.value)}
                className={`text-xs px-3 py-1.5 rounded-full font-medium border transition-all flex items-center gap-1.5 ${
                  isSelected
                    ? "bg-primary text-primary-foreground border-primary font-semibold shadow-sm"
                    : "bg-card text-muted-foreground border-border/80 hover:bg-secondary/40 hover:text-foreground"
                }`}
              >
                {isSelected && <Check className="h-3.5 w-3.5" />}
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Search Results Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, idx) => (
            <Card key={idx} className="h-80 w-full animate-pulse flex flex-col justify-between p-4 bg-card/60">
              <div className="h-40 bg-secondary rounded-xl w-full" />
              <div className="h-4 bg-secondary rounded mt-4 w-3/4" />
              <div className="h-3 bg-secondary rounded mt-2 w-1/2" />
              <div className="flex gap-2 mt-4">
                <div className="h-8 bg-secondary rounded flex-1" />
                <div className="h-8 bg-secondary rounded w-10" />
              </div>
            </Card>
          ))}
        </div>
      ) : recipes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center text-xs text-muted-foreground border border-dashed border-border/30 rounded-2xl bg-card/45 p-6">
          <CookingPot className="h-10 w-10 mb-2 stroke-1 text-slate-500" />
          <p className="font-semibold text-foreground text-sm">No recipes found</p>
          <p className="mt-1">Try another search keyword or adjust the dietary filter checkboxes.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recipes.map((item) => {
            const isFav = favorites.includes(item.id);
            return (
              <Card key={item.id} className="flex flex-col h-full group overflow-hidden hover:border-primary/20 transition-all duration-300">
                {/* Image header */}
                <div className="relative h-44 w-full overflow-hidden shrink-0 bg-secondary">
                  <img
                    src={item.image || "https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=600"}
                    alt={item.label}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {/* Heart button */}
                  <button
                    onClick={() => toggleFavorite(item)}
                    className="absolute top-3 right-3 p-1.5 bg-black/40 backdrop-blur-md rounded-full text-white hover:bg-black/60 transition-colors shadow"
                  >
                    <Heart className={`h-4.5 w-4.5 ${isFav ? "text-rose-500 fill-current" : ""}`} />
                  </button>
                  {/* Calorie badge */}
                  <div className="absolute bottom-3 left-3 px-2.5 py-1 bg-black/50 backdrop-blur-md text-white font-extrabold rounded-lg text-[10px]">
                    {item.calories} kcal / serving
                  </div>
                </div>

                <CardContent className="p-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    {/* Meal labels & Cooking time */}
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

                    {/* Macro details bar */}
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

                    {/* Health pill labels */}
                    <div className="flex flex-wrap gap-1 mt-2.5 h-10 overflow-hidden">
                      {item.healthLabels?.slice(0, 3).map((label, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-md bg-secondary/70 border border-border/15 font-semibold text-muted-foreground text-[9px]"
                        >
                          {label}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 mt-4 pt-3 border-t border-border/10">
                    <Link href={`/recipes/${item.id}`} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full text-xs h-8 rounded-lg">
                        Details
                      </Button>
                    </Link>
                    <Button onClick={() => openLogDialog(item)} size="sm" className="h-8 text-xs rounded-lg gap-1">
                      <PlusCircle className="h-4 w-4" /> Log Meal
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Log Meal Dialog Overlay */}
      <Dialog
        isOpen={isLogModalOpen}
        onClose={() => setIsLogModalOpen(false)}
        title={`Log "${activeLogRecipe?.label}"`}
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
                {activeLogRecipe ? Math.round(activeLogRecipe.calories * (parseFloat(logQuantity) || 1)) : 0} kcal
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
