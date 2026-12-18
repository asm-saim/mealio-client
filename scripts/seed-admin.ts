import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient } from "mongodb";

async function main() {
  // 1. Read environment variables
  const {
    MONGODB_URI,
    BETTER_AUTH_SECRET,
    ADMIN_NAME,
    ADMIN_EMAIL,
    ADMIN_PASSWORD,
  } = process.env;

  // 2. Check which required variables are missing
  const missing = Object.entries({
    MONGODB_URI,
    BETTER_AUTH_SECRET,
    ADMIN_EMAIL,
    ADMIN_PASSWORD,
  })
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missing.length) {
    throw new Error(`Missing environment variables: ${missing.join(", ")}`);
  }

  // 3. Narrowing for TypeScript
  const uri = MONGODB_URI!;
  const secret = BETTER_AUTH_SECRET!;
  const adminEmail = ADMIN_EMAIL!;
  const adminPassword = ADMIN_PASSWORD!;

  // 4. Connect to MongoDB
  const client = new MongoClient(uri);

  try {
    await client.connect();

    const db = client.db();

    // 5. Initialize BetterAuth
    const auth = betterAuth({
      secret,
      database: mongodbAdapter(db),
      emailAndPassword: { enabled: true },
    });

    const users = db.collection("user");
    const email = adminEmail.toLowerCase();

    // 6. Create admin if the user doesn't exist
    if (!(await users.findOne({ email }))) {
      await auth.api.signUpEmail({
        body: {
          name: ADMIN_NAME || "Mealio Admin",
          email,
          password: adminPassword,
        },
      });

      console.log(`Created user ${email}`);
    } else {
      console.log(`User ${email} already exists, promoting to admin`);
    }

    // 7. Promote user to admin
    await users.updateOne(
      { email },
      {
        $set: {
          role: "admin",
          isActive: true,
          emailVerified: true,
          updatedAt: new Date(),
        },
      }
    );

    console.log(`${email} is now an admin`);
  } finally {
    await client.close();
  }
}

main().catch((err) => {
  console.error("Admin seed failed:", err);
  process.exit(1);
});