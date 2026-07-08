"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  Search,
  PlusCircle,
  BarChart3,
  Heart,
  User,
  LogOut,
  Sparkles
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarProps extends React.HTMLAttributes<HTMLDivElement> {
  onClose?: () => void;
}

export function Sidebar({ className, onClose }: SidebarProps) {
  const pathname = usePathname();

  const menuItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Recipe Search", href: "/recipes", icon: Search },
    { name: "Meal Logger", href: "/log", icon: PlusCircle },
    { name: "Analytics", href: "/analytics", icon: BarChart3 },
    { name: "Favorites", href: "/favorites", icon: Heart },
    { name: "Profile & Goals", href: "/profile", icon: User },
  ];

  return (
    <div
      className={cn(
        "flex flex-col h-full bg-card border-r border-border/20 text-card-foreground p-6 shadow-sm glass-card",
        className
      )}
    >
      {/* Brand Logo */}
      <div className="flex items-center gap-2 mb-8">
        <div className="flex items-center justify-center h-10 w-10 rounded-xl bg-gradient-to-tr from-primary to-emerald-500 text-white font-bold shadow-md shadow-primary/20">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-primary to-emerald-500 bg-clip-text text-transparent">
            NutriTrack AI
          </h1>
          <p className="text-xs text-muted-foreground">Smart Diet Tracking</p>
        </div>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname?.startsWith(item.href + "/");

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group relative",
                isActive
                  ? "bg-gradient-to-r from-primary/15 to-emerald-500/5 text-primary shadow-sm"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
            >
              {isActive && (
                <div className="absolute left-0 top-3 bottom-3 w-1 rounded-r bg-primary" />
              )}
              <Icon
                className={cn(
                  "h-5 w-5 transition-transform duration-200 group-hover:scale-110",
                  isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                )}
              />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Footer Info & SignOut */}
      <div className="border-t border-border/20 pt-4 mt-auto">
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors group"
        >
          <LogOut className="h-5 w-5 transition-transform duration-200 group-hover:-translate-x-0.5" />
          Logout
        </button>
      </div>
    </div>
  );
}

export default Sidebar;
