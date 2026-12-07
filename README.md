# Process Hub mobile app

This is the React Native and Expo client for the Process Hub backend. `App.tsx` initializes providers; the main app coordinator is in `src/app/ProcessHubApp.tsx`. Shared controls and extracted screens live in `src/components/` and `src/features/`.

See [the backend contract review](docs/backend-contract-review.md) for the current API boundaries and mobile implementation gaps.

Install dependencies with `npm ci`. The app uses Uniwind and Tailwind CSS for native utility styles; Metro is configured in `metro.config.js`, and shared brand colors are in `global.css`. Existing React Native styles remain in `src/styles.ts` while screens are migrated. Restart Expo with `npx expo start --clear` after changing Metro or utility configuration.

Start the backend, then run the mobile client:

```powershell
cd D:\sunvika\process_hub\process_hub_mobileApp
npm start
```

Open the app in a compatible Expo client or an Android/iOS emulator. The API address is set by `EXPO_PUBLIC_API_URL` in `.env`. For a physical phone, use the computer's current Wi-Fi address and ensure the phone can reach port 5001; `localhost` refers to the phone itself. Update the address whenever the computer's network address changes. Use HTTPS outside local development.

`EXPO_PUBLIC_API_URL` is bundled into the app and must contain only the public backend address, never credentials. Release builds require an HTTPS API URL. Requests time out after 30 seconds; if a write times out, check its result before repeating it. Configure the backend and gateway to avoid redirects for authenticated requests; redirect behavior must still be verified on each native platform.

Sign in with a separate Process Hub account. The first MD credentials are in the backend's ignored `.env` under `BOOTSTRAP_MD_EMAIL` and `BOOTSTRAP_MD_PASSWORD`; change the initial password after signing in. Use Load more cases to fetch additional pages. Search and summary counts cover loaded cases. Customer searches return up to 50 matches.

To see all three projects in VS Code, open `D:\sunvika\process_hub\process_hub_backend\process_hub.code-workspace`.

## Mobile workflow and verification

Sign in with a Process Hub email address, mobile number or employee ID. The session is kept in memory; sign in again after the app closes. Signing out clears local state immediately; if server revocation cannot be confirmed, the app reports that the server session may remain active. Customer creation, case work, document review, camera and file uploads, follow-ups, the phone dialer and role-scoped dashboards use the configured backend. The backend controls which actions are available.

A status retry on the same open case screen uses the same idempotency key. If a photo or certificate upload is interrupted, use Retry upload or Cancel upload on that screen; attempts are not saved as an offline queue. Successfully scanned pending uploads can be removed before completing a stage.

Run `npm run typecheck` to check types. Android export checks compilation, but verify camera, file selection, phone dialing, permissions, network interruptions and actual uploads on a physical device. Push notifications and refresh tokens require backend support and are not currently available.

The shared response parser and authentication validation can be checked with `node --experimental-transform-types tests/api.test.mjs` and `node --experimental-transform-types tests/auth.test.mjs` on Node.js 24. Screen state and case workflows still live largely in the main coordinator and need further feature extraction and integration testing.
