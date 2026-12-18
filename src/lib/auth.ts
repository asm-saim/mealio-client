import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { jwt } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { db } from "./mongodb";

const appUrl = process.env.BETTER_AUTH_URL!;

export const auth = betterAuth({
  appName: "Mealio",
  baseURL: appUrl,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: [appUrl],
  database: mongodbAdapter(db),

  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // refresh once a day
  },

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 64,
    autoSignIn: true,
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      prompt: "select_account",
    },
  },

  user: {
    additionalFields: {
      // input: false means a client can NEVER send these values
      role: { type: "string", required: false, defaultValue: "customer", input: false },
      isActive: { type: "boolean", required: false, defaultValue: true, input: false },
      phone: { type: "string", required: false },
    },
  },

  // Server-side password strength (the form checks the same rules in Part 6)
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") return;
      const password = String(ctx.body?.password ?? "");
      if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password)) {
        throw new APIError("BAD_REQUEST", {
          message: "Password must include an uppercase letter, a lowercase letter and a number",
        });
      }
    }),
  },

  databaseHooks: {
    user: {
      create: {
        // Every new account (email or Google) starts as an active customer
        before: async (user) => ({
          data: { ...user, role: "customer", isActive: true },
        }),
      },
    },
    session: {
      create: {
        // Deactivated users cannot log in
        before: async (session, ctx) => {
          const user = await ctx?.context.internalAdapter.findUserById(session.userId);
          if (user && (user as { isActive?: boolean }).isActive === false) {
            throw new APIError("FORBIDDEN", {
              message: "Your account has been deactivated. Please contact support.",
            });
          }
          return { data: session };
        },
      },
    },
  },

  plugins: [
    jwt({
      jwt: {
        issuer: appUrl,
        audience: appUrl,
        expirationTime: "15m",
        // Claims Express will read in Part 4
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          name: user.name,
          role: (user as { role?: string }).role ?? "customer",
          isActive: (user as { isActive?: boolean }).isActive ?? true,
        }),
      },
    }),
    nextCookies(), // keep this last
  ],
});