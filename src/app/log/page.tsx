"use client";

import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Dialog } from "@/components/ui/dialog";
import { mealLogSchema } from "@/schemas/validation";
import { toast } from "@/components/ui/toast";
import {
  Calendar,
  Utensils,
  PlusCircle,
  Trash2,
  Edit2,
  Droplet,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Loader2,
  FileText
} from "lucide-react";
import { z } from "zod";

type MealFormValues = z.infer<typeof mealLogSchema>;

interface MealLog {
  id: string;
  name: string;
  mealType: "BREAKFAST" | "LUNCH" | "DINNER" | "SNACK";
  quantity: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  notes?: string;
  date: string;
}

interface WaterLog {
  id: string;
  amount: number;
  date: string;
}

export default function MealLogger() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [meals, setMeals] = useState<MealLog[]>([]);
  const [water, setWater] = useState<WaterLog[]>([]);
  const [loading, setLoading] = useState(true);

  // Edit Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingMeal, setEditingMeal] = useState<MealLog | null>(null);

  // Daily goals state for validation/comparison
  const [goals, setGoals] = useState({
    calories: 2000,
    protein: 130,
    carbs: 250,
    fat: 70,
    water: 2500
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<MealFormValues>({
    resolver: zodResolver(mealLogSchema) as any,
    defaultValues: {
      name: "",
      mealType: "BREAKFAST",
      quantity: 1,
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      notes: "",
      date: new Date().toISOString().split("T")[0]
    },
  });

  const loadLogs = async (dateStr: string) => {
    try {
      setLoading(true);
      const res = await fetch(`/api/meals?date=${dateStr}`);
      if (res.ok) {
        const data = await res.json();
        setMeals(data.meals || []);
        setWater(data.water || []);
      }

      const dashRes = await fetch(`/api/dashboard?date=${dateStr}`);
      if (dashRes.ok) {
        const dashData = await dashRes.json();
        setGoals({
          calories: dashData.profile.dailyCaloriesGoal,
          protein: dashData.profile.dailyProteinGoal,
          carbs: dashData.profile.dailyCarbsGoal,
          fat: dashData.profile.dailyFatGoal,
          water: dashData.profile.dailyWaterGoal
        });
      }
    } catch (e) {
      toast.error("Failed to load logs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs(selectedDate);
    // Reset date in form when selectedDate changes
    reset((values) => ({ ...values, date: selectedDate }));
  }, [selectedDate]);

  const onSubmitMeal = async (data: MealFormValues) => {
    try {
      const res = await fetch("/api/meals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        toast.success(`Logged "${data.name}" successfully!`);
        reset({
          name: "",
          mealType: data.mealType, // retain mealType selection
          quantity: 1,
          calories: 0,
          protein: 0,
          carbs: 0,
          fat: 0,
          notes: "",
          date: selectedDate
        });
        loadLogs(selectedDate);
      } else {
        toast.error("Failed to log food item");
      }
    } catch (err) {
      toast.error("Error logging meal");
    }
  };

  const deleteMealLog = async (id: string, type: "meal" | "water" = "meal") => {
    if (!confirm(`Are you sure you want to delete this ${type} log?`)) return;

    try {
      const res = await fetch(`/api/meals/${id}?type=${type}`, {
        method: "DELETE",
      });

      if (res.ok) {
        toast.success(`Deleted ${type} log`);
        loadLogs(selectedDate);
      } else {
        toast.error("Failed to delete log");
      }
    } catch (err) {
      toast.error("Deletion error");
    }
  };

  const handleEditClick = (meal: MealLog) => {
    setEditingMeal(meal);
    setIsEditModalOpen(true);
  };

  const submitEditMeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMeal) return;

    try {
      const res = await fetch(`/api/meals/${editingMeal.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingMeal),
      });

      if (res.ok) {
        toast.success("Meal log updated!");
        setIsEditModalOpen(false);
        setEditingMeal(null);
        loadLogs(selectedDate);
      } else {
        toast.error("Failed to update meal log");
      }
    } catch (err) {
      toast.error("Update error");
    }
  };

  // Adjust Date arrows
  const adjustDate = (days: number) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + days);
    setSelectedDate(d.toISOString().split("T")[0]);
  };

  // Calculate totals
  const totalCalories = meals.reduce((sum, m) => sum + m.calories, 0);
  const totalProtein = meals.reduce((sum, m) => sum + m.protein, 0);
  const totalCarbs = meals.reduce((sum, m) => sum + m.carbs, 0);
  const totalFat = meals.reduce((sum, m) => sum + m.fat, 0);
  const totalWater = water.reduce((sum, w) => sum + w.amount, 0);

  const mealTypes = {
    BREAKFAST: meals.filter((m) => m.mealType === "BREAKFAST"),
    LUNCH: meals.filter((m) => m.mealType === "LUNCH"),
    DINNER: meals.filter((m) => m.mealType === "DINNER"),
    SNACK: meals.filter((m) => m.mealType === "SNACK"),
  };

  return (
    <DashboardLayout>
      {/* Date Header Switcher */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-border/10 pb-4 mb-2">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">Daily Meal Journal</h2>
          <p className="text-xs text-muted-foreground">Log custom foods and verify daily target goals.</p>
        </div>

        <div className="flex items-center gap-2">
          <Button onClick={() => adjustDate(-1)} variant="outline" size="icon" className="h-8 w-8 rounded-lg">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div className="relative">
            <Calendar className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="pl-8 w-40 border-border bg-background shadow-sm h-8 rounded-lg text-xs"
            />
          </div>
          <Button onClick={() => adjustDate(1)} variant="outline" size="icon" className="h-8 w-8 rounded-lg">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form Column */}
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <PlusCircle className="h-5 w-5 text-primary" /> Log Custom Food
              </CardTitle>
              <CardDescription className="text-xs">Record calories and macronutrients manually</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmitMeal)} className="space-y-3 text-xs">
                <div className="space-y-1">
                  <label className="font-semibold text-muted-foreground">Food Description</label>
                  <Input
                    placeholder="e.g. Scrambled Eggs, Protein Shake..."
                    className="bg-background border-border h-9 rounded-xl text-xs"
                    {...register("name")}
                  />
                  {errors.name && <p className="text-rose-500 text-[10px]">{errors.name.message}</p>}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-muted-foreground">Meal Type</label>
                    <Select
                      className="bg-background border-border text-xs rounded-xl h-9"
                      {...register("mealType")}
                    >
                      <option value="BREAKFAST">Breakfast</option>
                      <option value="LUNCH">Lunch</option>
                      <option value="DINNER">Dinner</option>
                      <option value="SNACK">Snack</option>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-muted-foreground">Portions</label>
                    <Input
                      type="number"
                      step="0.1"
                      min="0.1"
                      className="bg-background border-border h-9 rounded-xl text-xs"
                      {...register("quantity")}
                    />
                    {errors.quantity && <p className="text-rose-500 text-[10px]">{errors.quantity.message}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-muted-foreground">Calories (kcal per serving)</label>
                    <Input
                      type="number"
                      min="0"
                      className="bg-background border-border h-9 rounded-xl text-xs"
                      {...register("calories")}
                    />
                    {errors.calories && <p className="text-rose-500 text-[10px]">{errors.calories.message}</p>}
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-muted-foreground">Protein (g per serving)</label>
                    <Input
                      type="number"
                      min="0"
                      className="bg-background border-border h-9 rounded-xl text-xs"
                      {...register("protein")}
                    />
                    {errors.protein && <p className="text-rose-500 text-[10px]">{errors.protein.message}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-muted-foreground">Carbohydrates (g per serving)</label>
                    <Input
                      type="number"
                      min="0"
                      className="bg-background border-border h-9 rounded-xl text-xs"
                      {...register("carbs")}
                    />
                    {errors.carbs && <p className="text-rose-500 text-[10px]">{errors.carbs.message}</p>}
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-muted-foreground">Fat (g per serving)</label>
                    <Input
                      type="number"
                      min="0"
                      className="bg-background border-border h-9 rounded-xl text-xs"
                      {...register("fat")}
                    />
                    {errors.fat && <p className="text-rose-500 text-[10px]">{errors.fat.message}</p>}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-muted-foreground">Notes (Optional)</label>
                  <textarea
                    placeholder="Add description or context..."
                    className="flex w-full rounded-xl border border-input bg-background/50 px-3 py-2 text-xs shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring min-h-16"
                    {...register("notes")}
                  />
                </div>

                <Button type="submit" disabled={isSubmitting} className="w-full rounded-xl h-9 text-xs font-bold mt-2">
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin text-slate-950" /> : "Log Entry"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* List Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Daily Aggregate Summary */}
          <Card className="bg-secondary/15 border-border/10">
            <CardContent className="p-4 grid grid-cols-2 sm:grid-cols-5 gap-3 text-center text-xs">
              <div className="p-2 rounded-xl bg-card border border-border/10 shadow-sm">
                <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Calories</span>
                <span className={`font-black text-sm block ${totalCalories > goals.calories ? "text-rose-500" : "text-primary"}`}>
                  {Math.round(totalCalories)} / {goals.calories} kcal
                </span>
              </div>
              <div className="p-2 rounded-xl bg-card border border-border/10 shadow-sm">
                <span className="text-[10px] font-bold text-emerald-500 uppercase block mb-1">Protein</span>
                <span className="font-black text-sm block text-emerald-600 dark:text-emerald-400">
                  {Math.round(totalProtein)} / {goals.protein}g
                </span>
              </div>
              <div className="p-2 rounded-xl bg-card border border-border/10 shadow-sm">
                <span className="text-[10px] font-bold text-cyan-500 uppercase block mb-1">Carbs</span>
                <span className="font-black text-sm block text-cyan-600 dark:text-cyan-400">
                  {Math.round(totalCarbs)} / {goals.carbs}g
                </span>
              </div>
              <div className="p-2 rounded-xl bg-card border border-border/10 shadow-sm">
                <span className="text-[10px] font-bold text-violet-500 uppercase block mb-1">Fat</span>
                <span className="font-black text-sm block text-violet-600 dark:text-violet-400">
                  {Math.round(totalFat)} / {goals.fat}g
                </span>
              </div>
              <div className="p-2 rounded-xl bg-card border border-border/10 shadow-sm col-span-2 sm:col-span-1">
                <span className="text-[10px] font-bold text-teal-500 uppercase block mb-1">Water</span>
                <span className="font-black text-sm block text-teal-600 dark:text-teal-400">
                  {totalWater} / {goals.water}ml
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Meals list divided by mealType */}
          <Card>
            <CardHeader className="pb-3 border-b border-border/10">
              <CardTitle className="text-base font-bold flex items-center gap-1.5">
                <Utensils className="h-4.5 w-4.5 text-primary" /> Logged Meals List
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {loading ? (
                <div className="flex justify-center items-center py-12 gap-2 text-xs text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  Loading items...
                </div>
              ) : meals.length === 0 ? (
                <div className="py-12 text-center text-xs text-muted-foreground">
                  No foods logged for this date.
                </div>
              ) : (
                <div className="divide-y divide-border/10 text-xs">
                  {Object.entries(mealTypes).map(([type, items]) => {
                    if (items.length === 0) return null;
                    return (
                      <div key={type} className="p-4 space-y-2">
                        <h4 className="font-extrabold text-primary text-[10px] uppercase tracking-wider">
                          {type}
                        </h4>
                        <div className="space-y-2">
                          {items.map((meal) => (
                            <div
                              key={meal.id}
                              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-secondary/20 hover:bg-secondary/35 rounded-xl border border-border/10 group transition-all"
                            >
                              <div>
                                <span className="font-bold text-foreground block text-sm">{meal.name}</span>
                                {meal.notes && (
                                  <span className="text-muted-foreground block text-[11px] mt-0.5 leading-normal italic">
                                    Notes: {meal.notes}
                                  </span>
                                )}
                                <span className="text-[10px] text-slate-500 font-semibold block mt-0.5">
                                  {meal.quantity} Portion(s) • Consumed: {meal.calories} kcal
                                </span>
                              </div>

                              <div className="flex items-center justify-between sm:justify-end gap-3 mt-1 sm:mt-0">
                                {/* Macros indicator */}
                                <div className="flex items-center gap-2 text-[10px] text-muted-foreground bg-card border border-border/15 px-2.5 py-1 rounded-lg">
                                  <span>P: <strong className="text-emerald-500">{meal.protein}g</strong></span>
                                  <span>C: <strong className="text-cyan-500">{meal.carbs}g</strong></span>
                                  <span>F: <strong className="text-violet-500">{meal.fat}g</strong></span>
                                </div>
                                {/* Actions */}
                                <div className="flex items-center gap-1.5 opacity-90 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                                  <button
                                    onClick={() => handleEditClick(meal)}
                                    className="p-1.5 hover:bg-card border border-transparent hover:border-border/30 rounded-lg text-slate-500 hover:text-foreground transition-all"
                                    title="Edit meal"
                                  >
                                    <Edit2 className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    onClick={() => deleteMealLog(meal.id, "meal")}
                                    className="p-1.5 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 rounded-lg text-rose-500 transition-all"
                                    title="Delete log"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Water Logs details */}
          <Card>
            <CardHeader className="pb-3 border-b border-border/10">
              <CardTitle className="text-base font-bold flex items-center gap-1.5">
                <Droplet className="h-4.5 w-4.5 text-teal-500" /> Hydration Entries
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {water.length === 0 ? (
                <div className="py-6 text-center text-xs text-muted-foreground">
                  No water log entries registered for this day.
                </div>
              ) : (
                <div className="p-4 space-y-2 max-h-48 overflow-y-auto divide-y divide-border/10">
                  {water.map((w) => (
                    <div key={w.id} className="flex items-center justify-between text-xs py-2 group">
                      <span className="font-semibold text-foreground flex items-center gap-1.5">
                        <Droplet className="h-3.5 w-3.5 text-teal-500 fill-teal-500/20" /> Added {w.amount}ml of water
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-muted-foreground font-medium">
                          {new Date(w.date).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
                        </span>
                        <button
                          onClick={() => deleteMealLog(w.id, "water")}
                          className="opacity-0 group-hover:opacity-100 p-1 hover:bg-rose-500/10 rounded-lg text-rose-500 border border-transparent hover:border-rose-500/20 transition-all cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Edit Meal Dialog Overlay */}
      <Dialog
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Meal Log"
      >
        {editingMeal && (
          <form onSubmit={submitEditMeal} className="space-y-4 text-xs">
            <div className="space-y-1">
              <label className="font-semibold text-muted-foreground">Food Description</label>
              <Input
                type="text"
                value={editingMeal.name}
                onChange={(e) => setEditingMeal({ ...editingMeal, name: e.target.value })}
                className="bg-background border-border text-xs rounded-xl h-9"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-semibold text-muted-foreground">Meal Type</label>
                <Select
                  value={editingMeal.mealType}
                  onChange={(e) => setEditingMeal({ ...editingMeal, mealType: e.target.value as any })}
                  className="bg-background border-border text-xs rounded-xl h-9"
                >
                  <option value="BREAKFAST">Breakfast</option>
                  <option value="LUNCH">Lunch</option>
                  <option value="DINNER">Dinner</option>
                  <option value="SNACK">Snack</option>
                </Select>
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-muted-foreground">Quantity</label>
                <Input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={editingMeal.quantity}
                  onChange={(e) => setEditingMeal({ ...editingMeal, quantity: parseFloat(e.target.value) || 1 })}
                  className="bg-background border-border text-xs rounded-xl h-9"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-semibold text-muted-foreground">Calories (per serving)</label>
                <Input
                  type="number"
                  value={editingMeal.calories / editingMeal.quantity}
                  onChange={(e) => setEditingMeal({ ...editingMeal, calories: Number(e.target.value) })}
                  className="bg-background border-border text-xs rounded-xl h-9"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-muted-foreground">Protein (g per serving)</label>
                <Input
                  type="number"
                  value={editingMeal.protein / editingMeal.quantity}
                  onChange={(e) => setEditingMeal({ ...editingMeal, protein: Number(e.target.value) })}
                  className="bg-background border-border text-xs rounded-xl h-9"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-semibold text-muted-foreground">Carbs (g per serving)</label>
                <Input
                  type="number"
                  value={editingMeal.carbs / editingMeal.quantity}
                  onChange={(e) => setEditingMeal({ ...editingMeal, carbs: Number(e.target.value) })}
                  className="bg-background border-border text-xs rounded-xl h-9"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-muted-foreground">Fat (g per serving)</label>
                <Input
                  type="number"
                  value={editingMeal.fat / editingMeal.quantity}
                  onChange={(e) => setEditingMeal({ ...editingMeal, fat: Number(e.target.value) })}
                  className="bg-background border-border text-xs rounded-xl h-9"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-muted-foreground">Notes</label>
              <textarea
                value={editingMeal.notes || ""}
                onChange={(e) => setEditingMeal({ ...editingMeal, notes: e.target.value })}
                className="flex w-full rounded-xl border border-input bg-background/50 px-3 py-2 text-xs shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring min-h-16"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsEditModalOpen(false)}
                className="text-xs rounded-xl"
              >
                Cancel
              </Button>
              <Button type="submit" className="text-xs rounded-xl">
                Save Changes
              </Button>
            </div>
          </form>
        )}
      </Dialog>
    </DashboardLayout>
  );
}
