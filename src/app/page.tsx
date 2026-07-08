import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Sparkles, Activity, Search, ShieldCheck, Heart, ArrowRight } from "lucide-react";

export default async function Home() {
  const session = await getServerSession(authOptions);

  if (session) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col relative overflow-hidden">
      {/* Decorative gradient glowing spots */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-500/10 blur-[120px] pointer-events-none" />

      {/* Header */}
      <header className="max-w-7xl mx-auto w-full px-6 py-6 flex items-center justify-between z-10">
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-primary to-emerald-400 text-slate-950 font-bold flex items-center justify-center shadow shadow-primary/20">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-primary to-emerald-400 bg-clip-text text-transparent">
            NutriTrack AI
          </span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/login" className="text-sm font-medium text-slate-400 hover:text-slate-100 transition-colors">
            Login
          </Link>
          <Link
            href="/register"
            className="px-4 py-2 rounded-full text-xs font-semibold bg-primary hover:bg-primary/90 text-slate-950 shadow-lg shadow-primary/25 hover:shadow-primary/35 transition-all active:scale-95 duration-100"
          >
            Sign Up
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center max-w-5xl mx-auto w-full px-6 py-12 md:py-24 text-center z-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold mb-6 animate-pulse">
          <Sparkles className="h-3.5 w-3.5" />
          Now Powered by Gemini 2.5 Flash
        </div>

        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-[1.1] max-w-3xl">
          Track Your Nutrition, Curated by{" "}
          <span className="bg-gradient-to-r from-primary via-emerald-400 to-teal-500 bg-clip-text text-transparent">
            Gemini AI
          </span>
        </h1>

        <p className="text-slate-400 text-base md:text-lg max-w-2xl mt-6 leading-relaxed">
          Log meals in seconds, search healthy recipes with live macros, monitor hydration, and unlock custom AI-driven suggestions designed for your specific fitness goals.
        </p>

        {/* CTA buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-4 mt-10">
          <Link
            href="/register"
            className="w-full sm:w-auto px-8 py-3.5 rounded-full font-bold bg-gradient-to-r from-primary to-emerald-400 text-slate-950 shadow-xl shadow-primary/20 hover:shadow-primary/30 transition-all flex items-center justify-center gap-2 group active:scale-95 duration-150"
          >
            Get Started Free
            <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link
            href="/login"
            className="w-full sm:w-auto px-8 py-3.5 rounded-full font-bold border border-slate-800 hover:bg-slate-900 transition-colors flex items-center justify-center"
          >
            Sign In
          </Link>
        </div>

        {/* Features list */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full mt-20 md:mt-32">
          {/* Card 1 */}
          <div className="p-6 rounded-2xl border border-slate-900 bg-slate-950/40 backdrop-blur-md flex flex-col items-center text-center">
            <div className="h-12 w-12 rounded-xl bg-teal-500/10 flex items-center justify-center text-teal-400 mb-4 border border-teal-500/25">
              <Activity className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-lg">Smart Meal Logging</h3>
            <p className="text-slate-400 text-sm mt-2 leading-normal">
              Quickly record your breakfast, lunch, dinner, or snacks and let the platform compute calories and macros instantly.
            </p>
          </div>

          {/* Card 2 */}
          <div className="p-6 rounded-2xl border border-slate-900 bg-slate-950/40 backdrop-blur-md flex flex-col items-center text-center">
            <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-4 border border-primary/25">
              <Sparkles className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-lg">AI Meal Recommendations</h3>
            <p className="text-slate-400 text-sm mt-2 leading-normal">
              Receive smart recommendations for meals and healthier alternatives tailored to your remaining calorie allowance.
            </p>
          </div>

          {/* Card 3 */}
          <div className="p-6 rounded-2xl border border-slate-900 bg-slate-950/40 backdrop-blur-md flex flex-col items-center text-center">
            <div className="h-12 w-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 mb-4 border border-emerald-500/25">
              <Search className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-lg">Recipe Search & Filters</h3>
            <p className="text-slate-400 text-sm mt-2 leading-normal">
              Query healthy recipe options filtered by cuisine, dietary limits, and health labels like Keto, Gluten-Free, or Vegan.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/20 py-8 px-6 mt-12 text-center text-xs text-slate-500 z-10">
        <p>&copy; {new Date().getFullYear()} NutriTrack AI. All rights reserved. Created for fitness portfolio integration.</p>
      </footer>
    </div>
  );
}
