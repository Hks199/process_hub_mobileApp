# Sunvika Process Hub mobile app

React Native, TypeScript and Expo client for the existing Process Hub backend. The project uses Uniwind and Tailwind CSS for native utility styles, with Metro configuration in `metro.config.js` and brand colors in `global.css`. Existing React Native styles remain in `src/styles.ts`. The application entry point is `App.tsx`; pipeline, dashboard, profile, authentication and notification screens are separated under `src/features`, while case and workflow coordination still lives in `src/app/ProcessHubApp.tsx`.

## Prerequisites and installation

- Node.js and npm compatible with the project's Expo SDK. The checks recorded in this repository used Node.js 24.
- The existing Process Hub backend, running in a separate terminal with its own configuration. Use a disposable or dedicated test environment and synthetic data for development.
- For Android native builds: Android Studio, its Android SDK, a compatible JDK, and an emulator or connected device. For iOS native builds: macOS, Xcode, CocoaPods and an iOS simulator or connected device.

From this project directory, install the versions in `package-lock.json`:

```powershell
cd D:\sunvika\process_hub\process_hub_mobileApp
npm ci
```

After changing Metro or the Uniwind configuration, restart the development server with `npx expo start --clear`.

## Configure the API

Copy the development template to `.env` and replace the example address with the reachable backend URL:

```powershell
Copy-Item .env.example .env
```

Set `EXPO_PUBLIC_API_URL` to an address ending in `/api/v1`, for example `http://<computer-lan-ip>:5001/api/v1`. On a physical phone, use a network address reachable from the phone and allow the backend port through the computer's firewall. `localhost` on a phone refers to the phone. Android emulators normally reach the host through `10.0.2.2`; an iOS simulator can use the Mac's localhost. These addresses assume the backend listens on the appropriate interface and port.

The app reads this value when Expo bundles it. Public Expo variables are included in the app and must never contain passwords, tokens, signing keys or other secrets. Deployed API URLs must use HTTPS. `.env.production.example` is a template only: supply the real public production URL in the release build environment. Keep local `.env` files and production credentials out of the repository and test fixtures.

## Start and build

Start the backend, then start Metro:

```powershell
npm start
```

Open the project in a compatible Expo client or development build. On an Android emulator, an iOS simulator on macOS, or a connected device, the Expo CLI can also compile and install a local debug app:

```powershell
npx expo run:android
# On macOS with Xcode:
npx expo run:ios
```

The first native run generates `android` or `ios` if the directory does not already exist. On Windows, `npm run prebuild:android` provides a targeted workaround for an Expo Windows path issue observed during Android project generation; run it before `npx expo run:android`. It does not clear an existing native project. Use `--device` to select a connected device. A debug app needs Metro while developing. Expo's optional `expo-dev-client` package is not currently installed; install and configure it separately if a custom development client is needed. See [Expo's local development guide](https://docs.expo.dev/guides/local-app-development/).

For a local release-mode compilation, use `npx expo run:android --variant release` or, on macOS, `npx expo run:ios --configuration Release`. These commands do not by themselves establish store-ready signing. Configure the organization's signing credentials securely and follow [Expo's local production guide](https://docs.expo.dev/guides/local-app-production/) before distributing a release.

For EAS cloud builds, first associate this source with the organization's Expo project and configure the project using EAS CLI. `eas build:configure` creates an `eas.json` with build profiles; review those profiles, select the public API URL for the intended environment, and configure signing before running `eas build --platform android --profile preview` or `eas build --platform ios --profile preview`. Internal iOS distribution requires the appropriate Apple account, provisioning and registered devices. Production profiles and store submission require the organization's approval and credentials. See [Expo build profiles](https://docs.expo.dev/build/eas-json/) and [internal distribution](https://docs.expo.dev/build/internal-distribution/).

Android's application ID is `com.sunvika.processhub`. The current app configuration does not specify `ios.bundleIdentifier`; the organization must supply its existing, authorized Apple bundle identifier and signing credentials before an iOS build or distribution. Do not guess or change an established application identity.

An Expo bundle export checks JavaScript/Hermes compilation; it is not an installable app or a device test:

```powershell
npx expo export --platform android --output-dir dist-android
npx expo export --platform ios --output-dir dist-ios
```

Android native generation previously stalled during Expo's package-refactor step on Windows; the `prebuild:android` workaround was verified in an isolated staging directory. See [acceptance results](docs/section-12-acceptance.md) for the latest build and device-test status before treating this source as release ready.

## Implemented workflows and backend assumptions

The app includes sign-in and session management; role-scoped pipeline, dashboard and customer creation/search; case details, review and documents; assignments, bank progress and disbursements; materials, vendor dispatch, installation and DCR uploads; metering and subsidy stages; follow-ups, in-app notifications, user management, settings and master data. Available controls depend on the signed-in role and backend responses. Search and pipeline counts cover cases loaded on the device; management-customer search returns at most 50 results.

The backend is authoritative for access, case visibility, transitions, document readiness, file scanning and finance rules. The mobile client uses `/api/v1`, memory-only bearer sessions, backend-provided available actions and versioned transition commands. There is no refresh-token or push-notification API. `SUBSIDY_DONE` is not treated as a general project-completion calculation. See the [backend contract review](docs/backend-contract-review.md) for details.

Status retries retain the same command and idempotency key while the session remains open. Interrupted file uploads retain the prepared bytes in memory for retry or cancellation; they are not a persistent offline queue. An interrupted registration without an upload ID cannot be recovered from the clean-pending list. Picker copies are removed when recognized and safe; the OS may retain temporary cache files after an app crash or termination. Do not use production customer files, database records or credentials as development fixtures.

## Tests and remaining verification

```powershell
npm run typecheck
npm test
npm run test:backend-security
npm run test:backend-acceptance
```

The backend commands require `mongod` and the compiled sibling backend at `../process_hub_backend`. The acceptance command also requires ports 27091 and 27092 to be free. It starts isolated local MongoDB instances, uses synthetic records, and mocks storage and malware scanning. The mobile test command uses Node.js 24's experimental TypeScript transformation.

The latest checks passed TypeScript, 19 mobile unit tests, synthetic backend access and lifecycle tests, and Android/iOS bundle exports. Real Android and iOS device testing, installable builds, native redirect behavior, and integration with the intended storage and scanner remain open. The most recent registry audit reported three moderate affected packages in the Expo dependency chain; npm's suggested fix was a breaking Expo downgrade. Run `npm audit --offline=false` for current advisories and review compatible updates rather than forcing a downgrade. Details and test limits are in [Section 12 acceptance results](docs/section-12-acceptance.md).
