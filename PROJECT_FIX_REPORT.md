# Share Places repair report

## Application and roles

Share Places is a React single-page app backed by an Express REST API and MongoDB/Mongoose. Visitors can browse users and their shared places. Authenticated users can create places and edit or delete places they own. Place and profile images are uploaded to `BACKEND/uploads/images`; place addresses are geocoded with OpenStreetMap Nominatim and shown on a Leaflet map. The user-to-place relationship is stored in both the user's `places` array and each place's `creator` reference.

No prior audit report or separate requirements/issues tracker was present in the checked-in project files. The README and existing UI/API flows were used as the requirements baseline.

## Feature checklist

| Feature | Status | Evidence / limits |
|---|---|---|
| Browse users and their shared places | PASS (API), NOT TESTED (browser render) | Frontend URL returned HTTP 200; seeded user/place APIs passed live smoke tests. Browser-rendered DOM was not verified. |
| Fetch user detail for the places page | PASS | Live smoke test fetched all three users by ID and confirmed passwords were omitted. |
| Register and log in | PASS (login verified) | All three generated accounts logged in against local MongoDB. Signup with a new browser-selected profile image was not tested. |
| Create a place with an image | PASS | Live API smoke test uploaded an image, geocoded an address, and created a place in the isolated DB. |
| Edit owned places and update their address | PASS (title edit) | Live API smoke test edited and restored a seeded title. Address-changing edit was not tested. |
| Delete owned places | PASS | Live API smoke test deleted its created place and confirmed subsequent GET returned 404. |
| Empty users/places and image paths for seed data | PASS | Live DB contains place counts 2, 1, and 0; static image URL returned HTTP 200. Frontend URL helper tests pass for seed and upload paths. |
| Interactive maps | NOT TESTED (browser render) | Seeded coordinates are valid and returned by API; Leaflet map rendering itself was not browser-tested. |
| Authentication and owner authorization | PASS | Live smoke test logged in all accounts, rejected unauthenticated creation, rejected cross-owner edits, and allowed owner actions. |
| Isolated database seed and repeatability | PASS | Seed ran twice; database remained at 3 users/3 places with relationships 2, 1, and 0. |

## Manual-test environment (actual results)

- Dedicated Docker MongoDB container `share-places-manual-mongo` (`mongo:7`) is running, published only on `127.0.0.1:27017`, with named volume `share-places-manual-test-data`. Backend and frontend dev servers also bind only to `127.0.0.1`.
- Database: `share_places_manual_test`. The existing `BACKEND/.env` pointing to cloud database `sharePlaces` was not modified or used by the app launcher or manual seed.
- Backend launcher `BACKEND/start-local.js` loads ignored `BACKEND/.env.manual-test` and refuses non-local hosts or any database name other than `share_places_manual_test`. The config was created locally with a random development JWT key; it is not tracked.
- Idempotent command `cd BACKEND; npm run seed:manual-test` created 3 users and 3 places. Repeating it kept the same totals. No admin/staff roles exist in the models; all three accounts use the implemented `user` flow.
- Passwords are randomly generated and stored outside Git at `%LOCALAPPDATA%\SharePlaces\manual-test-credentials.json`. Its parent directory ACL is restricted to the current Windows user and SYSTEM. The report does not contain passwords.
- Backend is running on `http://localhost:6300`; frontend is running on `http://localhost:3000`.
- Live checks: frontend root HTTP 200; `GET /api/users` HTTP 200; seeded static image HTTP 200; CORS preflight HTTP 204 with the expected localhost origin; API smoke passed user list/detail, all logins, place reads including an empty list, unauthorized actions, create/upload/geocode, edit, delete, and post-delete 404.
- The API smoke test created and deleted its temporary record. Seed data is intact. No migration scripts exist; Mongoose creates indexes on connection.

## Problems found and repairs

### High

- **Image uploads were misconfigured.** Multer was given a numeric `limits` value instead of an options object and used `__filename` instead of its `filename` storage callback. Profile and place uploads could fail or be stored incorrectly. Fixed callback, destination, and 500 KB limit; missing images, unsupported image types, and Multer upload errors now return client error status codes.
- **Configured frontend calls could use an undefined URL.** Added localhost defaults while retaining environment overrides and supplied frontend/backend `.env.example` files.
- **Geocoding silently saved a hard-coded New York location for unrelated or failed lookups.** It now returns 422 when the address has no result and 503 when the provider fails. Address edits no longer save a new address with stale coordinates.
- **Place update dereferenced a missing document.** It now responds 404 for an absent place and malformed IDs instead of throwing.
- **Local standalone MongoDB could not run place create/delete transactions.** Replaced replica-set-only transactions with regular writes. Create cleans up a saved place if linking it to the user fails; delete restores the user reference if deleting the place fails.
- **Users could not be fetched by ID.** The places page already called this endpoint, but the API did not implement it. Added the endpoint and returns no password data.
- **Place creation returned an inconsistent ID shape.** Live API testing found the frontend-required `id` virtual missing from create responses. Responses now use the same getter serialization as place reads.
- **Windows upload paths were persisted with backslashes.** Live upload testing found image URLs could become malformed on Windows. Stored paths now use forward slashes; image cleanup remains filesystem-compatible.
- **Development logs printed full user documents, including password hashes.** Removed those debug logs.
- **Cross-origin preflight requests had no explicit success response.** OPTIONS now returns 204.
- **Logout retained the current token in React state.** It now clears token, user ID, expiry, and storage. Malformed stored auth JSON is discarded safely.
- **Seeded image filenames did not include the static uploads path.** Added a shared asset URL helper that handles both seed filenames and API upload paths.

### Medium

- Login and place update inputs did not have complete backend validation; added email/password checks and trimmed required fields.
- Map rendering treated coordinate value `0` as missing; it now checks for finite numeric coordinates.
- Place listing now distinguishes a missing user from a user with no places, and displays the user name for empty lists.
- HTTP request failures with non-JSON bodies are handled, and completed/aborted request controllers are removed from the active list.
- Missing `JWT_KEY` now fails startup with a clear message. The normal backend launcher and manual seed explicitly load the isolated local configuration rather than the existing cloud `.env`.

### Low / existing limitations

- Existing README instructions mention `.env.example` files that were absent; examples are now present. Startup still requires a locally running MongoDB or a configured `MONGODB_URI`.
- Legacy seed scripts delete existing users and places; they were not run. Manual testing used the dedicated guarded, idempotent seed script.
- Nominatim availability and rate limits depend on the external service; its outage now surfaces as a retryable error.
- `npm audit` reports remaining frontend build/test dependency advisories after the React Scripts upgrade. See verification below; no forced dependency overrides were applied where npm recommended incompatible or invalid versions.

## Dependency and verification results

- Root `npm audit fix`: **PASS**, 0 vulnerabilities reported.
- Backend `npm audit --omit=dev`: **PASS**, 0 vulnerabilities. Full backend audit retains 2 moderate findings in development tooling (`nodemon`/`minimatch`).
- Frontend: upgraded `react-scripts` from 3.2.0 to 5.0.1 after the audit identified critical/high findings in the old build chain. Frontend tests and production build pass after the upgrade. Audit still reports **29** dependency-tree findings (9 low, 4 moderate, 16 high, 0 critical), largely in the legacy CRA/SVGR/Workbox/Jest dependency chain. npm's suggested forced remediation did not map to a valid compatible React Scripts version, so it was not applied.
- Backend unit tests: **PASS**, 4/4. Covers successful geocoding, no-result behavior, provider outage behavior, and missing bearer authentication. Geocoding unit calls are mocked.
- Frontend tests: **PASS**, 2/2. Covers seeded and uploaded image URL handling.
- Local API smoke tests: **PASS**, 8 workflow checks against the running app and isolated MongoDB. Includes real login, ownership, image upload, live geocoding, create/edit/delete, and relationship reads.
- Frontend production build: **PASS**, compiled successfully with no ESLint warnings after the CRA 5 upgrade.
- Backend syntax check: **PASS**, all backend JavaScript source files passed `node --check` after installs completed.
- Mongo-backed workflows: **PASS** against the dedicated local Docker database. The frontend's DOM was not automated in a browser; its URL returned HTTP 200 and API/CORS/static assets were verified independently.
- Git diff whitespace check: **PASS** after final edits.

## Files changed

- Backend: `app.js`, `start-local.js`, `seed-manual-test.js`, `smoke-manual-test.js`, `controllers/places-controllers.js`, `controllers/users-controllers.js`, `middleware/check-auth.js`, `middleware/file-upload.js`, `routes/places-route.js`, `routes/users-routes.js`, `util/location.js`, `package.json`, `package-lock.json`, `.env.example`, and `test/core.test.js`.
- Frontend: `package.json`, `package-lock.json`, `.env.example`, `src/components/places/components/PlaceItem.js`, `src/components/places/pages/NewPlace.js`, `src/components/places/pages/UpdatePlace.js`, `src/components/places/pages/UserPlaces.js`, `src/components/shared/UIElements/Map.js`, `src/components/shared/hooks/auth-hook.js`, `src/components/shared/hooks/http-hook.js`, `src/components/shared/Navigation/MainNavigation.js`, `src/components/shared/util/api-config.js`, `src/components/shared/util/api-config.test.js`, `src/components/user/components/UserItem.js`, `src/components/user/pages/Auth.js`, `src/components/user/pages/Users.js`.
- Root: `.gitignore`, `README.md`, `BACKEND/SEED_DATA_README.md`, `PROJECT_FIX_REPORT.md`.

## Local startup and manual verification

1. Node.js 18 or newer and Docker Desktop are required. Dependencies are installed; if needed, run `npm run install-all`.
2. The current `share-places-manual-mongo` container and `share-places-manual-test-data` volume are running. After a Docker restart, run `docker start share-places-manual-mongo`.
3. On a fresh checkout, copy `BACKEND/.env.example` to `BACKEND/.env.manual-test`. Keep `MONGODB_URI=mongodb://127.0.0.1:27017/share_places_manual_test`; set a random local `JWT_KEY`. The normal `npm start`/`npm run dev` launcher refuses any other DB host/name.
4. Seed or safely repeat seed with `cd BACKEND; npm run seed:manual-test`. It preserves unrelated records. Account passwords are in `%LOCALAPPDATA%\SharePlaces\manual-test-credentials.json`.
5. Start/restart app services from the repo root with `npm run dev`; stop them with Ctrl+C. URLs: frontend `http://localhost:3000`, API `http://localhost:6300/api`, users endpoint `http://localhost:6300/api/users`.
6. Run live API smoke checks with `cd BACKEND; npm run smoke:manual-test`. This creates and deletes a temporary API place and geocodes an address.
7. Manually verify browse users, open a user's places (including the empty account), log in/out, create a place with an image/address, view its map, edit an owned place, delete it, and confirm another account cannot edit or delete it. Signup with a new profile image and an address-changing edit remain useful manual checks.

No deployment, push, merge, or production database changes were performed.
