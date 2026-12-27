import { cache } from "react";
import { db } from "./db";

// Site-wide choices from the admin page (/dashboard/admin/settings). One row, id 1; no row = these defaults.
export const DEFAULTS = { signupsOpen: true, aiOn: true, aiPerDay: 0, vaultGb: 5, notice: "" };

/** Read once per page load. */
export const getSettings = cache(async () => (await db.siteSettings.findUnique({ where: { id: 1 } })) ?? DEFAULTS);

/** Media Vault space each account gets, in bytes. */
export const vaultQuota = async () => (await getSettings()).vaultGb * 1024 ** 3;
