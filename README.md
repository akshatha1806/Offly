# Offly

Log shop visits with or without a connection. The list shows visits made today in the phone’s local time, newest first. Shop name and outcome are required. Notes are optional.

## Run

Install dependencies with `npm ci`. Connect an Android phone or start an emulator, then run `npm run build` to install the Offly development build and start Metro. On macOS, use `npm run build:ios` for iOS.

For later sessions, run `npm start` and open Offly on the device. Metro targets the development client. Rebuild after adding native dependencies or changing native configuration.

## Try an offline visit

1. Open the app and enable airplane mode with Wi-Fi off.
2. Log a visit. Look for **Pending** on its card.
3. Close and reopen the installed app. The visit should still be pending. For a development build, keep Metro reachable when launching, or use a release build for a fully disconnected restart.
4. Restore connectivity. The card should change to **Synced**.

## Where visits go after sync

**Synced** means the phone saved a second copy in AsyncStorage. The current `localStub` simulates a backend. No visit data leaves the device.

For a visit with ID `123`, [visitService.ts](src/features/visits/services/visitService.ts) performs three writes in order.

1. **Save** — `saveVisit()` writes the original record to `visits.v1.123` with `synced: false` before the form closes.
2. **Simulate delivery** — `localStub()` writes the visit details to `stub.123` without the `synced` flag. Retrying replaces the same copy.
3. **Confirm** — Once the stub write succeeds, `syncVisits()` updates `visits.v1.123` to `synced: true`.

`readVisits()` only reads keys starting with `visits.v1.`, so the stub copy never creates a duplicate row. `TodayScreen` filters the list to today's visits but passes pending visits from all days to sync.

While `TodayScreen` is mounted, sync runs when connectivity is available. Failed visits stay pending and retry after 15 seconds. You can also tap **Retry**. There is no background sync service.

**Clearing app data removes both copies.** Uninstalling the app also removes its local storage. Offly has no remote backup.

**haven't used Expo-sqlite** as there were only limited amount of data.
