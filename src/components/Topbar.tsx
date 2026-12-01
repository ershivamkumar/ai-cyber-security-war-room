"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, Circle, Play, CheckCircle2, AlertCircle, Menu } from "lucide-react";
import { api, HealthStatus } from "@/lib/api";
import { useNavigation } from "@/components/NavigationContext";

export default function Topbar() {
  const router = useRouter();
  const { toggleMobileMenu } = useNavigation();
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [activeCount, setActiveCount] = useState<number>(0);
  const [seeding, setSeeding] = useState(false);
  const [seedSuccess, setSeedSuccess] = useState(false);
  const [seedError, setSeedError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const checkStatus = async () => {
      try {
        const [healthData, statsData] = await Promise.all([
          api.getHealth(),
          api.getDashboardStats().catch(() => null),
        ]);
        if (isMounted) {
          setHealth(healthData);
          if (statsData) {
            setActiveCount(statsData.active_incidents || 0);
          }
        }
      } catch {
        if (isMounted) setHealth(null);
      }
    };

    checkStatus();
    const timer = setInterval(checkStatus, 30000);
    return () => {
      isMounted = false;
      clearInterval(timer);
    };
  }, []);

  const handleSeedAttack = async () => {
    try {
      setSeeding(true);
      setSeedError(null);
      const res = await api.simulateDemoAttack();
      setSeedSuccess(true);
      setTimeout(() => {
        setSeedSuccess(false);
        if (res?.incident_id) {
          router.push(`/incidents/${res.incident_id}`);
        } else {
          router.refresh();
        }
      }, 900);
    } catch (e) {
      console.error("Failed to simulate attack:", e);
      setSeedError("Backend is waking up or unreachable. Please retry in a moment.");
      setTimeout(() => setSeedError(null), 5000);
    } finally {
      setSeeding(false);
    }
  };

  const isOnline = health?.status === "healthy";

  return (
    <header className="fixed left-0 right-0 top-0 z-30 flex h-20 items-center justify-between border-b border-zinc-800 bg-zinc-950/95 px-4 backdrop-blur sm:px-6 lg:left-64 lg:px-8">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={toggleMobileMenu}
          aria-label="Open navigation menu"
          className="rounded-lg border border-zinc-800 bg-zinc-900 p-2 text-zinc-300 transition hover:bg-zinc-800 hover:text-white lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <p className="hidden text-[10px] uppercase tracking-widest text-zinc-500 sm:block sm:text-xs">
            Security Operations Center
          </p>
          <h2 className="truncate text-sm font-semibold text-white sm:mt-0.5 sm:text-lg">
            AI Cyber Security War Room
          </h2>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        {seedError && (
          <div className="hidden items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs text-red-300 xl:flex">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>{seedError}</span>
          </div>
        )}

        {/* Synthetic Attack Seed Action */}
        <button
          onClick={handleSeedAttack}
          disabled={seeding}
          className="flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-1.5 text-xs font-medium text-red-300 transition hover:bg-red-500/20 disabled:opacity-50 sm:gap-2 sm:px-3"
          title="Simulate multi-stage SOC attack scenario through XGBoost & Isolation Forest"
        >
          {seedSuccess ? (
            <>
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-emerald-400">Attack Simulated!</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 fill-red-400 text-red-400" />
              <span className="hidden sm:inline">
                {seeding ? "Simulating..." : "Simulate SOC Attacks"}
              </span>
              <span className="sm:hidden">
                {seeding ? "Running..." : "Simulate"}
              </span>
            </>
          )}
        </button>

        {/* System status */}
        <div
          className={`hidden items-center gap-2 rounded-full border px-3 py-1.5 md:flex ${
            isOnline
              ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-400"
              : "border-yellow-500/20 bg-yellow-500/5 text-yellow-400"
          }`}
          title={
            isOnline
              ? `Database: ${health?.database_dialect || "connected"} | XGBoost: ${health?.models?.xgboost_detector} | Isolation Forest: ${health?.models?.isolation_forest}`
              : "Connecting to SOC backend API..."
          }
        >
          <Circle
            className={`h-2 w-2 ${
              isOnline
                ? "fill-emerald-400 text-emerald-400"
                : "animate-pulse fill-yellow-400 text-yellow-400"
            }`}
          />
          <span className="text-xs font-medium whitespace-nowrap">
            {isOnline ? "SOC ENGINE LIVE" : "CONNECTING API..."}
          </span>
        </div>

        {/* Active Incidents Shortcut */}
        <Link
          href="/incidents"
          className="relative rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-900 hover:text-white"
          title="View Active Incidents"
        >
          <Bell className="h-5 w-5" />
          {activeCount > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white">
              {activeCount}
            </span>
          )}
        </Link>
      </div>
    </header>
  );
}
