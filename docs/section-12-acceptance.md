# Section 12 acceptance results

Checked on 2026-12-07 with Node.js 24 on Windows. Backend integration checks use the existing compiled sibling backend, disposable local MongoDB databases, synthetic records, mocked S3 and a fake malware scanner. They do not exercise the mobile app UI or production infrastructure.

## Checks completed

- `npm run typecheck`: passed.
- `npm test`: 19 tests passed after the screen extraction. These exercise transport and safe error parsing, all ten roles' navigation rules, loaded-case filtering, role-specific dashboard filters, authentication helpers, exact status retry, upload request bytes and input validation. Network interruptions are simulated; this is not a device UI test.
- `npm run test:backend-security`: passed synthetic case pagination, unauthenticated and manipulated requests, cross-customer isolation, reassignment, role change and logout/session revocation.
- `npm run test:backend-acceptance`: passed the sibling backend's identity, workflow, admin/bank, financial, materials, installation, subsidy, dashboard, lifecycle and import suites. The synthetic accounts across these suites include all ten roles. The backend lifecycle covered six verified customer documents, a first partial payment, vendor dispatch, 20 clean photo uploads, DCR and metering, subsidy, and the remaining payment without restarting installation. Existing backend suites also exercise duplicate UTR, stale versions, role scope, malware rejection and same-content upload retry. These are backend tests, not an end-to-end mobile test.
- Android and iOS Expo bundle exports: passed. These are JavaScript/Hermes bundle exports, not installable development or release builds.

## Not completed in this environment

- Android native project generation initially stalled at Expo's `withPackageRefactor` step. A targeted Windows glob workaround now generates the project in an isolated staging directory and refuses to overwrite an existing Android directory. With a checksum-verified Java 17 toolchain and Gradle distribution, the debug build compiled the Expo and React Native Gradle plugins but failed during app configuration: the installed Android NDK 27.1.12297006 is incomplete and lacks `source.properties`. Install or repair that NDK with Android Studio's SDK Manager and rerun the build. No APK was produced, and no connected Android device was reported by `adb devices`.
- iOS native builds require macOS and Xcode, which are unavailable on this Windows host. No iOS device test was run.
- Mobile UI sign-in, expiry, logout/user switching, role-specific screens, stage visibility, pagination, all case workflows, upload retry/cancel, permission denial, app backgrounding, low storage and screen-reader/large-text behavior remain to be verified on Android and iOS devices. The tests above do not establish those behaviors.
- Native redirect and token handling, real storage and scanner integration, production rate limiting, credentials, and the deployed network path remain unverified. The fake scanner and mocked S3 results do not establish production readiness.

Before release, run the mobile workflows with synthetic accounts on both platforms, including offline/interrupted status and upload actions, cancellation, camera and multiple-photo selection, PDF selection, dialer, temporary-file cleanup, accessibility and slow-network/low-storage conditions. Verify all required backend error states (`401`, `403`, `404`, `409`, `429`, `503`) in the running app and repeat the lifecycle with dedicated test storage and scanning.
