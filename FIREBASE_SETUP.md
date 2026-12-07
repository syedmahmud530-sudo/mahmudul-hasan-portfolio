# Online games setup

The Games page uses Firebase Realtime Database for online rooms.

## Current project

- Firebase project: `boosko-e0a2c`
- Realtime Database region: Singapore (`asia-southeast1`)
- Anonymous sign-in is enabled with 30-day account cleanup.
- GitHub Pages and Netlify hosting domains are authorized for sign-in.
- The database rules in `firebase/database.rules.json` are published.
- The public web app configuration is in `js/firebase-config.js`.

The web configuration is public client configuration, not a service-account key. Never add a service-account JSON file or private key to this repository. Room play uses anonymous accounts and nicknames; do not enter personal information as a nickname.

## Reconfiguring or deploying

For another Firebase project, register a Web app, create a Realtime Database, enable Anonymous sign-in, and copy its public Web configuration into `js/firebase-config.js`. Publish the rules from `firebase/database.rules.json` in Realtime Database.

Add each hosting domain to Firebase Authentication's authorized domains. The room rules limit access to signed-in guests; share private room codes only with the intended players.
