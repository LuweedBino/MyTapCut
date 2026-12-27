// Runs after the migrations in a production build (scripts/migrate.sh). When the site has no admin yet,
// gives ADMIN_EMAIL's account the admin role, keeping everything in it, or makes the account.
// It never sets a known password: "Forgot password?" on the sign-in page emails a link to choose one.
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const email = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
const db = new PrismaClient();
const lockedPassword = () => bcrypt.hash(randomBytes(32).toString("base64url"), 10);

try {
  if (!email) console.log("[admin] ADMIN_EMAIL isn't set, nothing to do.");
  else if (await db.creator.count({ where: { role: "admin" } })) console.log("[admin] The site already has an admin.");
  else {
    const account = await db.creator.findUnique({ where: { email } });
    if (account) {
      await db.creator.update({
        where: { id: account.id },
        // An unconfirmed email could belong to anyone who typed it, so whoever made that account is locked out.
        data: { role: "admin", pausedAt: null, signedOutAt: new Date(), ...(account.emailVerifiedAt ? {} : { passwordHash: await lockedPassword() }) },
      });
    } else await db.creator.create({ data: { email, displayName: "Admin", role: "admin", passwordHash: await lockedPassword() } });
    await db.adminLog.create({ data: { adminName: "MyTapCut", action: "Made the first admin account", target: email } });
    console.log(account ? "[admin] An existing account is now the admin." : "[admin] Made a new admin account.");
  }
} finally {
  await db.$disconnect();
}
