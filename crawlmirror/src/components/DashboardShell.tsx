"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code2,
  Home,
  KeyRound,
  Menu,
  ScanSearch,
  Sparkles,
  X,
} from "lucide-react";
import type { ScanReport } from "@/lib/types";

export type DashboardSection = "scanner" | "patches" | "pricing";

export function DashboardShell({
  children,
  activeSection = "scanner",
  onSelectSection,
  recentScans = [],
  activeReportId,
  onSelectScan,
  headerRight,
  pageTitle,
  pageSubtitle,
}: {
  children: ReactNode;
  activeSection?: DashboardSection;
  onSelectSection?: (section: DashboardSection) => void;
  recentScans?: ScanReport[];
  activeReportId?: string;
  onSelectScan?: (scan: ScanReport) => void;
  headerRight?: ReactNode;
  pageTitle: string;
  pageSubtitle?: string;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isDashboard = pathname === "/dashboard";
  const isAgency = pathname === "/agency";
  const isAuth = pathname === "/auth";

  const navItems = [
    {
      group: "OBSERVATORY",
      items: [
        {
          id: "scanner",
          index: "01",
          label: "X-Ray Scanner",
          href: "/dashboard",
          icon: ScanSearch,
          active: isDashboard && activeSection === "scanner",
          onClick: () => {
            onSelectSection?.("scanner");
            setMobileOpen(false);
          },
        },
        {
          id: "patches",
          index: "02",
          label: "Fix Kit & Patches",
          href: "/dashboard#patches",
          icon: Code2,
          active: isDashboard && activeSection === "patches",
          onClick: () => {
            onSelectSection?.("patches");
            setMobileOpen(false);
          },
        },
      ],
    },
    {
      group: "AGENCY",
      items: [
        {
          id: "agency",
          index: "03",
          label: "White-Label Studio",
          href: "/agency",
          icon: Building2,
          active: isAgency,
          onClick: () => setMobileOpen(false),
        },
      ],
    },
    {
      group: "WORKSPACE",
      items: [
        {
          id: "pricing",
          index: "04",
          label: "Passes & Billing",
          href: "/dashboard#pricing",
          icon: Sparkles,
          active: isDashboard && activeSection === "pricing",
          onClick: () => {
            onSelectSection?.("pricing");
            setMobileOpen(false);
          },
        },
        {
          id: "auth",
          index: "05",
          label: "Account & Sync",
          href: "/auth",
          icon: KeyRound,
          active: isAuth,
          onClick: () => setMobileOpen(false),
        },
      ],
    },
  ];

  const renderSidebarInner = (isMobile = false) => {
    const compact = !isMobile && collapsed;

    return (
      <div className="flex h-full flex-col justify-between bg-[#161514] text-white">
        {/* Top Brand + Collapse */}
        <div>
          <div className="flex h-16 items-center justify-between border-b border-white/[0.08] px-4">
            <Link href="/" className="group flex items-center gap-2.5 overflow-hidden">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#FF6600]/40 bg-[#FF6600] text-[#111010] shadow-[0_0_18px_rgba(255,102,0,0.22)] transition-transform group-hover:scale-[1.03]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-4.5 w-4.5"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="4" width="7" height="16" rx="1.5" />
                  <rect x="14" y="4" width="7" height="16" rx="1.5" strokeDasharray="2.5 2.5" />
                  <line x1="12" y1="2.5" x2="12" y2="21.5" />
                </svg>
              </div>
              {!compact && (
                <div className="flex flex-col leading-none">
                  <span className="text-[15px] font-medium tracking-tight text-white">
                    CrawlMirror
                  </span>
                  <span className="mt-0.5 font-code text-[10px] uppercase tracking-[0.14em] text-white/48">
                    AI CRAWLER OPS
                  </span>
                </div>
              )}
            </Link>

            {isMobile ? (
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-md p-1.5 text-white/60 hover:bg-white/5 hover:text-white"
                aria-label="Close navigation menu"
              >
                <X className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setCollapsed((c) => !c)}
                className="hidden h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-white/[0.08] bg-[#1E1B19] text-white/60 transition-colors hover:border-[#443F3D] hover:text-white lg:inline-flex"
                title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              >
                {collapsed ? (
                  <ChevronRight className="h-3.5 w-3.5" />
                ) : (
                  <ChevronLeft className="h-3.5 w-3.5" />
                )}
              </button>
            )}
          </div>

          {/* Grouped Vertical Navigation */}
          <nav className="space-y-5 px-3 py-5">
            {navItems.map((section) => (
              <div key={section.group}>
                {!compact && (
                  <div className="mb-2 px-2.5 font-code text-[10px] font-medium uppercase tracking-[0.16em] text-white/40">
                    {section.group}
                  </div>
                )}
                <div className="space-y-1">
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    const isLocalAction =
                      isDashboard &&
                      (item.id === "scanner" || item.id === "patches" || item.id === "pricing") &&
                      Boolean(onSelectSection);

                    const content = (
                      <>
                        {item.active && (
                          <motion.span
                            layoutId={isMobile ? "mobile-nav-pill" : "sidebar-active-pill"}
                            transition={{ type: "spring", stiffness: 360, damping: 32 }}
                            className="absolute inset-0 rounded-md border border-[#443F3D] bg-[#272320]"
                          />
                        )}
                        {item.active && (
                          <span className="absolute top-1.5 bottom-1.5 left-0 w-[2.5px] rounded-r bg-[#FF6600]" />
                        )}
                        <Icon
                          className={`relative z-10 h-4 w-4 shrink-0 ${
                            item.active ? "text-[#FF6600]" : "text-white/55 group-hover:text-white"
                          }`}
                        />
                        {!compact && (
                          <>
                            <span className="relative z-10 flex-1 truncate">{item.label}</span>
                            <span
                              className={`relative z-10 font-code text-[10px] ${
                                item.active ? "text-[#FF6600]" : "text-white/30"
                              }`}
                            >
                              {item.index}
                            </span>
                          </>
                        )}
                      </>
                    );

                    const classes = `group relative flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors ${
                      item.active ? "text-white" : "text-white/64 hover:bg-white/[0.04] hover:text-white"
                    } ${compact ? "justify-center" : ""}`;

                    if (isLocalAction) {
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={item.onClick}
                          title={compact ? item.label : undefined}
                          className={classes}
                        >
                          {content}
                        </button>
                      );
                    }

                    return (
                      <Link
                        key={item.id}
                        href={item.href}
                        onClick={item.onClick}
                        title={compact ? item.label : undefined}
                        className={classes}
                      >
                        {content}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          {/* Recent Live Scans in Sidebar */}
          {!compact && recentScans.length > 0 && (
            <div className="mx-3 mt-1 border-t border-white/[0.08] pt-4">
              <div className="mb-2 flex items-center gap-1.5 px-2 font-code text-[10px] uppercase tracking-[0.16em] text-white/40">
                <Clock className="h-3 w-3" />
                Recent Scans
              </div>
              <div className="code-scroll max-h-44 space-y-1 overflow-y-auto pr-0.5">
                {recentScans.slice(0, 8).map((scan) => {
                  const selected = scan.id === activeReportId;
                  return (
                    <button
                      key={scan.id}
                      type="button"
                      onClick={() => {
                        onSelectScan?.(scan);
                        setMobileOpen(false);
                      }}
                      className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition-colors ${
                        selected
                          ? "bg-[#272320] text-white"
                          : "text-white/60 hover:bg-white/[0.04] hover:text-white"
                      }`}
                    >
                      <span className="truncate">{scan.domain}</span>
                      <span
                        className={`shrink-0 font-code text-[10px] font-semibold tabular-nums ${
                          scan.aiReadabilityScore < 55
                            ? "text-[#FF6600]"
                            : scan.aiReadabilityScore < 80
                              ? "text-[#FFB020]"
                              : "text-[#66F646]"
                        }`}
                      >
                        {scan.aiReadabilityScore}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Engine Status & Landing Link */}
        <div className="border-t border-white/[0.08] p-3">
          {!compact && (
            <div className="mb-2.5 rounded-md border border-[#443F3D]/70 bg-[#1E1B19] px-3 py-2.5">
              <div className="flex items-center justify-between">
                <span className="font-code text-[10px] uppercase tracking-[0.14em] text-white/55">
                  Context.dev Engine
                </span>
                <span className="inline-flex items-center gap-1.5 font-code text-[10px] text-[#66F646]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#66F646]" />
                  ONLINE
                </span>
              </div>
              <p className="mt-1 text-[11px] text-white/50">
                Dual-pass JS render + OAI-SearchBot diff active.
              </p>
            </div>
          )}

          <Link
            href="/"
            title="Overview Landing Page"
            className={`flex items-center gap-2 rounded-md px-2.5 py-2 font-code text-[11px] uppercase tracking-[0.1em] text-white/60 transition-colors hover:bg-white/[0.05] hover:text-white ${
              compact ? "justify-center" : ""
            }`}
          >
            <Home className="h-3.5 w-3.5 shrink-0" />
            {!compact && <span>Overview Site</span>}
          </Link>
        </div>
      </div>
    );
  };

  return (
    <div className="flex min-h-screen bg-[#111010] text-white">
      {/* Desktop Left Vertical Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 72 : 256 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="no-print sticky top-0 hidden h-screen shrink-0 border-r border-white/[0.08] lg:block"
      >
        {renderSidebarInner(false)}
      </motion.aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 h-full w-68 border-r border-white/[0.1] bg-[#161514]">
            {renderSidebarInner(true)}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Context Bar */}
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-white/[0.08] bg-[#111010]/90 px-4 backdrop-blur-md sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-white/[0.1] bg-[#1E1B19] text-white/80 hover:text-white lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-sm font-medium tracking-tight text-white sm:text-base">
                {pageTitle}
              </h1>
              {pageSubtitle && (
                <p className="hidden truncate font-code text-[11px] text-white/48 sm:block">
                  {pageSubtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">{headerRight}</div>
        </header>

        <main className="mx-auto w-full max-w-[1260px] flex-1 px-4 py-7 sm:px-7">
          {children}
        </main>
      </div>
    </div>
  );
}
