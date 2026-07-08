import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const mealLogSchema = z.object({
  name: z.string().min(2, "Meal name must be at least 2 characters"),
  mealType: z.enum(["BREAKFAST", "LUNCH", "DINNER", "SNACK"]),
  quantity: z.coerce.number().min(0.1, "Quantity must be positive"),
  calories: z.coerce.number().min(0, "Calories must be positive"),
  protein: z.coerce.number().min(0, "Protein must be positive"),
  carbs: z.coerce.number().min(0, "Carbs must be positive"),
  fat: z.coerce.number().min(0, "Fat must be positive"),
  notes: z.string().optional(),
  date: z.string().min(1, "Date is required"),
});

export const profileSchema = z.object({
  gender: z.enum(["male", "female", "other"]).nullable().optional(),
  age: z.coerce.number().min(1).max(120).nullable().optional(),
  height: z.coerce.number().min(50).max(300).nullable().optional(),
  currentWeight: z.coerce.number().min(10).max(500).nullable().optional(),
  targetWeight: z.coerce.number().min(10).max(500).nullable().optional(),
  activityLevel: z.enum(["SEDENTARY", "LIGHTLY_ACTIVE", "MODERATELY_ACTIVE", "VERY_ACTIVE", "EXTRA_ACTIVE"]),
  dailyCaloriesGoal: z.coerce.number().min(500).max(10000),
  dailyProteinGoal: z.coerce.number().min(10).max(1000),
  dailyCarbsGoal: z.coerce.number().min(10).max(2000),
  dailyFatGoal: z.coerce.number().min(5).max(500),
  dailyWaterGoal: z.coerce.number().min(100).max(15000),
});

export const weightLogSchema = z.object({
  weight: z.coerce.number().min(10, "Weight must be positive"),
  date: z.string().min(1, "Date is required"),
});

export const waterLogSchema = z.object({
  amount: z.coerce.number().min(10, "Amount must be positive"),
  date: z.string().min(1, "Date is required"),
});
