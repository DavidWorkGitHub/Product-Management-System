# Test Plan

## Purpose
Check every page and API route of the Product Management System works, handles bad input safely, and keeps the database consistent.

## Approach
- Tests were drafted with AI assistance from the assignment brief, then reviewed and run against the live application.
- Tool: **Vitest**. Tests run against the live app (`npm run dev`) and PocketBase, so they exercise the real stack.
- Every test that creates data cleans it up afterwards.

## Scope
| Area | File | What is checked |
|---|---|---|
| Pages | `pages.test.js` | Home, Products, Add, View, Edit, Admin all load (HTTP 200); unknown product gives 404; home shows Redis text source; add form has every field including photo |
| API CRUD and images | `api.test.js` | Create, read, update, delete; data exists in PocketBase; valid photo upload is stored and served; unsupported photo type is rejected |
| Input variation | `inputs.test.js` | Long, short, numeric, wildcard, SQL-style, HTML/script, unicode/emoji strings; bad prices (negative, text, empty, huge) |
| Validation | `inputs.test.js` | Missing fields rejected with 400; invalid JSON rejected |
| Seed data | `api.test.js` | The 10 baseline laptop models exist (4 Dell, 4 Lenovo, 2 Acer); additional user-created products are allowed |

## Pre-conditions
PocketBase running and seeded (`npm run seed`), app running on `NEXT_PUBLIC_BASE_URL` (default http://localhost:3000).

## Run
```
npm run dev      # terminal 1
npm test         # terminal 2
```
