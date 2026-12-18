# Offly

Offly lets you record shop visits on your phone, even without internet. **Every visit is saved to SQLite first.** You can close the app and come back later.

## Log a visit

1. On **Today’s visits**, tap **Log a visit**.
2. Enter the **Shop name** and **Outcome** (for example, “Order placed”). Each allows up to 120 characters.
3. Add an optional note of up to 2,000 characters.
4. Tap **Save visit** to return to the updated list, or **Cancel** to leave without saving.

Offly highlights missing required fields. If saving fails, the form stays open so you can check your phone’s storage and try again.

## View today’s visits

The list shows the newest visit first. Each card shows the time, shop, outcome, note (if provided), and sync status. If the list fails to load, tap **Retry**.

Offly uses your phone’s local date. When the day changes, yesterday’s visits leave the list but stay saved. The pending count includes earlier days, so it can be higher than the number of cards you see.

Offly follows your phone’s light or dark mode. It supports English and Hindi, restores a saved language preference, and otherwise uses the phone’s language when supported. The fallback is English.

## What the sync messages mean

**Sync is currently a simulation.** Offly saves a second copy on the same phone in AsyncStorage. There is no server upload or remote backup. Clearing app data or uninstalling Offly can erase your visits.

| Message | What it means |
| --- | --- |
| Offline | You can still log and view visits. |
| Pending | The visit is saved in SQLite and waiting to sync. |
| Syncing… | Offly is making a local copy of each pending visit. |
| Synced | The copy succeeded and Offly updated the original visit’s status in SQLite. |
| Sync failed | Failed visits stay pending. Tap **Retry** or wait 15 seconds for another attempt while online. |

The Today screen starts sync when the phone is online and visits are pending. If only one visit fails, Offly retries just that visit. There is no separate background sync service.

## How the code works

| File | What it does |
| --- | --- |
| [LogVisitScreen.tsx](src/features/visits/screens/LogVisitScreen.tsx) | Displays the form and closes it after a successful save. |
| [useVisitForm.ts](src/features/visits/hooks/useVisitForm.ts) | Tracks input and checks the fields before saving. |
| [useSaveVisit.ts](src/features/visits/queries/useSaveVisit.ts) | Starts the save and tells React Query to refresh the list. |
| [visitService.ts](src/features/visits/services/visitService.ts) | Saves and reads visits, simulates delivery, and marks successful visits as synced. |
| [visitDatabase.ts](src/features/visits/services/visitDatabase.ts) | Opens the SQLite database, imports older data, and inserts visits. |
| [useVisits.ts](src/features/visits/queries/useVisits.ts) | Loads today’s visits and any pending visits from other days. |
| [visitKeys.ts](src/features/visits/queries/visitKeys.ts) | Gives React Query a key for each day so it can find and refresh cached lists. |
| [useVisitSync.ts](src/features/visits/queries/useVisitSync.ts) | Checks connectivity, starts sync, tracks progress, and schedules retries. |
| [TodayScreen.tsx](src/features/visits/screens/TodayScreen.tsx) | Shows today’s cards, the pending count, and retry controls. |

### Upgrading from AsyncStorage

The first time Offly opens `visits.db`, it imports older `visits.v1.*` records into the `visits` table. It keeps each visit’s ID, time, details, and sync status. If any record fails validation, SQLite rolls back the entire import. The original records remain in AsyncStorage.

After a successful import, Offly skips it on later launches. New visits go straight into SQLite. AsyncStorage still holds the language preference and simulated sync copies.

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
