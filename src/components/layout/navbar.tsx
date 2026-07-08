"use client";

import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Menu, X, Bell, Flame, Droplet, Check } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import { Button } from "@/components/ui/button";
import { Sidebar } from "./sidebar";
import { toast } from "@/components/ui/toast";

export function Navbar() {
  const { data: session } = useSession();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [streakCount, setStreakCount] = useState(3); // Mock initial streak
  const [notifications, setNotifications] = useState<Array<{ id: string; message: string; type: string; isRead: boolean }>>([]);

  // Fetch notifications and streak info
  useEffect(() => {
    if (!session) return;
    
    // Fetch notifications
    const loadData = async () => {
      try {
        const notifRes = await fetch("/api/notifications");
        if (notifRes.ok) {
          const data = await notifRes.json();
          setNotifications(data);
        }
      } catch (err) {
        console.error(err);
      }
    };
    
    loadData();
    // Refresh notifications every 60 seconds
    const interval = setInterval(loadData, 60000);
    return () => clearInterval(interval);
  }, [session]);

  const markAllAsRead = async () => {
    try {
      const res = await fetch("/api/notifications", { method: "PUT" });
      if (res.ok) {
        setNotifications(notifications.map(n => ({ ...n, isRead: true })));
        toast.success("All notifications marked as read");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddWaterQuick = async () => {
    try {
      const res = await fetch("/api/meals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quickWater: 250, // Flag to indicate quick water add
          date: new Date().toISOString()
        })
      });
      if (res.ok) {
        toast.success("Added 250ml of water!", "Hydration");
        // Dispatch custom event to tell dashboard to update
        window.dispatchEvent(new Event("water-updated"));
      } else {
        toast.error("Failed to add water");
      }
    } catch (err) {
      toast.error("Failed to add water");
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const initial = session?.user?.name ? session.user.name.charAt(0).toUpperCase() : "U";

  return (
    <>
      <header className="sticky top-0 z-40 w-full glass-navbar shadow-sm py-3 px-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          {/* Mobile menu trigger */}
          <button
            onClick={() => setIsMobileMenuOpen(true)}
            className="md:hidden p-2 hover:bg-secondary rounded-lg transition-colors"
          >
            <Menu className="h-6 w-6 text-foreground" />
          </button>
          
          <h2 className="hidden md:block font-bold text-lg text-foreground tracking-tight">
            Welcome back, <span className="text-primary">{session?.user?.name || "User"}</span>!
          </h2>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          {/* Quick Water Shortcut */}
          <Button
            onClick={handleAddWaterQuick}
            variant="outline"
            size="sm"
            className="hidden sm:flex items-center gap-1.5 border-teal-500/30 text-teal-600 dark:text-teal-400 hover:bg-teal-500/10 rounded-full h-8"
          >
            <Droplet className="h-4 w-4 fill-current animate-bounce" />
            +250ml
          </Button>

          {/* Streak Indicator */}
          <div
            className="flex items-center gap-1 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-semibold"
            title="Daily Meal logging streak!"
          >
            <Flame className="h-4 w-4 fill-current animate-pulse text-amber-500" />
            <span>{streakCount} Day Streak</span>
          </div>

          {/* Theme Toggle */}
          <ThemeToggle />

          {/* Notifications Trigger */}
          <div className="relative">
            <button
              onClick={() => setIsNotifOpen(!isNotifOpen)}
              className="p-2 hover:bg-secondary rounded-full transition-colors relative"
            >
              <Bell className="h-5 w-5 text-foreground" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-destructive animate-ping" />
              )}
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-destructive" />
              )}
            </button>

            {/* Notifications Dropdown */}
            {isNotifOpen && (
              <div className="absolute right-0 mt-3 w-80 rounded-2xl border bg-card p-4 shadow-xl glass-card z-50 animate-in fade-in-50 slide-in-from-top-5 duration-200">
                <div className="flex items-center justify-between border-b border-border/20 pb-2 mb-2">
                  <h3 className="font-semibold text-sm">Notifications</h3>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="text-xs text-primary hover:underline flex items-center gap-1"
                    >
                      <Check className="h-3 w-3" /> Mark all read
                    </button>
                  )}
                </div>

                <div className="max-h-60 overflow-y-auto space-y-2 py-1">
                  {notifications.length === 0 ? (
                    <p className="text-xs text-muted-foreground text-center py-4">
                      No notifications yet.
                    </p>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`p-2.5 rounded-xl text-xs transition-colors ${
                          n.isRead ? "bg-transparent text-muted-foreground" : "bg-primary/10 text-foreground font-medium"
                        }`}
                      >
                        <p>{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Initial Avatar */}
          <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-primary to-emerald-500 text-white font-bold flex items-center justify-center text-xs shadow shadow-primary/20">
            {initial}
          </div>
        </div>
      </header>

      {/* Mobile Drawer Navigation Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-background/60 backdrop-blur-sm"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          {/* Menu Drawer */}
          <div className="relative w-72 h-full z-50 animate-in slide-in-from-left duration-250">
            <Sidebar onClose={() => setIsMobileMenuOpen(false)} className="h-full border-r-0" />
            <button
              onClick={() => setIsMobileMenuOpen(false)}
              className="absolute top-4 right-4 p-2 bg-secondary rounded-full text-foreground z-50 hover:bg-muted"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default Navbar;
