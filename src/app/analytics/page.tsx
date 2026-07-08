"use client";

import React, { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid
} from "recharts";
import {
  TrendingUp,
  Download,
  Printer,
  Calendar,
  Loader2,
  CalendarDays,
  FileSpreadsheet,
  Droplet,
  Flame,
  Scale
} from "lucide-react";

interface DashboardData {
  profile: {
    dailyCaloriesGoal: number;
    dailyProteinGoal: number;
    dailyCarbsGoal: number;
    dailyFatGoal: number;
    dailyWaterGoal: number;
    currentWeight: number | null;
  };
  summary: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    water: number;
  };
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

export default function Analytics() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/dashboard");
      if (res.ok) {
        const result = await res.json();
        setData(result);
      } else {
        toast.error("Failed to load analytics metrics");
      }
    } catch (e) {
      toast.error("Failed to fetch analytics data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    loadData();
  }, []);

  // CSV Export utility
  const exportToCSV = () => {
    if (!data || data.trendData.length === 0) {
      toast.error("No historical data logs available to export");
      return;
    }

    try {
      // Build CSV headers and content
      const headers = ["Date", "Calories (kcal)", "Protein (g)", "Carbs (g)", "Fat (g)", "Water (ml)", "Weight (kg)"];
      const rows = data.trendData.map((d) => [
        d.fullDate || d.date,
        d.calories,
        d.protein,
        d.carbs,
        d.fat,
        d.water,
        d.weight || ""
      ]);

      const csvContent =
        "data:text/csv;charset=utf-8," +
        [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `NutriTrack_AI_Report_${new Date().toISOString().split("T")[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("CSV meal logs downloaded!");
    } catch (err) {
      toast.error("Failed to compile CSV report");
    }
  };

  // Trigger browser print dialog for PDF saving
  const printReport = () => {
    window.print();
  };

  if (loading && !data) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground font-medium animate-pulse">Analyzing historical logs...</p>
        </div>
      </DashboardLayout>
    );
  }

  const avgCalories = data
    ? Math.round(data.trendData.reduce((sum, item) => sum + item.calories, 0) / data.trendData.length)
    : 0;

  const avgWater = data
    ? Math.round(data.trendData.reduce((sum, item) => sum + item.water, 0) / data.trendData.length)
    : 0;

  const currentWeightVal = data?.profile?.currentWeight || 70;

  return (
    <DashboardLayout>
      {/* Title & Action Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-border/10 pb-4 mb-2 print:hidden">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">Nutrition Analytics</h2>
          <p className="text-xs text-muted-foreground font-medium">Verify weekly metrics, weights, and macronutrient trends.</p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={exportToCSV}
            variant="outline"
            size="sm"
            className="h-8 text-xs font-semibold gap-1.5 rounded-lg border-border bg-background"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-500" /> Export CSV
          </Button>
          <Button
            onClick={printReport}
            size="sm"
            className="h-8 text-xs font-semibold gap-1.5 rounded-lg"
          >
            <Printer className="h-4 w-4" /> Save PDF Report
          </Button>
        </div>
      </div>

      {/* Print View Header Block */}
      <div className="hidden print:block text-slate-900 border-b-2 border-slate-900 pb-4 mb-8">
        <h1 className="text-3xl font-black">NutriTrack AI - Nutrition & Wellness Report</h1>
        <p className="text-xs mt-1 text-slate-500">Report Compiled: {new Date().toLocaleDateString()}</p>
      </div>

      {/* Aggregate metrics block */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="flex flex-col relative overflow-hidden bg-gradient-to-br from-card to-orange-500/5">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Flame className="h-4 w-4 text-orange-500" /> Average Calories / Day
            </CardDescription>
            <CardTitle className="text-3xl font-extrabold mt-1">
              {avgCalories} <span className="text-sm font-normal text-muted-foreground">kcal</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 text-xs text-muted-foreground">
            {avgCalories > (data?.profile?.dailyCaloriesGoal || 2000) ? (
              <span className="text-rose-500 font-semibold">Calorie Surplus: +{avgCalories - (data?.profile?.dailyCaloriesGoal || 2000)} kcal average</span>
            ) : (
              <span className="text-emerald-500 font-semibold">Calorie Deficit: -{Math.abs(avgCalories - (data?.profile?.dailyCaloriesGoal || 2000))} kcal average</span>
            )}
          </CardContent>
        </Card>

        <Card className="flex flex-col relative overflow-hidden bg-gradient-to-br from-card to-teal-500/5">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Droplet className="h-4 w-4 text-teal-500" /> Average Hydration / Day
            </CardDescription>
            <CardTitle className="text-3xl font-extrabold mt-1">
              {avgWater} <span className="text-sm font-normal text-muted-foreground">ml</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 text-xs text-muted-foreground">
            Daily Target: {data?.profile?.dailyWaterGoal} ml
          </CardContent>
        </Card>

        <Card className="flex flex-col relative overflow-hidden bg-gradient-to-br from-card to-indigo-500/5">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Scale className="h-4 w-4 text-indigo-500" /> Current Tracked Weight
            </CardDescription>
            <CardTitle className="text-3xl font-extrabold mt-1">
              {currentWeightVal} <span className="text-sm font-normal text-muted-foreground">kg</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 text-xs text-muted-foreground">
            Target Weight: {data?.profile?.currentWeight ? `${data?.profile?.currentWeight} kg` : "Not set"}
          </CardContent>
        </Card>
      </div>

      {/* Recharts Chart View Grids */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Calories line chart */}
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="text-base font-bold">Calorie Consumption</CardTitle>
            <CardDescription className="text-xs">Logged daily calories against daily limit goal</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 min-h-[250px]">
            {mounted && data?.trendData ? (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.trendData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" opacity={0.1} />
                    <XAxis dataKey="date" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip />
                    <Legend verticalAlign="top" height={36} />
                    <Line
                      name="Consumed"
                      type="monotone"
                      dataKey="calories"
                      stroke="#10b981"
                      strokeWidth={3}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : null}
          </CardContent>
        </Card>

        {/* Macro trends Line chart */}
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="text-base font-bold">Macronutrient Trends</CardTitle>
            <CardDescription className="text-xs">Daily logged Protein, Carbs, and Fats</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 min-h-[250px]">
            {mounted && data?.trendData ? (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.trendData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" opacity={0.1} />
                    <XAxis dataKey="date" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip />
                    <Legend verticalAlign="top" height={36} />
                    <Line name="Protein" type="monotone" dataKey="protein" stroke="#10b981" strokeWidth={2} />
                    <Line name="Carbs" type="monotone" dataKey="carbs" stroke="#06b6d4" strokeWidth={2} />
                    <Line name="Fat" type="monotone" dataKey="fat" stroke="#8b5cf6" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : null}
          </CardContent>
        </Card>

        {/* Hydration line chart */}
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="text-base font-bold">Water Intake Progress</CardTitle>
            <CardDescription className="text-xs">Logged daily volume of water against target goal line</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 min-h-[250px]">
            {mounted && data?.trendData ? (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.trendData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" opacity={0.1} />
                    <XAxis dataKey="date" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip />
                    <Legend verticalAlign="top" height={36} />
                    <Bar name="Water logged (ml)" dataKey="water" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : null}
          </CardContent>
        </Card>

        {/* Weight progress line chart */}
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="text-base font-bold">Weight Progress Tracker</CardTitle>
            <CardDescription className="text-xs">Weekly tracked weight logging variations</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 min-h-[250px]">
            {mounted && data?.trendData ? (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.trendData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" opacity={0.1} />
                    <XAxis dataKey="date" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} domain={["dataMin - 5", "dataMax + 5"]} />
                    <Tooltip />
                    <Legend verticalAlign="top" height={36} />
                    <Line
                      name="Weight (kg)"
                      type="monotone"
                      dataKey="weight"
                      stroke="#8b5cf6"
                      strokeWidth={3}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>

      {/* Frequently consumed foods list */}
      <Card className="print:break-inside-avoid">
        <CardHeader>
          <CardTitle className="text-base font-bold">Most Eaten Food Summary</CardTitle>
          <CardDescription className="text-xs">Core nutritional overview of your high frequency logged foods</CardDescription>
        </CardHeader>
        <CardContent>
          {data?.topFoods && data.topFoods.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-border/25 text-slate-500">
                    <th className="py-2.5 font-semibold">Food Item</th>
                    <th className="py-2.5 font-semibold text-center">Frequency Logged</th>
                    <th className="py-2.5 font-semibold text-right">Calories</th>
                    <th className="py-2.5 font-semibold text-right">Protein</th>
                    <th className="py-2.5 font-semibold text-right">Carbs</th>
                    <th className="py-2.5 font-semibold text-right">Fat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/10">
                  {data.topFoods.map((f, idx) => (
                    <tr key={idx} className="hover:bg-secondary/15 transition-colors">
                      <td className="py-2.5 font-bold text-foreground">{f.name}</td>
                      <td className="py-2.5 text-center text-muted-foreground">{f.count} serving(s)</td>
                      <td className="py-2.5 text-right font-extrabold text-slate-900 dark:text-slate-100">{f.calories} kcal</td>
                      <td className="py-2.5 text-right text-emerald-500 font-semibold">{f.protein}g</td>
                      <td className="py-2.5 text-right text-cyan-500 font-semibold">{f.carbs}g</td>
                      <td className="py-2.5 text-right text-violet-500 font-semibold">{f.fat}g</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground py-4 text-center">
              No top eaten foods recorded. Manual logs are required to populate this table.
            </p>
          )}
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}
