"use server";

import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function registerUser(data: any) {
  try {
    const { name, email, password } = data;

    if (!name || !email || !password) {
      return { success: false, error: "Missing name, email, or password" };
    }

    const emailNorm = email.toLowerCase().trim();

    const existingUser = await prisma.user.findUnique({
      where: { email: emailNorm },
    });

    if (existingUser) {
      return { success: false, error: "This email is already registered." };
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email: emailNorm,
        password: hashedPassword,
        profile: {
          create: {
            dailyCaloriesGoal: 2000,
            dailyProteinGoal: 130,
            dailyCarbsGoal: 250,
            dailyFatGoal: 70,
            dailyWaterGoal: 2500,
            activityLevel: "SEDENTARY"
          },
        },
        notifications: {
          create: {
            message: "Welcome to NutriTrack AI! Let's reach your nutrition goals together.",
            type: "DAILY_REMINDER"
          }
        }
      },
    });

    return { success: true, userId: user.id };
  } catch (error: any) {
    console.error("Registration error:", error);
    return { success: false, error: error.message || "Failed to register user" };
  }
}

export async function updateProfile(data: any) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return { success: false, error: "Unauthorized" };
    }

    const userId = session.user.id;

    // Update profile
    await prisma.profile.update({
      where: { userId },
      data: {
        gender: data.gender || null,
        age: data.age !== undefined ? Number(data.age) : null,
        height: data.height !== undefined ? Number(data.height) : null,
        currentWeight: data.currentWeight !== undefined ? Number(data.currentWeight) : null,
        targetWeight: data.targetWeight !== undefined ? Number(data.targetWeight) : null,
        activityLevel: data.activityLevel || "SEDENTARY",
        dailyCaloriesGoal: Number(data.dailyCaloriesGoal) || 2000,
        dailyProteinGoal: Number(data.dailyProteinGoal) || 130,
        dailyCarbsGoal: Number(data.dailyCarbsGoal) || 250,
        dailyFatGoal: Number(data.dailyFatGoal) || 70,
        dailyWaterGoal: Number(data.dailyWaterGoal) || 2500,
      }
    });

    // Update User model name if changed
    if (data.name) {
      await prisma.user.update({
        where: { id: userId },
        data: { name: data.name }
      });
    }

    return { success: true };
  } catch (error: any) {
    console.error("Profile update error:", error);
    return { success: false, error: error.message || "Failed to update profile" };
  }
}

export async function logWeightAction(weight: number, dateStr: string) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return { success: false, error: "Unauthorized" };
    }

    const userId = session.user.id;
    const date = new Date(dateStr);

    // Create log
    const log = await prisma.weightLog.create({
      data: {
        userId,
        weight: Number(weight),
        date
      }
    });

    // Also update currentWeight on profile
    await prisma.profile.update({
      where: { userId },
      data: { currentWeight: Number(weight) }
    });

    return { success: true, log };
  } catch (error: any) {
    console.error("Weight logging error:", error);
    return { success: false, error: error.message || "Failed to log weight" };
  }
}
