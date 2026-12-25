import { convexBetterAuthNextJs } from "@convex-dev/better-auth/nextjs";

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
const convexSiteUrl = process.env.NEXT_PUBLIC_CONVEX_SITE_URL;

export const isConvexAuthConfigured = Boolean(convexUrl && convexSiteUrl);

const authNext = isConvexAuthConfigured
  ? convexBetterAuthNextJs({
      convexUrl: convexUrl!,
      convexSiteUrl: convexSiteUrl!,
    })
  : null;

export const authHandler = authNext?.handler ?? null;

export async function getServerAuthToken(): Promise<string | undefined> {
  if (!authNext) return undefined;
  try {
    return await authNext.getToken();
  } catch {
    return undefined;
  }
}

export async function isServerAuthenticated(): Promise<boolean> {
  if (!authNext) return false;
  try {
    return await authNext.isAuthenticated();
  } catch {
    return false;
  }
}
