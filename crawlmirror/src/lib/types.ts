export type PlatformType = "shopify" | "nextjs" | "wordpress" | "webflow" | "custom";
export type SeverityLevel = "critical" | "high" | "medium" | "pass";
export type FindingCategory =
  | "shopify_sold_out_leak"
  | "js_blindness"
  | "robots_block"
  | "pdf_trap"
  | "schema_gap"
  | "stale_ai_pricing"
  | "llms_txt_missing";

export type PlanTier = "free" | "founder_79" | "agency_249" | "unlimited_499";

export interface AuditFinding {
  id: string;
  category: FindingCategory;
  severity: SeverityLevel;
  title: string;
  summary: string;
  evidence: string;
  revenueImpact: string;
  fixSummary: string;
}

export interface RobotRuleStatus {
  bot: string;
  owner: string;
  purpose: "live_search" | "training";
  status: "allowed" | "blocked" | "unspecified";
  ruleMatched?: string;
}

export interface PdfTrap {
  url: string;
  label: string;
  extractedSnippet?: string;
}

export interface BrandProfile {
  title?: string;
  logoUrl?: string;
  primaryColor?: string;
  description?: string;
}

export interface LiveAiPricingCheck {
  quotedSummary: string;
  sources: string[];
  potentialMismatch: boolean;
}

export interface PatchBundle {
  shopifyLiquidPatch: string;
  robotsTxtPatch: string;
  llmsTxtContent: string;
  jsonLdPatch: string;
  smokingGunEmail: string;
  agencyPitchBullets: string[];
}

export interface ScanReport {
  id: string;
  shareSlug: string;
  targetUrl: string;
  domain: string;
  platform: PlatformType;
  status: "running" | "completed" | "failed";
  isUnlocked: boolean;
  aiReadabilityScore: number;
  contentLossPercent: number;
  humanWordCount: number;
  rawBotWordCount: number;
  shopifySoldOutLeak: boolean;
  shopifySoldOutSnippets: string[];
  renderedMarkdownPreview: string;
  rawBotTextPreview: string;
  screenshotUrl?: string;
  robotsTxtFound: boolean;
  robotsRules: RobotRuleStatus[];
  llmsTxtFound: boolean;
  pdfTraps: PdfTrap[];
  schemaTypesFound: string[];
  findings: AuditFinding[];
  brandProfile?: BrandProfile;
  liveAiPricingCheck?: LiveAiPricingCheck;
  patchBundle: PatchBundle;
  contextDevCreditsUsed: number;
  scanMode: "live_keyless" | "live_api" | "fallback";
  createdAt: number;
}

export interface AgencyBrandSettings {
  agencyName: string;
  agencyLogoUrl: string;
  agencyAccentColor: string;
  agencyFooterCta: string;
  byoContextDevKey?: string;
}
