/* eslint-disable */
/**
 * Generated API types (offline stub; overwritten automatically by `npx convex dev`).
 */
import type * as auditAction from "../auditAction.js";
import type * as auth from "../auth.js";
import type * as purchases from "../purchases.js";
import type * as scans from "../scans.js";
import type * as workspaces from "../workspaces.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";
import type { ComponentApi as BetterAuthComponentApi } from "@convex-dev/better-auth/_generated/component.js";

declare const fullApi: ApiFromModules<{
  auditAction: typeof auditAction;
  auth: typeof auth;
  purchases: typeof purchases;
  scans: typeof scans;
  workspaces: typeof workspaces;
}>;

export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;
export declare const components: {
  betterAuth: BetterAuthComponentApi<"betterAuth">;
};
