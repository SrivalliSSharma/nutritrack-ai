"use client";

import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { profileSchema } from "@/schemas/validation";
import { updateProfile, logWeightAction } from "@/actions/auth";
import { toast } from "@/components/ui/toast";
import {
  User,
  Scale,
  Goal,
  Activity,
  Heart,
  Droplet,
  Flame,
  Loader2,
  Dumbbell
} from "lucide-react";
import { z } from "zod";

type ProfileFormValues = z.infer<typeof profileSchema>;

interface ProfileData {
  name: string;
  gender: "male" | "female" | "other" | null;
  age: number | null;
  height: number | null;
  currentWeight: number | null;
  targetWeight: number | null;
  activityLevel: "SEDENTARY" | "LIGHTLY_ACTIVE" | "MODERATELY_ACTIVE" | "VERY_ACTIVE" | "EXTRA_ACTIVE";
  dailyCaloriesGoal: number;
  dailyProteinGoal: number;
  dailyCarbsGoal: number;
  dailyFatGoal: number;
  dailyWaterGoal: number;
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Quick weight logger state
  const [quickWeight, setQuickWeight] = useState("");
  const [weightDate, setWeightDate] = useState(new Date().toISOString().split("T")[0]);
  const [loggingWeight, setLoggingWeight] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema) as any,
  });

  const loadProfile = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/dashboard");
      if (res.ok) {
        const result = await res.json();
        const p = result.profile;
        const mapped: ProfileData = {
          name: result.profile.name || result.name || "User",
          gender: p.gender || null,
          age: p.age || null,
          height: p.height || null,
          currentWeight: p.currentWeight || null,
          targetWeight: p.targetWeight || null,
          activityLevel: p.activityLevel || "SEDENTARY",
          dailyCaloriesGoal: p.dailyCaloriesGoal || 2000,
          dailyProteinGoal: p.dailyProteinGoal || 130,
          dailyCarbsGoal: p.dailyCarbsGoal || 250,
          dailyFatGoal: p.dailyFatGoal || 70,
          dailyWaterGoal: p.dailyWaterGoal || 2500,
        };
        setProfile(mapped);

        // Prepopulate form fields
        setValue("gender", mapped.gender);
        setValue("age", mapped.age);
        setValue("height", mapped.height);
        setValue("currentWeight", mapped.currentWeight);
        setValue("targetWeight", mapped.targetWeight);
        setValue("activityLevel", mapped.activityLevel);
        setValue("dailyCaloriesGoal", mapped.dailyCaloriesGoal);
        setValue("dailyProteinGoal", mapped.dailyProteinGoal);
        setValue("dailyCarbsGoal", mapped.dailyCarbsGoal);
        setValue("dailyFatGoal", mapped.dailyFatGoal);
        setValue("dailyWaterGoal", mapped.dailyWaterGoal);
      }
    } catch (e) {
      toast.error("Failed to load profile parameters");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const onSubmitProfile = async (data: ProfileFormValues) => {
    setSaving(true);
    try {
      // Include the current name state if we want to update User.name
      const res = await updateProfile(data);
      if (res.success) {
        toast.success("Profile and target goals updated!", "Success");
        loadProfile();
      } else {
        toast.error(res.error || "Failed to update profile info");
      }
    } catch (err) {
      toast.error("An error occurred. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleWeightLog = async (e: React.FormEvent) => {
    e.preventDefault();
    const w = parseFloat(quickWeight);
    if (isNaN(w) || w <= 0) {
      toast.error("Please enter a valid weight log value");
      return;
    }

    setLoggingWeight(true);
    try {
      const res = await logWeightAction(w, weightDate);
      if (res.success) {
        toast.success(`Logged weight: ${w}kg`);
        setQuickWeight("");
        loadProfile();
      } else {
        toast.error(res.error || "Failed to log weight");
      }
    } catch (err) {
      toast.error("Weight logging failed");
    } finally {
      setLoggingWeight(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground font-medium animate-pulse">Loading profile settings...</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {/* Header */}
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight">Profile & Fitness Goals</h2>
        <p className="text-xs text-muted-foreground font-medium">Update biometric details and customize daily intake limits.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Settings Form Column */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleSubmit(onSubmitProfile)} className="space-y-6">
            {/* Biometrics Block */}
            <Card>
              <CardHeader className="pb-3 border-b border-border/10">
                <CardTitle className="text-base font-bold flex items-center gap-1.5">
                  <User className="h-4.5 w-4.5 text-primary" /> Biometric Blueprints
                </CardTitle>
                <CardDescription className="text-xs">Adjust your physical attributes for BMI and calculations</CardDescription>
              </CardHeader>
              <CardContent className="p-6 space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="font-semibold text-muted-foreground">Biological Gender</label>
                    <Select
                      className="bg-background border-border text-xs rounded-xl h-9"
                      {...register("gender")}
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other / Prefer not to say</option>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-muted-foreground">Age (years)</label>
                    <Input
                      type="number"
                      className="bg-background border-border h-9 rounded-xl text-xs"
                      {...register("age")}
                    />
                    {errors.age && <p className="text-rose-500 text-[10px]">{errors.age.message}</p>}
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-muted-foreground">Height (cm)</label>
                    <Input
                      type="number"
                      step="0.1"
                      className="bg-background border-border h-9 rounded-xl text-xs"
                      {...register("height")}
                    />
                    {errors.height && <p className="text-rose-500 text-[10px]">{errors.height.message}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="font-semibold text-muted-foreground">Current Weight (kg)</label>
                    <Input
                      type="number"
                      step="0.1"
                      className="bg-background border-border h-9 rounded-xl text-xs"
                      {...register("currentWeight")}
                    />
                    {errors.currentWeight && <p className="text-rose-500 text-[10px]">{errors.currentWeight.message}</p>}
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-muted-foreground">Target Goal Weight (kg)</label>
                    <Input
                      type="number"
                      step="0.1"
                      className="bg-background border-border h-9 rounded-xl text-xs"
                      {...register("targetWeight")}
                    />
                    {errors.targetWeight && <p className="text-rose-500 text-[10px]">{errors.targetWeight.message}</p>}
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-muted-foreground">Activity Level</label>
                    <Select
                      className="bg-background border-border text-xs rounded-xl h-9"
                      {...register("activityLevel")}
                    >
                      <option value="SEDENTARY">Sedentary (No exercise)</option>
                      <option value="LIGHTLY_ACTIVE">Lightly Active (1-3 days/week)</option>
                      <option value="MODERATELY_ACTIVE">Moderately Active (3-5 days/week)</option>
                      <option value="VERY_ACTIVE">Very Active (6-7 days/week)</option>
                      <option value="EXTRA_ACTIVE">Extra Active (Hard labor / athlete)</option>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Custom Target Goals Block */}
            <Card>
              <CardHeader className="pb-3 border-b border-border/10">
                <CardTitle className="text-base font-bold flex items-center gap-1.5">
                  <Goal className="h-4.5 w-4.5 text-primary" /> Calorie & Macronutrient Targets
                </CardTitle>
                <CardDescription className="text-xs">Tailor daily intakes based on your target weight goals</CardDescription>
              </CardHeader>
              <CardContent className="p-6 space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-semibold text-muted-foreground flex items-center gap-1">
                      <Flame className="h-3.5 w-3.5 text-orange-500" /> Daily Calorie Goal (kcal)
                    </label>
                    <Input
                      type="number"
                      className="bg-background border-border h-9 rounded-xl text-xs"
                      {...register("dailyCaloriesGoal")}
                    />
                    {errors.dailyCaloriesGoal && <p className="text-rose-500 text-[10px]">{errors.dailyCaloriesGoal.message}</p>}
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-muted-foreground flex items-center gap-1">
                      <Droplet className="h-3.5 w-3.5 text-teal-500" /> Daily Water Goal (ml)
                    </label>
                    <Input
                      type="number"
                      className="bg-background border-border h-9 rounded-xl text-xs"
                      {...register("dailyWaterGoal")}
                    />
                    {errors.dailyWaterGoal && <p className="text-rose-500 text-[10px]">{errors.dailyWaterGoal.message}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="font-semibold text-emerald-500 block mb-0.5">Protein Target (g)</label>
                    <Input
                      type="number"
                      className="bg-background border-border h-9 rounded-xl text-xs"
                      {...register("dailyProteinGoal")}
                    />
                    {errors.dailyProteinGoal && <p className="text-rose-500 text-[10px]">{errors.dailyProteinGoal.message}</p>}
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-cyan-500 block mb-0.5">Carbohydrates Target (g)</label>
                    <Input
                      type="number"
                      className="bg-background border-border h-9 rounded-xl text-xs"
                      {...register("dailyCarbsGoal")}
                    />
                    {errors.dailyCarbsGoal && <p className="text-rose-500 text-[10px]">{errors.dailyCarbsGoal.message}</p>}
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-violet-500 block mb-0.5">Fat Target (g)</label>
                    <Input
                      type="number"
                      className="bg-background border-border h-9 rounded-xl text-xs"
                      {...register("dailyFatGoal")}
                    />
                    {errors.dailyFatGoal && <p className="text-rose-500 text-[10px]">{errors.dailyFatGoal.message}</p>}
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <Button type="submit" disabled={saving} className="rounded-xl px-6 text-xs font-bold h-9">
                    {saving ? <Loader2 className="h-4 w-4 animate-spin text-slate-950" /> : "Save Goals & Profile"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </form>
        </div>

        {/* Sidebar Widgets Column */}
        <div className="lg:col-span-1 space-y-6">
          {/* Quick weight logger */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-bold flex items-center gap-1.5">
                <Scale className="h-4.5 w-4.5 text-primary" /> Track Current Weight
              </CardTitle>
              <CardDescription className="text-xs">Quick log weight to record in progress stats</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleWeightLog} className="space-y-3 text-xs">
                <div className="space-y-1">
                  <label className="font-semibold text-muted-foreground">Measured Weight (kg)</label>
                  <Input
                    type="number"
                    step="0.1"
                    placeholder="e.g. 74.5"
                    value={quickWeight}
                    onChange={(e) => setQuickWeight(e.target.value)}
                    className="bg-background border-border h-9 rounded-xl text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-muted-foreground">Logging Date</label>
                  <Input
                    type="date"
                    value={weightDate}
                    onChange={(e) => setWeightDate(e.target.value)}
                    className="bg-background border-border h-9 rounded-xl text-xs"
                  />
                </div>
                <Button type="submit" disabled={loggingWeight} className="w-full rounded-xl text-xs font-bold h-9">
                  {loggingWeight ? (
                    <Loader2 className="h-4 w-4 animate-spin text-slate-950" />
                  ) : (
                    "Save Log Entry"
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
