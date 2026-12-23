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
  trustedOrigins: [appUrl, "http://localhost:3000", "http://127.0.0.1:3000"],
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


  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      const isSignUp = ctx.path === "/sign-up/email";
      const isUpdate = ctx.path === "/update-user";
      if (!isSignUp && !isUpdate) return;

      const body = (ctx.body ?? {}) as Record<string, unknown>;
      const fail = (message: string): never => {
        throw new APIError("BAD_REQUEST", { message });
      };

      if (isUpdate && ("role" in body || "isActive" in body)) {
        fail("You can't change that field");
      }

      if (isSignUp || body.name !== undefined) {
        const name = String(body.name ?? "").trim();
        if (name.length < 2 || name.length > 60) fail("Name must be between 2 and 60 characters");
      }

      if (isSignUp) {
        const password = String(body.password ?? "");
        if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password)) {
          fail("Password must include an uppercase letter, a lowercase letter and a number");
        }
      }

      if (body.phone && !/^(\+?88)?01[3-9]\d{8}$/.test(String(body.phone))) {
        fail("Enter a valid Bangladeshi mobile number");
      }

      if (body.image && !/^https:\/\//.test(String(body.image))) {
        fail("Profile image must be a valid https URL");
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