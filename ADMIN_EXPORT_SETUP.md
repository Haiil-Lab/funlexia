# Admin CSV Export Setup

## 1. Set the administrator email in Firestore rules

Open `firestore.rules` and replace:

```txt
"admin@funlexia.com"
```

with the real email address for the administrator.

These rules:
- allow players to create `gameSessions`
- block updates and deletes
- allow reads only for the signed-in administrator email

## 2. Publish the rules

If you use the Firebase CLI:

```bash
firebase deploy --only firestore:rules --project your-project-id
```

If you prefer, paste the same rules directly in the Firebase Console.

## 3. Create the admin user

In Firebase Authentication:
- enable **Email/Password**
- create the admin user with the same email used in `firestore.rules`

## 4. Open the admin export page

Open:

```txt
/admin
```

Sign in with the admin account, then click **Download CSV export**.

The CSV is generated directly in the browser from Firestore, so this setup does **not** require Blaze or Cloud Functions.

## CSV output

The exported file uses simple column labels such as:

- `Player name`
- `Session started at`
- `Session ended at`
- `Completion status`
- `Total score`
- `Total time in seconds`
- `Number of correct answers`
- `Accuracy rate`
- `Score in Activity 1`
- `Retries in Posttest question 5`

## Notes

- Security comes from **Firebase Authentication + Firestore Rules**, not just hiding the page in the UI.
- If you change the admin email later, update both Firebase Authentication and `firestore.rules`.
- The old `functions/` folder is no longer part of the active export flow and can be ignored.
