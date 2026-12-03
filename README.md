# Process Hub mobile app

This is the React Native and Expo client for the Process Hub backend. The application screens are implemented in `App.tsx`.

Start the backend, then run the mobile client:

```powershell
cd D:\sunvika\process_hub\process_hub_mobileApp
npm start
```

Open the app in a compatible Expo client or an Android/iOS emulator. The API address is set by `EXPO_PUBLIC_API_URL` in `.env`. For a physical phone, use the computer's current Wi-Fi address and ensure the phone can reach port 5001; `localhost` refers to the phone itself. Update the address whenever the computer's network address changes. Use HTTPS outside local development.

Sign in with a separate Process Hub account. The first MD credentials are in the backend's ignored `.env` under `BOOTSTRAP_MD_EMAIL` and `BOOTSTRAP_MD_PASSWORD`; change the initial password after signing in. Use Load more cases to fetch additional pages. Search and summary counts cover loaded cases. Customer searches return up to 50 matches.

To see all three projects in VS Code, open `D:\sunvika\process_hub\process_hub_backend\process_hub.code-workspace`.

## Mobile workflow and verification

Sign in with a Process Hub email address, mobile number or employee ID. The session is kept in memory; sign in again after the app closes. Customer creation, case work, document review, camera and file uploads, follow-ups, the phone dialer and role-scoped dashboards use the configured backend. The backend controls which actions are available.

A status retry on the same open case screen uses the same idempotency key. If a photo or certificate upload is interrupted, use Retry upload or Cancel upload on that screen; attempts are not saved as an offline queue. Successfully scanned pending uploads can be removed before completing a stage.

Run `npm run typecheck` to check types. Android export checks compilation, but verify camera, file selection, phone dialing, permissions, network interruptions and actual uploads on a physical device. Push notifications and refresh tokens require backend support and are not currently available.
