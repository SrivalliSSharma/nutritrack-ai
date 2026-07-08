"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import {
  Flame,
  Droplet,
  Utensils,
  Dumbbell,
  Scale,
  Sparkles,
  Search,
  Plus,
  ArrowRight,
  TrendingUp,
  BrainCircuit,
  Apple,
  VolumeX,
  PlusCircle,
  Loader2,
  Bookmark
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  Legend
} from "recharts";

interface DashboardData {
  profile: {
    dailyCaloriesGoal: number;
    dailyProteinGoal: number;
    dailyCarbsGoal: number;
    dailyFatGoal: number;
    dailyWaterGoal: number;
    height: number | null;
    currentWeight: number | null;
    targetWeight: number | null;
    activityLevel: string;
    gender: string | null;
    age: number | null;
  };
  summary: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    water: number;
    mealsCount: number;
  };
  streak: number;
  trendData: Array<{
    date: string;
    fullDate: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    water: number;
    weight: number;
  }>;
  topFoods: Array<{
    name: string;
    count: number;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  }>;
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);

  // AI Meal Suggestions state
  const [aiSuggestions, setAiSuggestions] = useState<any[]>([]);
  const [loadingAi, setLoadingAi] = useState(false);

  // AI Healthy Alternative state
  const [foodQuery, setFoodQuery] = useState("");
  const [aiAlternative, setAiAlternative] = useState<any | null>(null);
  const [loadingAlt, setLoadingAlt] = useState(false);

  // Custom water log amount input state
  const [customWater, setCustomWater] = useState("");

  const loadDashboardData = async (dateStr: string) => {
    try {
      setLoading(true);
      const res = await fetch(`/api/dashboard?date=${dateStr}`);
      if (res.ok) {
        const result = await res.json();
        setData(result);
      } else {
        toast.error("Failed to load dashboard statistics");
      }
    } catch (e) {
      toast.error("Failed to fetch dashboard data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    loadDashboardData(selectedDate);
  }, [selectedDate]);

  // Handle listening for Quick Water updates from Navbar
  useEffect(() => {
    const handleWaterUpdate = () => {
      loadDashboardData(selectedDate);
    };
    window.addEventListener("water-updated", handleWaterUpdate);
    return () => window.removeEventListener("water-updated", handleWaterUpdate);
  }, [selectedDate]);

  // Trigger Gemini AI Suggestions
  const generateSuggestions = async () => {
    if (!data) return;
    setLoadingAi(true);
    try {
      const remaining = Math.max(0, data.profile.dailyCaloriesGoal - data.summary.calories);
      const res = await fetch("/api/ai/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dailyCaloriesGoal: data.profile.dailyCaloriesGoal,
          caloriesConsumedToday: data.summary.calories,
          caloriesRemaining: remaining,
          fitnessGoal: data.profile.targetWeight && data.profile.currentWeight
            ? data.profile.targetWeight < data.profile.currentWeight ? "LOSE_WEIGHT" : "GAIN_WEIGHT"
            : "MAINTAIN"
        })
      });

      if (res.ok) {
        const suggestions = await res.json();
        setAiSuggestions(suggestions);
        toast.success("Gemini compiled your meal suggestions!");
      } else {
        toast.error("Failed to generate recommendations");
      }
    } catch (e) {
      toast.error("Failed to trigger AI recommendations");
    } finally {
      setLoadingAi(false);
    }
  };

  // Submit AI Healthy Alternative search
  const checkAlternative = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!foodQuery.trim()) return;

    setLoadingAlt(true);
    setAiAlternative(null);
    try {
      const res = await fetch("/api/ai/alternatives", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ foodName: foodQuery.trim() })
      });

      if (res.ok) {
        const alt = await res.json();
        setAiAlternative(alt);
        toast.success("AI Alternative suggested!");
      } else {
        toast.error("Failed to analyze food query");
      }
    } catch (e) {
      toast.error("Analysis request failed");
    } finally {
      setLoadingAlt(false);
    }
  };

  // Quick Water logger inside widget
  const addWater = async (amount: number) => {
    try {
      const res = await fetch("/api/meals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount, date: selectedDate })
      });
      if (res.ok) {
        toast.success(`Logged ${amount}ml of water`);
        loadDashboardData(selectedDate);
      } else {
        toast.error("Failed to log water");
      }
    } catch (err) {
      toast.error("Failed to log water");
    }
  };

  const handleCustomWaterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseInt(customWater);
    if (isNaN(amount) || amount <= 0) {
      toast.error("Please enter a valid positive water amount");
      return;
    }
    await addWater(amount);
    setCustomWater("");
  };

  // BMI calculations
  const calculateBMI = () => {
    if (!data?.profile?.height || !data?.profile?.currentWeight) return null;
    const heightInMeters = data.profile.height / 100;
    const bmi = data.profile.currentWeight / (heightInMeters * heightInMeters);
    return Math.round(bmi * 10) / 10;
  };

  const getBMICategory = (bmi: number) => {
    if (bmi < 18.5) return { label: "Underweight", color: "text-blue-500 bg-blue-500/10" };
    if (bmi < 25) return { label: "Normal weight", color: "text-emerald-500 bg-emerald-500/10" };
    if (bmi < 30) return { label: "Overweight", color: "text-amber-500 bg-amber-500/10" };
    return { label: "Obese", color: "text-rose-500 bg-rose-500/10" };
  };

  // Render components
  if (loading && !data) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground font-medium animate-pulse">Assembling dashboard analytics...</p>
        </div>
      </DashboardLayout>
    );
  }

  const bmiValue = calculateBMI();
  const bmiCat = bmiValue ? getBMICategory(bmiValue) : null;

  // Macros Distribution Chart data
  const macroChartData = data
    ? [
        { name: "Protein", value: data.summary.protein * 4, raw: data.summary.protein, color: "#10b981" }, // Green
        { name: "Carbs", value: data.summary.carbs * 4, raw: data.summary.carbs, color: "#06b6d4" },    // Cyan
        { name: "Fat", value: data.summary.fat * 9, raw: data.summary.fat, color: "#8b5cf6" }          // Violet
      ].filter(m => m.value > 0)
    : [];

  const totalMacroCalories = macroChartData.reduce((sum, item) => sum + item.value, 0);

  const caloriesGoal = data?.profile?.dailyCaloriesGoal || 2000;
  const loggedCalories = data?.summary?.calories || 0;
  const remainingCalories = Math.max(0, caloriesGoal - loggedCalories);
  const caloriesPercent = Math.min(100, Math.round((loggedCalories / caloriesGoal) * 100));

  const waterGoal = data?.profile?.dailyWaterGoal || 2500;
  const loggedWater = data?.summary?.water || 0;
  const waterPercent = Math.min(100, Math.round((loggedWater / waterGoal) * 100));

  return (
    <DashboardLayout>
      {/* Date Selector & Title Row */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-border/10 pb-4 mb-2">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">Home Dashboard</h2>
          <p className="text-xs text-muted-foreground">Monitor daily calories, macros, hydration, and get AI insights.</p>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-muted-foreground">Select Day:</label>
          <Input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-40 border-border bg-background shadow-sm h-8 rounded-lg text-xs"
          />
        </div>
      </div>

      {/* Primary Goal Widgets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Calorie Card */}
        <Card className="flex flex-col relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5 text-primary">
            <Flame className="h-20 w-20 fill-current" />
          </div>
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Flame className="h-4 w-4 text-orange-500" /> Daily Calories
            </CardDescription>
            <CardTitle className="text-3xl font-extrabold flex items-baseline gap-1 mt-1">
              {loggedCalories} <span className="text-sm font-normal text-muted-foreground">/ {caloriesGoal} kcal</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 space-y-4">
            <Progress value={caloriesPercent} indicatorClassName="bg-gradient-to-r from-orange-500 to-amber-400" />
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-muted-foreground">{caloriesPercent}% Target Reached</span>
              <span className={remainingCalories > 0 ? "text-primary font-semibold" : "text-muted-foreground"}>
                {remainingCalories > 0 ? `${remainingCalories} kcal left` : "Daily limit achieved"}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Hydration Card */}
        <Card className="flex flex-col relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5 text-teal-500">
            <Droplet className="h-20 w-20 fill-current" />
          </div>
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Droplet className="h-4 w-4 text-teal-500" /> Water Intake
            </CardDescription>
            <CardTitle className="text-3xl font-extrabold flex items-baseline gap-1 mt-1">
              {loggedWater} <span className="text-sm font-normal text-muted-foreground">/ {waterGoal} ml</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 space-y-3">
            <Progress value={waterPercent} indicatorClassName="bg-gradient-to-r from-teal-500 to-sky-400" />
            <div className="flex items-center justify-between text-xs font-medium mb-2">
              <span className="text-muted-foreground">{waterPercent}% Hydration Target</span>
              <span>{Math.max(0, waterGoal - loggedWater)}ml remaining</span>
            </div>

            {/* Quick logging actions */}
            <div className="flex items-center gap-2 mt-4">
              <Button onClick={() => addWater(250)} variant="outline" size="sm" className="h-7 text-xs flex-1 rounded-lg">
                +250ml
              </Button>
              <Button onClick={() => addWater(500)} variant="outline" size="sm" className="h-7 text-xs flex-1 rounded-lg">
                +500ml
              </Button>
              <form onSubmit={handleCustomWaterSubmit} className="flex gap-1 flex-1">
                <Input
                  type="number"
                  placeholder="ml"
                  value={customWater}
                  onChange={(e) => setCustomWater(e.target.value)}
                  className="h-7 text-xs rounded-lg px-2 w-full text-center border-border bg-background"
                />
                <Button type="submit" variant="default" size="icon" className="h-7 w-7 shrink-0 rounded-lg">
                  <Plus className="h-3.5 w-3.5" />
                </Button>
              </form>
            </div>
          </CardContent>
        </Card>

        {/* BMI Card */}
        <Card className="flex flex-col relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5 text-indigo-500">
            <Scale className="h-20 w-20" />
          </div>
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Scale className="h-4 w-4 text-indigo-500" /> BMI Index
            </CardDescription>
            <CardTitle className="text-3xl font-extrabold flex items-baseline gap-1 mt-1">
              {bmiValue || "N/A"}{" "}
              {bmiCat && (
                <span className={`text-xs px-2 py-0.5 rounded-full font-bold ml-2 shrink-0 ${bmiCat.color}`}>
                  {bmiCat.label}
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 text-xs text-muted-foreground flex flex-col justify-between">
            {bmiValue ? (
              <div className="space-y-2">
                <p>Calculated based on your profile stats:</p>
                <div className="grid grid-cols-2 gap-2 bg-secondary/35 p-3 rounded-xl border border-border/10">
                  <div>
                    <span className="text-slate-400 block">Height:</span>
                    <span className="font-semibold text-foreground">{data?.profile?.height} cm</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Weight:</span>
                    <span className="font-semibold text-foreground">{data?.profile?.currentWeight} kg</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-2 py-2">
                <p className="text-amber-500 font-medium">Profile height or weight is missing.</p>
                <Link href="/profile" className="text-primary hover:underline font-semibold flex items-center gap-1">
                  Complete profile details <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            )}
            <div className="border-t border-border/20 pt-3 mt-4 text-[10px] text-slate-400">
              Formula: Weight (kg) / Height (m)²
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts & Micro-Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Macro Distribution Pie Chart */}
        <Card className="lg:col-span-1 flex flex-col">
          <CardHeader>
            <CardTitle className="text-base font-bold">Macros Today</CardTitle>
            <CardDescription className="text-xs">Energy contribution of protein, carbs, and fats</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col items-center justify-center pb-6">
            {mounted && macroChartData.length > 0 ? (
              <div className="h-44 w-full relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={macroChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={75}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {macroChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: any, name: any, props: any) => {
                        const percent = totalMacroCalories > 0 ? Math.round((value / totalMacroCalories) * 100) : 0;
                        return [`${props.payload.raw}g (${percent}%)`, name];
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-2xl font-black">{loggedCalories}</span>
                  <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Log kcal</span>
                </div>
              </div>
            ) : (
              <div className="h-44 flex flex-col items-center justify-center text-xs text-muted-foreground">
                <Utensils className="h-8 w-8 mb-2 stroke-1" />
                No logged foods today
              </div>
            )}

            {/* Macro Labels */}
            <div className="w-full grid grid-cols-3 gap-2 mt-4 text-center">
              <div className="p-2 rounded-xl bg-emerald-500/5 border border-emerald-500/10">
                <span className="text-[10px] font-bold text-emerald-500 uppercase block mb-1">Protein</span>
                <span className="text-sm font-black">{data?.summary?.protein || 0}g</span>
                <span className="text-[9px] text-muted-foreground block">Goal: {data?.profile?.dailyProteinGoal}g</span>
              </div>
              <div className="p-2 rounded-xl bg-cyan-500/5 border border-cyan-500/10">
                <span className="text-[10px] font-bold text-cyan-500 uppercase block mb-1">Carbs</span>
                <span className="text-sm font-black">{data?.summary?.carbs || 0}g</span>
                <span className="text-[9px] text-muted-foreground block">Goal: {data?.profile?.dailyCarbsGoal}g</span>
              </div>
              <div className="p-2 rounded-xl bg-violet-500/5 border border-violet-500/10">
                <span className="text-[10px] font-bold text-violet-500 uppercase block mb-1">Fat</span>
                <span className="text-sm font-black">{data?.summary?.fat || 0}g</span>
                <span className="text-[9px] text-muted-foreground block">Goal: {data?.profile?.dailyFatGoal}g</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Weekly Calories Bar Chart */}
        <Card className="lg:col-span-2 flex flex-col">
          <CardHeader>
            <CardTitle className="text-base font-bold">Weekly Calorie Trends</CardTitle>
            <CardDescription className="text-xs">Logged daily calories against target goal limit</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 pb-4 min-h-[220px]">
            {mounted && data?.trendData ? (
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.trendData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <XAxis dataKey="date" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip cursor={{ fill: "rgba(156, 163, 175, 0.1)" }} />
                    <ReferenceLine y={caloriesGoal} stroke="#ef4444" strokeDasharray="3 3" label={{ value: `Goal`, position: 'insideRight', fill: '#ef4444', fontSize: 10 }} />
                    <Bar dataKey="calories" fill="url(#colorCal)" radius={[4, 4, 0, 0]}>
                      {data.trendData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.calories > caloriesGoal ? "#f43f5e" : "#10b981"} />
                      ))}
                    </Bar>
                    <defs>
                      <linearGradient id="colorCal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0.2}/>
                      </linearGradient>
                    </defs>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-muted-foreground">
                No trend metrics available
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* AI Suggestions Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gemini AI Suggestions */}
        <Card className="flex flex-col relative overflow-hidden border-teal-500/20 bg-gradient-to-br from-card via-card to-teal-500/5">
          <div className="absolute top-0 right-0 p-4 opacity-5 text-teal-400">
            <BrainCircuit className="h-24 w-24" />
          </div>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BrainCircuit className="h-5 w-5 text-teal-500" />
                <CardTitle className="text-base font-bold">Gemini Smart AI Suggestions</CardTitle>
              </div>
              <Button
                onClick={generateSuggestions}
                disabled={loadingAi}
                variant="outline"
                size="sm"
                className="h-8 border-teal-500/30 text-teal-600 dark:text-teal-400 hover:bg-teal-500/10 rounded-xl text-xs gap-1.5"
              >
                {loadingAi ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                Compile Insights
              </Button>
            </div>
            <CardDescription className="text-xs">
              Contextual suggestions tailored to your remaining {remainingCalories} kcal allocation today.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 space-y-4">
            {aiSuggestions.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center text-xs text-muted-foreground border border-dashed border-border/40 rounded-xl p-4">
                <BrainCircuit className="h-8 w-8 mb-2 text-teal-500/40" />
                <p>Click 'Compile Insights' to analyze your logs and generate healthy meal recommendations matching your calorie limits.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {aiSuggestions.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-background/50 border border-border/10 flex flex-col gap-1 text-xs relative group hover:border-teal-500/30 transition-all duration-200"
                  >
                    <div className="flex items-start justify-between">
                      <span className="font-bold text-foreground text-sm flex items-center gap-1.5">
                        <Apple className="h-4 w-4 text-emerald-500" /> {item.name}
                      </span>
                      <span className="font-black text-teal-600 dark:text-teal-400">{item.calories} kcal</span>
                    </div>
                    <p className="text-muted-foreground italic mb-1 text-[11px] leading-normal">{item.reason}</p>
                    
                    {/* Macros grid */}
                    <div className="flex items-center gap-3 text-[10px] text-muted-foreground bg-secondary/35 px-2.5 py-1.5 rounded-lg border border-border/10">
                      <span>P: <strong className="text-foreground">{item.protein}g</strong></span>
                      <span>C: <strong className="text-foreground">{item.carbs}g</strong></span>
                      <span>F: <strong className="text-foreground">{item.fat}g</strong></span>
                    </div>

                    <div className="text-[10px] text-slate-400 mt-1">
                      <strong>Ingredients:</strong> {item.ingredients?.join(", ")}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* AI Healthy Alternative */}
        <Card className="flex flex-col border-emerald-500/20 bg-gradient-to-br from-card via-card to-emerald-500/5">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-emerald-500" />
              <CardTitle className="text-base font-bold">AI Healthy Alternative Advisor</CardTitle>
            </div>
            <CardDescription className="text-xs">
              Craving something unhealthy? Type it in to discover a clean alternative with calculated calorie savings.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 space-y-4">
            <form onSubmit={checkAlternative} className="flex gap-2">
              <Input
                type="text"
                placeholder="e.g. burger, french fries, pizza..."
                value={foodQuery}
                onChange={(e) => setFoodQuery(e.target.value)}
                className="bg-background border-border h-9 rounded-xl text-xs flex-1"
              />
              <Button type="submit" disabled={loadingAlt} size="sm" className="rounded-xl h-9 text-xs px-4">
                {loadingAlt ? (
                  <Loader2 className="h-4 w-4 animate-spin text-slate-950" />
                ) : (
                  "Advise Me"
                )}
              </Button>
            </form>

            {aiAlternative ? (
              <div className="p-4 rounded-xl border border-emerald-500/20 bg-background/50 space-y-3 animate-in fade-in duration-200">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-rose-500 line-through block uppercase">
                      Craving: {aiAlternative.original}
                    </span>
                    <span className="text-sm font-bold text-emerald-500 block">
                      Alternative: {aiAlternative.alternative}
                    </span>
                  </div>
                  <div className="bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 rounded-lg text-emerald-600 dark:text-emerald-400 font-extrabold text-[11px] text-center">
                    -{aiAlternative.caloriesSaving} kcal
                  </div>
                </div>

                <div className="text-xs">
                  <strong className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider mb-0.5">
                    Nutritional Advantages:
                  </strong>
                  <p className="text-muted-foreground leading-normal text-[11px]">{aiAlternative.benefits}</p>
                </div>

                <div className="text-xs border-t border-border/10 pt-2.5">
                  <strong className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider mb-0.5">
                    Quick Preparation Guide:
                  </strong>
                  <p className="text-muted-foreground leading-normal text-[11px]">{aiAlternative.recipeOutline}</p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center text-xs text-muted-foreground border border-dashed border-border/40 rounded-xl p-4">
                <Apple className="h-8 w-8 mb-2 text-emerald-500/40" />
                <p>Enter a food items craving query to receive healthy, lower-calorie substitutes and preparation suggestions.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Top Eaten Foods Widget */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-bold">Frequently Logged Items</CardTitle>
          <CardDescription className="text-xs">Summary of your most-eaten items in this cycle</CardDescription>
        </CardHeader>
        <CardContent>
          {data?.topFoods && data.topFoods.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-border/20 text-slate-500">
                    <th className="py-2.5 font-semibold">Food Name</th>
                    <th className="py-2.5 font-semibold text-center">Times Eaten</th>
                    <th className="py-2.5 font-semibold text-right">Calories</th>
                    <th className="py-2.5 font-semibold text-right">Protein</th>
                    <th className="py-2.5 font-semibold text-right">Carbs</th>
                    <th className="py-2.5 font-semibold text-right">Fat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/10">
                  {data.topFoods.map((f, i) => (
                    <tr key={i} className="hover:bg-secondary/20 transition-colors">
                      <td className="py-2.5 font-semibold text-foreground">{f.name}</td>
                      <td className="py-2.5 text-center text-muted-foreground">{f.count} serving(s)</td>
                      <td className="py-2.5 text-right font-bold">{f.calories} kcal</td>
                      <td className="py-2.5 text-right text-emerald-500">{f.protein}g</td>
                      <td className="py-2.5 text-right text-cyan-500">{f.carbs}g</td>
                      <td className="py-2.5 text-right text-violet-500">{f.fat}g</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground py-4 text-center">
              Complete meal logs to populate your frequent items list.
            </p>
          )}
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}
