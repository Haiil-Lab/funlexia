import admin from "firebase-admin";

if (!process.env.ADMIN_EMAIL) {
  console.error("Missing ADMIN_EMAIL. Run with ADMIN_EMAIL=admin@example.com npm run set-admin");
  process.exit(1);
}

admin.initializeApp();

const email = process.env.ADMIN_EMAIL;

async function run() {
  const user = await admin.auth().getUserByEmail(email);
  const currentClaims = user.customClaims ?? {};

  await admin.auth().setCustomUserClaims(user.uid, {
    ...currentClaims,
    admin: true,
  });

  console.log(`Admin claim set for ${email} (${user.uid})`);
}

run().catch((error) => {
  console.error("Failed to set admin claim", error);
  process.exit(1);
});
