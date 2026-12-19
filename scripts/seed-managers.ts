import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient } from "mongodb";

const MANAGERS = [
  {
    name: "Rahim Chowdhury",
    email: "rahim.manager@example.com",
    businessName: "Royal Feast Catering",
    businessDescription:
      "Dhaka's trusted name for grand weddings and corporate banquets, serving traditional Bengali flavors for over 12 years.",
    businessAddress: "House 12, Road 5, Dhanmondi, Dhaka",
    businessPhone: "01711000001",
    businessImage:
      "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "Nusrat Jahan",
    email: "nusrat.manager@example.com",
    businessName: "Spice Garden Events",
    businessDescription:
      "Birthday, family and outdoor event specialists known for fresh ingredients and friendly, on-time service.",
    businessAddress: "Level 3, Gulshan Avenue, Gulshan, Dhaka",
    businessPhone: "01811000002",
    businessImage:
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=600&q=80",
  },
];

async function main() {
  const { MONGODB_URI, BETTER_AUTH_SECRET, MANAGER_PASSWORD } = process.env;

  const missing = Object.entries({ MONGODB_URI, BETTER_AUTH_SECRET, MANAGER_PASSWORD })
    .filter(([, value]) => !value)
    .map(([key]) => key);
  if (missing.length) throw new Error(`Missing in .env.local: ${missing.join(", ")}`);

  const client = new MongoClient(MONGODB_URI!);
  const db = client.db();

  const auth = betterAuth({
    secret: BETTER_AUTH_SECRET!,
    database: mongodbAdapter(db),
    emailAndPassword: { enabled: true },
  });

  const users = db.collection("user");

  for (const m of MANAGERS) {
    const email = m.email.toLowerCase();

    if (!(await users.findOne({ email }))) {
      await auth.api.signUpEmail({
        body: { name: m.name, email, password: MANAGER_PASSWORD! },
      });
      console.log(`Created ${email}`);
    }

    await users.updateOne(
      { email },
      {
        $set: {
          role: "manager",
          isActive: true,
          emailVerified: true,
          businessName: m.businessName,
          businessDescription: m.businessDescription,
          businessAddress: m.businessAddress,
          businessPhone: m.businessPhone,
          businessImage: m.businessImage,
          updatedAt: new Date(),
        },
      }
    );
    console.log(`${email} is now a manager (${m.businessName})`);
  }

  await client.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});