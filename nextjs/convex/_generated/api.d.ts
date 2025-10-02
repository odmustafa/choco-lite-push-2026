/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";
import type * as adminUsers from "../adminUsers.js";
import type * as applicationNotifications from "../applicationNotifications.js";
import type * as applicationPhotos from "../applicationPhotos.js";
import type * as artistApplicationDrafts from "../artistApplicationDrafts.js";
import type * as artistApplications from "../artistApplications.js";
import type * as badgeSystem from "../badgeSystem.js";
import type * as cities from "../cities.js";
import type * as contactForms from "../contactForms.js";
import type * as crons from "../crons.js";
import type * as eventbriteAccounts from "../eventbriteAccounts.js";
import type * as files from "../files.js";
import type * as integrations from "../integrations.js";
import type * as migrations from "../migrations.js";
import type * as musicSpotlight from "../musicSpotlight.js";
import type * as profiles from "../profiles.js";
import type * as shows from "../shows.js";
import type * as spotlight from "../spotlight.js";
import type * as userArtwork from "../userArtwork.js";
import type * as userBadges from "../userBadges.js";
import type * as users from "../users.js";
import type * as utils_normalize from "../utils/normalize.js";
import type * as vendorApplicationDrafts from "../vendorApplicationDrafts.js";
import type * as vendorApplications from "../vendorApplications.js";
import type * as venues from "../venues.js";
import type * as wittyMessages from "../wittyMessages.js";

/**
 * A utility for referencing Convex functions in your app's API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
declare const fullApi: ApiFromModules<{
  adminUsers: typeof adminUsers;
  applicationNotifications: typeof applicationNotifications;
  applicationPhotos: typeof applicationPhotos;
  artistApplicationDrafts: typeof artistApplicationDrafts;
  artistApplications: typeof artistApplications;
  badgeSystem: typeof badgeSystem;
  cities: typeof cities;
  contactForms: typeof contactForms;
  crons: typeof crons;
  eventbriteAccounts: typeof eventbriteAccounts;
  files: typeof files;
  integrations: typeof integrations;
  migrations: typeof migrations;
  musicSpotlight: typeof musicSpotlight;
  profiles: typeof profiles;
  shows: typeof shows;
  spotlight: typeof spotlight;
  userArtwork: typeof userArtwork;
  userBadges: typeof userBadges;
  users: typeof users;
  "utils/normalize": typeof utils_normalize;
  vendorApplicationDrafts: typeof vendorApplicationDrafts;
  vendorApplications: typeof vendorApplications;
  venues: typeof venues;
  wittyMessages: typeof wittyMessages;
}>;
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;
