# VHS Firebase setup — Stage 4

This stage adds Firebase Email/Password Authentication and Firestore user profiles to the existing VHS DSA project.

## 1. Firebase configuration

`firebase-config.js` is already populated with the Firebase Web App configuration supplied for project `dsa-visualizer-eced6`.

This is frontend configuration, not a service-account private key. Do not add service-account JSON files, private keys, or passwords to this project.

## 2. Enable Email/Password sign-in

In Firebase Console:
1. Open **Authentication → Sign-in method**.
2. Confirm **Email/Password** is enabled.

The project currently provides Email/Password login and signup. Google sign-in is not exposed in the VHS UI in this stage, even if its provider is enabled in the console.

## 3. Publish Firestore Security Rules

The project includes `firestore.rules`.

In Firebase Console:
1. Open **Firestore Database → Rules**.
2. Replace the editor contents with the complete contents of `firestore.rules`.
3. Click **Publish**.

These rules let a signed-in user read and update only their own `/users/{uid}` profile and their own `progress` and `activity` subcollections. They do not provide leaderboard access.

## 4. Run the project locally

Do not open `index.html` directly with `file://`; Firebase ES modules should be served over HTTP.

From the `dsa-visualizer` project folder run:

```bash
python3 -m http.server 5500
```

Then open:

```text
http://localhost:5500
```

If Firebase reports `auth/unauthorized-domain`, open **Authentication → Settings → Authorized domains** and add `localhost`.

## 5. Test account flow

1. Open the local VHS site.
2. Select **Create account**.
3. Enter a display name, email and password (at least 6 characters).
4. Submit. Firebase Authentication should create the account.
5. The app creates `/users/{uid}` in Firestore with `uid`, `displayName`, `email`, `createdAt` and `lastLoginAt`.
6. Log out and sign in again. The app updates `lastLoginAt` and restores the session on refresh.

## Firestore profile structure

```text
users (collection)
  {uid} (document)
    uid: string
    displayName: string
    email: string
    createdAt: timestamp
    lastLoginAt: timestamp

    progress (subcollection; used in a later stage)
      {algorithmId}: user-specific progress document

    activity (subcollection; available for future activity events)
      {eventId}: user-specific activity document
```

## Current limitations

- Authentication and profile creation are implemented in this stage, but must be tested against the actual Firebase project after publishing the rules.
- Existing learning progress is still stored in browser local storage. Firestore progress synchronization is a later stage.
- No leaderboard, AI agent or AI assistant is included.
- This environment cannot validate your Firebase project's live credentials or deploy rules on your behalf.
