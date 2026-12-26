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
import { EASE_OUT_EXPO } from "./ScrollReveal";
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
          active: false,
          badge: undefined as string | undefined,
          onClick: () => setMobileOpen(false),
        },
      ],
    },
  ];

  const renderSidebarInner = (isMobile = false) => {
    const compact = !isMobile && collapsed;

    return (
      <div className="flex h-full flex-col justify-between bg-white text-[#0F172A]">
        <div className="flex min-h-0 flex-1 flex-col">
          {/* Sidebar Brand Header */}
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#E2E8F0] px-4">
            <Link href="/" className="flex items-center gap-2.5 overflow-hidden">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0F172A] text-white">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-4 w-4"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="4" width="7" height="16" rx="1.2" />
                  <rect x="14" y="4" width="7" height="16" rx="1.2" strokeDasharray="2.5 2.5" />
                  <line x1="12" y1="2.5" x2="12" y2="21.5" stroke="#60A5FA" />
                </svg>
              </div>
              {!compact && (
                <span className="truncate text-[15px] font-bold tracking-[-0.025em] text-[#0F172A]">
                  CrawlMirror
                </span>
              )}
            </Link>

            {isMobile ? (
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="cursor-pointer rounded-lg p-1.5 text-[#64748B] transition-colors hover:bg-[#F2F4F7] hover:text-[#0F172A]"
                aria-label="Close navigation"
              >
                <X className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setCollapsed((c) => !c)}
                className="hidden h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-[#E2E8F0] bg-[#FAFAFB] text-[#64748B] transition-colors hover:border-[#CBD5E1] hover:text-[#0F172A] lg:inline-flex"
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
          <nav aria-label="Workspace navigation" className="space-y-5 px-3 py-4">
            {navGroups.map((section) => (
              <div key={section.group}>
                {!compact && (
                  <div className="mb-1.5 px-2.5 text-[11px] font-semibold text-[#94A3B8]">
                    {section.group}
                  </div>
                )}
                <div className="space-y-0.5">
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    const isLocalAction =
                      isDashboard &&
                      (item.id === "scanner" || item.id === "patches" || item.id === "pricing") &&
                      Boolean(onSelectSection);

                    const classes = `group flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] font-medium transition-colors ${
                      item.active
                        ? "bg-[#EFF6FF] text-[#1D4ED8] ring-1 ring-[#BFDBFE]/80"
                        : "text-[#475569] hover:bg-[#F2F4F7] hover:text-[#0F172A]"
                    } ${compact ? "justify-center" : ""}`;

                    const content = (
                      <>
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            item.active
                              ? "text-[#2563EB]"
                              : "text-[#64748B] group-hover:text-[#0F172A]"
                          }`}
                        />
                        {!compact && <span className="flex-1 truncate text-left">{item.label}</span>}
                        {!compact && item.badge && (
                          <span
                            className={`rounded-md px-1.5 py-0.5 font-code text-[11px] font-semibold ${
                              item.active
                                ? "bg-white text-[#1D4ED8]"
                                : "bg-[#F2F4F7] text-[#334155]"
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </>
                    );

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
            <div className="mx-3 mt-1 flex min-h-0 flex-1 flex-col border-t border-[#E2E8F0] pt-4">
              <div className="mb-2 flex items-center gap-1.5 px-2.5 text-[11px] font-semibold text-[#94A3B8]">
                <Clock className="h-3.5 w-3.5" />
                Recent checks
              </div>
              <div className="code-scroll flex-1 space-y-0.5 overflow-y-auto pr-0.5">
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
                      className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-[13px] transition-colors ${
                        selected
                          ? "bg-[#F2F4F7] font-semibold text-[#0F172A]"
                          : "text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
                      }`}
                    >
                      <span className="truncate">{scan.domain}</span>
                      <span
                        className={`shrink-0 rounded px-1.5 py-0.5 font-code text-[11px] font-semibold tabular-nums ${
                          scan.aiReadabilityScore < 55
                            ? "bg-[#FEF2F2] text-[#DC2626]"
                            : scan.aiReadabilityScore < 80
                              ? "bg-[#FFFBEB] text-[#D97706]"
                              : "bg-[#ECFDF5] text-[#059669]"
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
        <div className="shrink-0 border-t border-[#E2E8F0] p-3">
          <Link
            href="/"
            title="Back to home"
            className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] font-medium text-[#475569] transition-colors hover:bg-[#F2F4F7] hover:text-[#0F172A] ${
              compact ? "justify-center" : ""
            }`}
          >
            <Home className="h-4 w-4 shrink-0 text-[#64748B]" />
            {!compact && <span>Back to home</span>}
          </Link>
        </div>
      </div>
    );
  };

  return (
    <div className="flex min-h-screen bg-[#FAFAFB] text-[#0F172A]">
      <motion.aside
        animate={{ width: collapsed ? 68 : 244 }}
        transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
        className="no-print sticky top-0 hidden h-screen shrink-0 border-r border-[#E2E8F0] bg-white lg:block"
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
              transition={{ duration: 0.16 }}
              className="fixed inset-0 bg-[#0F172A]/40 backdrop-blur-xs"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
              className="relative z-10 h-full w-64 border-r border-[#E2E8F0] bg-white shadow-xl"
            >
              {renderSidebarInner(true)}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-[#E2E8F0] bg-white/92 px-5 backdrop-blur-md sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#475569] transition-colors hover:bg-[#F2F4F7] hover:text-[#0F172A] lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex min-w-0 items-baseline gap-2.5">
              <h1 className="truncate text-[15.5px] font-bold tracking-[-0.02em] text-[#0F172A]">
                {pageTitle}
              </h1>
              {pageSubtitle && (
                <p className="hidden truncate text-[13px] text-[#64748B] md:block">
                  {pageSubtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">{headerRight}</div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-6 sm:px-8 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
