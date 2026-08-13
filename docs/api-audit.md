# Voices of Africa — REST API Audit

Date: 2026-08-05
Scope: backend only. No frontend repository exists in this workspace, so the `frontend-usage` column of the original audit sheet is **N/A** for every endpoint.

## 1. Method

Every endpoint in the target REST API spec was checked against the Express 5 + TypeScript + Prisma 7 (TiDB) backend at `src/`. Verification used:

- Route inventory from `src/routes/v1/*.routes.ts` and `src/routes/index.ts` (mounts under `/api/v1`).
- Integration tests (`tests/integration/*.test.ts`, Jest + supertest, run in-band against the TiDB database).
- `npm run typecheck` (tsc) across the whole repo.

Result: the API is now **spec-complete for the backend**. Nothing in the spec is unimplemented.

## 2. Conventions used by every endpoint

- Prefix: `/api/v1`. `src/routes/index.ts` mounts each resource router.
- Response envelope: `{ success, message, data }` (`src/utils/ApiResponse.ts`). Errors: `{ success: false, message, errors? }` with proper status codes.
- Validation: Zod 4 schemas in `src/validators/*`, applied via `validate(schema, "body" | "query" | "params")`. Validated query objects land on `req.validatedQuery` (Express 5 exposes `req.query` as getter-only).
- Layering: controllers → services → repositories. New handlers follow this shape.
- Auth: `authenticate` (Bearer), `optionalAuth`, `authorize(...roles)` with roles `USER | AUTHOR | MODERATOR | ADMIN` (`src/constants.ts`). Staff = MODERATOR or ADMIN.
- Ownership rules: authors may mutate their own stories/chapters/comments; moderators/admins may moderate or delete content platform-wide.

## 3. Bugs found and fixed

### 3.1 Catalog mount bug (canonical `/categories` and `/tags` 404)
`catalog.routes.ts` defines `/categories` and `/tags` internally, so it had to be mounted bare. The original bare mount produced URLs like `/api/v1/categories/categories`; the canonical `/api/v1/categories` and `/api/v1/tags` returned 404.

Fix in `src/routes/index.ts`: the legacy prefixed mounts (`router.use("/categories", catalogRoutes)`, `router.use("/tags", catalogRoutes)`) are registered **before** the bare `router.use(catalogRoutes)`, so:
- canonical `/categories`, `/tags`, `/categories/:identifier`, `/tags/:identifier`, `/tags/search` all work;
- legacy double-prefixed aliases `/categories/categories` and `/tags/tags` still resolve to the list endpoints.

### 3.2 Reading-list params validation bug (silent key stripping)
`/library/lists/:id/stories/:storyId` chained two separate params validators (`listIdParamsSchema` then `storyIdParamsSchema`). Because `validate` *replaces* `req.params` with the parsed object (which strips unknown keys), the first validator's key was dropped and the route broke.

Fix: added `listStoryParamsSchema` (`{ id, storyId }`) in `src/validators/readingList.ts` and used it (single parse) in both `src/routes/v1/library.routes.ts` and `src/routes/v1/readingList.routes.ts`.

Note: the analogous two-validator chain on `GET /stories/:storyId/chapters/:id` is safe because that handler reads only `req.params.id`.

### 3.3 Upload errors surfaced as 500
`UploadTypeError` from `src/middleware/upload.ts` fell through to a generic 500. `MulterError` (e.g. `LIMIT_FILE_SIZE`) did too.

Fix in `src/middleware/errorHandler.ts`: `UploadTypeError` → 400; `MulterError` → 413 for `LIMIT_FILE_SIZE`, otherwise 400.

### 3.4 ESM-only npm packages break the Jest runner
The suite runs CommonJS (`ts-jest`), but `meilisearch` and `sanitize-html` (via `htmlparser2`) are ESM-only.
- `meilisearch`: `src/services/search.service.ts` now lazy-loads it via dynamic `import()` so the client is only required when `MEILISEARCH_HOST` is set; behavior unchanged (no-op/fallback when unset).
- `sanitize-html`: mocked pass-through in `tests/mocks/sanitize-html.ts`, mapped through `jest.config.js` `moduleNameMapper`.

### 3.5 Orphaned test data
Aborted Jest runs left a `jane_doe` user behind, causing a spurious 409 in the register test. This was environmental (cleaned once), not a code issue.

## 4. Endpoints implemented to close the gap

All of the following are new or newly wired this session; each is covered by `tests/integration/features.test.ts`:

- **Auth**: `POST /auth/resend-verification`.
- **Users**: `GET /users/:id/stories`.
- **Bookmarks**: `GET /bookmarks`, `POST /bookmarks/:id`, `DELETE /bookmarks/:id` (aliases of the `/library/saved` + `/:id/bookmark` behaviors, spec-compliant top-level paths).
- **History**: `GET /history`, `DELETE /history`, `POST /history/progress`, `DELETE /history/:id` (aliases of `/library/history`).
- **Reading lists**: `GET /reading-lists`, `POST /reading-lists`, `GET/PATCH/DELETE /reading-lists/:id`, `POST/DELETE /reading-lists/:id/stories/:storyId` (aliases of `/library/lists`).
- **Reports**: `POST /reports` (authenticated, generic story/comment reporting), `GET /reports` (staff only).
- **CMS (public)**: `GET /cms/pages`, `GET /cms/navigation`, `GET /cms/settings`, `GET /cms/homepage`, `GET /cms/pages/:slug`, plus legacy `GET /pages/:slug`.
- **Uploads**: `POST /uploads` (generic) in addition to `/image`, `/avatar`, `/cover`; `DELETE /uploads/:id` (owner or admin).
- **Analytics**: `GET /analytics/dashboard` (combined writer dashboard), `GET /analytics/authors/:id` (staff only, per-author stats).
- **Admin**: `GET /admin/dashboard` (ADMIN only) — platform totals, recent users/stories, open reports.

## 5. Endpoint coverage matrix

Status legend: `[x]` implemented + tested, `[alias]` implemented as a top-level alias of an existing route, `[legacy]` kept for backward compatibility.

| Area | Endpoints | Status |
|---|---|---|
| Health | `GET /health` | [x] |
| Auth | `POST /auth/register`, `/login`, `/logout`, `/refresh`, `/verify-email`, `/forgot-password`, `/reset-password`, `/change-password`, `/resend-verification` | [x] |
| Users | `GET /users/me`, `PATCH /users/me`, `GET /users` (ADMIN), `GET /users/:id`, `GET /users/:id/stories`, `PATCH /users/:id` (ADMIN), `DELETE /users/:id` (ADMIN) | [x] |
| Authors | `GET /authors`, `GET /authors/:id`, `GET /authors/:id/stories`, `/followers`, `/following`, `/follow-stats` | [x] |
| Stories | `GET/POST /stories`, `GET /trending`, `/latest`, `/featured`, `/recommended`, `/mine`, `GET/PATCH/DELETE /stories/:id`, `POST /:id/publish`, `/unpublish`, `/report`, `/like`, `/bookmark`, `DELETE /:id/like`, `/:id/bookmark`, `GET /:id/likes`, `/:id/recommended`, `POST /:id/hide` (MOD/ADMIN) | [x] |
| Chapters | `GET/POST /stories/:storyId/chapters`, `GET /chapters/mine`, `GET/PATCH/DELETE /stories/:storyId/chapters/:id`, `POST .../chapters/:id/publish` | [x] |
| Comments | `GET/POST /stories/:storyId/comments`, `GET /comments/:id/replies`, `PATCH/DELETE /comments/:id`, `POST/DELETE /comments/:id/like`, `POST /comments/:id/report` | [x] |
| Follows | `GET /users/:id/followers`, `/following`, `/follow`, `/follow-stats` | [x] |
| Library | `GET /library/saved`, `GET/DELETE /library/history`, `DELETE /library/history/:id`, `POST /library/progress`, `GET/POST /library/lists`, `GET/PATCH/DELETE /library/lists/:id`, `POST/DELETE /library/lists/:id/stories/:storyId` | [x] |
| Bookmarks | `GET /bookmarks`, `POST/DELETE /bookmarks/:id` | [alias] |
| History | `GET/DELETE /history`, `POST /history/progress`, `DELETE /history/:id` | [alias] |
| Reading lists | `GET/POST /reading-lists`, `GET/PATCH/DELETE /reading-lists/:id`, `POST/DELETE /reading-lists/:id/stories/:storyId` | [alias] |
| Catalog | `GET/POST /categories`, `GET/PATCH/DELETE /categories/:id`, `GET /tags`, `POST /tags`, `GET /tags/search`, `GET/PATCH/DELETE /tags/:id`; legacy `/categories/categories`, `/tags/tags` | [x] + [legacy] |
| Search | `GET /search`, `/search/stories`, `/search/authors`, `/search/tags` | [x] |
| Feed | `GET /feed` | [x] |
| Notifications | `GET /notifications`, `GET /unread-count`, `POST /:id/read`, `POST /read-all`, `DELETE /:id`, `GET/PATCH /preferences` | [x] |
| Reports | `POST /reports` (user), `GET /reports` (staff); legacy `POST /stories/:id/report`, `POST /comments/:id/report` | [x] |
| Uploads | `POST /uploads`, `/image`, `/avatar`, `/cover`, `DELETE /uploads/:id` | [x] |
| Analytics | `GET /analytics/summary`, `/views`, `/engagement`, `/followers`, `/top-stories`, `/stories/:id`, `/dashboard`; `GET /analytics/authors/:id` (staff) | [x] |
| Admin | `GET /admin/dashboard`, `/analytics/platform`, `/users`, `/users/:id`, `/reports`, `PATCH /reports/:id`, `/stories`, `PATCH /stories/:id/featured`, `/categories`, `/tags`, `/pages`, `/pages/:slug` (GET/PATCH), `/settings` (GET/PATCH) | [x] |
| CMS (public) | `GET /cms/pages`, `/navigation`, `/settings`, `/homepage`, `/cms/pages/:slug`; legacy `GET /pages/:slug` | [x] |

## 6. Test status

- `npx jest tests/integration/features.test.ts` → **28/28 passed** (new endpoints: catalog aliases, resend-verification, user stories, search sub-resources, public CMS, bookmarks/history/reading-lists/reports aliases, analytics dashboard + author stats, admin dashboard, uploads).
- `npx jest tests/integration/auth.test.ts` → **23/23 passed** (after cleaning one orphaned test user).
- `npx jest tests/integration/user.test.ts` → passed as part of the full run.
- Full `npm run test` → **66/66 passed** (the single earlier failure was the orphaned-`jane_doe` data issue, not a code regression).
- `npm run typecheck` → passes.

## 7. Notes / out of scope

- No frontend repository exists; `frontend-usage` = N/A for every row. Verified against the REST spec alone.
- All five user-approved recommendations were implemented: catalog mount fix, top-level `/bookmarks` + `/history` + `/reading-lists` aliases, public `/cms` router, top-level `/reports`, and this audit doc.
- Hard constraint respected: no existing endpoint was renamed or removed; additions are strictly additive.
