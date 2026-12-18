# VHS static website deployment

This build is a static website. It does not require Python, a virtual
environment, Piper, a voice-model download, or a separate narration API.

## Option A — Render Static Site

1. Push the contents of this folder to a GitHub repository.
2. Sign in at https://dashboard.render.com/.
3. Select **New + → Static Site**.
4. Connect the VHS GitHub repository.
5. Set the branch to `main` (or your chosen branch).
6. Set **Root Directory** to blank if the VHS files are in the repository root.
   If they are inside a subfolder, enter that subfolder.
7. Leave **Build Command** empty.
8. Set **Publish Directory** to `.`.
9. Create the Static Site and wait for deployment.
10. Open the `*.onrender.com` URL provided by Render.

No Render Web Service is needed. Do not create a Python service.

## Option B — Firebase Hosting

1. Install the Firebase CLI: `npm install -g firebase-tools`.
2. Sign in: `firebase login`.
3. From this project directory, select the existing Firebase project:
   `firebase use dsa-visualizer-eced6`.
4. Deploy: `firebase deploy --only hosting`.
5. Open the Hosting URL printed by Firebase.

The included `firebase.json` publishes this folder as a static website.
Firestore rules are not changed by this Hosting-only deployment. Review and
deploy Firestore rules separately if needed.

## Option C — GitHub Pages

1. Push this folder's contents to a GitHub repository.
2. Open repository **Settings → Pages**.
3. Under Build and deployment, choose **Deploy from a branch**.
4. Select the `main` branch and `/ (root)` folder.
5. Save and wait for the Pages URL.

## Firebase Authentication setup

The Firebase web configuration is already in `firebase-config.js`.

After hosting, open Firebase Console → Authentication → Settings →
Authorized domains and add the exact hosting domain (for example,
`your-site.onrender.com`). Keep Firestore security rules restrictive.
The Firebase web API key is a client identifier, not a substitute for
Firestore Security Rules.

## Narration behaviour

Narration uses the browser's `SpeechSynthesis` API. The website selects an
English voice with a best-effort preference for names commonly associated
with feminine voices. The browser does not expose a dependable gender field,
so the selected voice may be masculine or neutral on some devices. The exact
voice and quality can differ across operating systems and browsers.

Narration speed is adjusted with the visualizer speed control. Pausing,
changing steps, leaving a visualizer, or turning narration off cancels the
current utterance. Playback advances after the browser reports that speech
has ended.

## Important limitations

- Firebase login and Firestore require an internet connection.
- Progress labelled "Saved on this device" remains browser-local unless the
  application separately writes it to Firestore.
- Test the site using its hosted HTTPS URL, not only by double-clicking
  `index.html`.
- Test narration in Chrome and Firefox on the target devices. Browser voices
  are not identical or guaranteed to include a feminine English voice.
