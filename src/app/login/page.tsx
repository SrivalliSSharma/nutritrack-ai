"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { loginSchema } from "@/schemas/validation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Sparkles, Loader2, KeyRound, Mail } from "lucide-react";
import { toast } from "@/components/ui/toast";
import { z } from "zod";

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setLoading(true);
    try {
      const res = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (res?.error) {
        toast.error(res.error, "Login Failed");
      } else {
        toast.success("Welcome back to NutriTrack AI!", "Login Successful");
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err) {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative gradient spot */}
      <div className="absolute w-[40%] h-[40%] rounded-full bg-primary/10 blur-[100px] top-1/4 left-1/4 pointer-events-none" />

      <Card className="w-full max-w-md bg-slate-900/60 border-slate-800 backdrop-blur-xl p-2 rounded-2xl shadow-xl">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center items-center gap-1.5 mb-2">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-primary to-emerald-400 text-slate-950 font-bold flex items-center justify-center shadow shadow-primary/20">
              <Sparkles className="h-4.5 w-4.5 text-white" />
            </div>
            <span className="font-bold text-lg bg-gradient-to-r from-primary to-emerald-400 bg-clip-text text-transparent">
              NutriTrack AI
            </span>
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight">Sign In</CardTitle>
          <CardDescription className="text-slate-400 text-xs">
            Enter your credentials to access your nutrition dashboard.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5" /> Email Address
              </label>
              <Input
                type="email"
                placeholder="you@example.com"
                className="bg-slate-950/50 border-slate-800 text-slate-100 placeholder:text-slate-600 focus-visible:ring-primary rounded-xl h-10"
                {...register("email")}
              />
              {errors.email && (
                <p className="text-xs text-rose-500 font-medium">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <KeyRound className="h-3.5 w-3.5" /> Password
              </label>
              <Input
                type="password"
                placeholder="••••••••"
                className="bg-slate-950/50 border-slate-800 text-slate-100 placeholder:text-slate-600 focus-visible:ring-primary rounded-xl h-10"
                {...register("password")}
              />
              {errors.password && (
                <p className="text-xs text-rose-500 font-medium">{errors.password.message}</p>
              )}
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-primary to-emerald-400 hover:from-primary/90 hover:to-emerald-400/90 text-slate-950 font-bold py-2 h-10 rounded-xl transition-all shadow-md shadow-primary/10 mt-2"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin text-slate-950" />
                  Logging in...
                </div>
              ) : (
                "Login"
              )}
            </Button>
          </form>

          <div className="text-center text-xs text-slate-400 mt-4">
            Don't have an account?{" "}
            <Link href="/register" className="text-primary hover:underline font-semibold">
              Create an account
            </Link>
          </div>

          {/* Quick Demo Credentials */}
          <div className="border-t border-slate-800/60 pt-4 mt-2">
            <div className="bg-slate-950/40 rounded-xl p-3 border border-slate-800/40 text-[11px] text-slate-400">
              <span className="font-bold text-slate-300 block mb-1">Demo Account Credentials:</span>
              <p>Email: <span className="text-primary select-all">demo@nutritrack.ai</span></p>
              <p>Password: <span className="text-primary select-all">demo123</span></p>
              <span className="text-slate-500 italic block mt-1">Note: Register any email or use this demo login (after DB sync) to browse.</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
