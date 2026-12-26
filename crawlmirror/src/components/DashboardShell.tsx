"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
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
import { EASE_OUT_EXPO, SPRING_SNAPPY } from "./ScrollReveal";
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
  fixKitBadge,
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
  fixKitBadge?: string;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isDashboard = pathname === "/dashboard";
  const isAgency = pathname === "/agency";
  const isAuth = pathname === "/auth";

  const navGroups = [
    {
      group: "Workspace",
      items: [
        {
          id: "scanner",
          label: "Site audit",
          href: "/dashboard",
          icon: ScanSearch,
          active: isDashboard && activeSection === "scanner",
          badge: undefined as string | undefined,
          onClick: () => {
            onSelectSection?.("scanner");
            setMobileOpen(false);
          },
        },
        {
          id: "patches",
          label: "Fix kit",
          href: "/dashboard#patches",
          icon: Code2,
          active: isDashboard && activeSection === "patches",
          badge: fixKitBadge,
          onClick: () => {
            onSelectSection?.("patches");
            setMobileOpen(false);
          },
        },
        {
          id: "agency",
          label: "Agency studio",
          href: "/agency",
          icon: Building2,
          active: isAgency,
          badge: undefined as string | undefined,
          onClick: () => setMobileOpen(false),
        },
      ],
    },
    {
      group: "Account",
      items: [
        {
          id: "pricing",
          label: "Passes",
          href: "/dashboard#pricing",
          icon: Sparkles,
          active: isDashboard && activeSection === "pricing",
          badge: undefined as string | undefined,
          onClick: () => {
            onSelectSection?.("pricing");
            setMobileOpen(false);
          },
        },
        {
          id: "auth",
          label: "Sign in",
          href: "/auth",
          icon: KeyRound,
          active: isAuth,
          badge: undefined as string | undefined,
          onClick: () => setMobileOpen(false),
        },
      ],
    },
  ];

  const renderSidebarInner = (isMobile = false) => {
    const compact = !isMobile && collapsed;

    return (
      <div className="flex h-full flex-col justify-between bg-[#F9F9F8] text-[#111111]">
        <div className="flex min-h-0 flex-1 flex-col">
          {/* Sidebar Brand Header */}
          <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#E2E2DF] px-4">
            <Link href="/" className="flex items-center gap-2.5 overflow-hidden">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#111111] text-white">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-[17px] w-[17px]"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="4" width="7" height="16" rx="1.5" />
                  <rect x="14" y="4" width="7" height="16" rx="1.5" strokeDasharray="2.5 2.5" />
                  <line x1="12" y1="2.5" x2="12" y2="21.5" />
                </svg>
              </div>
              {!compact && (
                <span className="truncate text-[16px] font-semibold tracking-[-0.025em] text-[#111111]">
                  CrawlMirror
                </span>
              )}
            </Link>

            {isMobile ? (
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="cursor-pointer rounded-lg p-1.5 text-[#57534E] transition-colors hover:bg-[#EAE8E4] hover:text-[#111111]"
                aria-label="Close navigation"
              >
                <X className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setCollapsed((c) => !c)}
                className="hidden h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[#E2E2DF] bg-[#FFFFFF] text-[#57534E] transition-colors hover:border-[#C9C7C2] hover:text-[#111111] lg:inline-flex"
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

          {/* Primary Navigation */}
          <nav aria-label="Workspace navigation" className="space-y-6 px-3 py-5">
            {navGroups.map((section) => (
              <div key={section.group}>
                {!compact && (
                  <div className="mb-2 px-3 font-code text-[10.5px] font-medium tracking-[0.06em] text-[#8E8983] uppercase">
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
                            transition={SPRING_SNAPPY}
                            className="absolute inset-0 rounded-xl border border-[#E2E2DF] bg-[#FFFFFF] shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
                          />
                        )}
                        <Icon
                          className={`relative z-10 h-4 w-4 shrink-0 transition-colors ${
                            item.active
                              ? "text-[#0055FF]"
                              : "text-[#78736F] group-hover:text-[#111111]"
                          }`}
                        />
                        {!compact && (
                          <span className="relative z-10 flex-1 truncate text-left">
                            {item.label}
                          </span>
                        )}
                        {!compact && item.badge && (
                          <span className="relative z-10 rounded-full bg-[#F2EFE9] px-2 py-0.5 font-code text-[11px] font-medium text-[#292524]">
                            {item.badge}
                          </span>
                        )}
                      </>
                    );

                    const classes = `group relative flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-[14px] font-medium transition-colors ${
                      item.active
                        ? "text-[#111111]"
                        : "text-[#57534E] hover:bg-[#EFECE7] hover:text-[#111111]"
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

          {/* Recent Audits */}
          {!compact && recentScans.length > 0 && (
            <div className="mx-3 mt-1 flex min-h-0 flex-1 flex-col border-t border-[#E5E4E1] pt-4">
              <div className="mb-2 flex items-center gap-1.5 px-2.5 font-code text-[10.5px] font-medium tracking-[0.06em] text-[#8E8983] uppercase">
                <Clock className="h-3.5 w-3.5" />
                Recent checks
              </div>
              <div className="code-scroll flex-1 space-y-1 overflow-y-auto pr-0.5">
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
                      className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] transition-colors ${
                        selected
                          ? "bg-[#FFFFFF] font-medium text-[#111111] shadow-[0_1px_2px_rgba(0,0,0,0.04)] ring-1 ring-[#E2E2DF]"
                          : "text-[#57534E] hover:bg-[#EFECE7] hover:text-[#111111]"
                      }`}
                    >
                      <span className="truncate">{scan.domain}</span>
                      <span
                        className={`shrink-0 font-code text-[12px] font-medium tabular-nums ${
                          scan.aiReadabilityScore < 55
                            ? "text-[#E5391D]"
                            : scan.aiReadabilityScore < 80
                              ? "text-[#B45309]"
                              : "text-[#14832B]"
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

        {/* Bottom Footer Link */}
        <div className="shrink-0 border-t border-[#E2E2DF] p-3">
          <Link
            href="/"
            title="Back to home"
            className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[14px] font-medium text-[#57534E] transition-colors hover:bg-[#EFECE7] hover:text-[#111111] ${
              compact ? "justify-center" : ""
            }`}
          >
            <Home className="h-4 w-4 shrink-0" />
            {!compact && <span>Back to home</span>}
          </Link>
        </div>
      </div>
    );
  };

  return (
    <div className="flex min-h-screen bg-[#F4F5F6] text-[#111111]">
      <motion.aside
        animate={{ width: collapsed ? 72 : 252 }}
        transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
        className="no-print sticky top-0 hidden h-screen shrink-0 border-r border-[#E2E2DF] lg:block"
      >
        {renderSidebarInner(false)}
      </motion.aside>

      <AnimatePresence>
        {mobileOpen && (
          <div className="no-print fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 bg-[#111111]/35 backdrop-blur-xs"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: -268 }}
              animate={{ x: 0 }}
              exit={{ x: -268 }}
              transition={{ duration: 0.26, ease: EASE_OUT_EXPO }}
              className="relative z-10 h-full w-64 border-r border-[#E2E2DF] bg-[#F9F9F8] shadow-xl"
            >
              {renderSidebarInner(true)}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#E2E2DF] bg-[#FFFFFF]/90 px-5 backdrop-blur-md sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#E2E2DF] bg-[#FFFFFF] text-[#57534E] transition-colors hover:bg-[#F6F5F4] hover:text-[#111111] lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-[17px] font-semibold tracking-[-0.02em] text-[#111111]">
                {pageTitle}
              </h1>
              {pageSubtitle && (
                <p className="hidden truncate text-[13px] text-[#78736F] sm:block">
                  {pageSubtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">{headerRight}</div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-7 sm:px-8 sm:py-9">
          {children}
        </main>
      </div>
    </div>
  );
}
