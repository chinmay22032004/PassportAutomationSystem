# Passport Automation System (MERN)

Lightweight MERN app for a country’s passport workflow.

- Backend: Node + Express + Mongoose + JWT (access + httpOnly refresh) + Multer 2.x + optional Cloudinary + Socket.IO
- Frontend: React 18 (Vite 7) + TailwindCSS + Axios with refresh handling

## Key behavior
- Single platform admin is auto-provisioned on backend start if missing:
	- Organization: "India Passport Office"
	- Admin: name "India", email `admin@gmail.com`, password `1234567890`
- Roles: citizen (independent), officer (belongs to admin’s org), admin (belongs to org)
- Citizen apps are independent until assigned; admins see all new applications
- Assignment: manual or automatic (fewest active load). A toggle controls auto-assign on new submissions
- Officers see only active items (assigned/under_review) and review details before approve/reject
- Realtime notifications (Socket.IO) for new assignments and status changes

## Setup

### Backend
1. `cd backend`
2. `npm install`
3. Copy `.env.example` to `.env` and set at least:
	 - `MONGO_URI`
	 - `JWT_SECRET`
	 - Optional: Cloudinary creds and `STORAGE_MODE=cloudinary`
4. Start dev server: `npm run dev`

On first start, the default admin/org is created automatically if it doesn’t exist.

Optional: reset DB and re-create admin/org via script:
```
node src/scripts/seed.js
```

### Frontend
1. `cd frontend`
2. `npm install`
3. Create `.env` with:
```
VITE_API_ROUTE=http://localhost:5000/api
```
4. Start dev server: `npm run dev`

## Authentication model
- Access token (Authorization: Bearer) is short-lived; refresh token is an httpOnly cookie (`/api/auth/refresh`)
- Frontend transparently refreshes on 401 (except login/register), and does a silent refresh on page load

## Backend routes (for JMeter)

Use a JMeter HTTP Request Defaults with:
- Server: `localhost`
- Port: `5000`
- Path prefix: `/api`
- Add a Cookie Manager to persist the refresh cookie
- Add a Header Manager with `Content-Type: application/json` where applicable
- For authenticated endpoints, add `Authorization: Bearer ${ACCESS_TOKEN}` (you can capture from login response via a JSON Extractor)

Health
- GET /health → 200 { status: "ok" }

Auth
- POST /auth/register
	- Body: { name, email, password, confirmPassword }
	- Creates a citizen (admin registration is disabled)
- POST /auth/login
	- Body: { email, password }
	- Resp: { accessToken, user }, sets refresh cookie
- POST /auth/refresh
	- Cookie: refresh_token
	- Resp: { accessToken, user }
- POST /auth/logout
	- Clears refresh cookie

Users
- GET /users/me (auth)
- PUT /users/me (auth)
	- Body: { name?, currentPassword?, newPassword? }
- DELETE /users/me (auth) → soft deactivate
- GET /users/me/performance (auth as officer)
	- Resp: { solved, active }

Applications
- POST /applications (auth as citizen)
	- Multipart form-data fields: name, age, gender, address, and files as `documents`[]
	- When admin org toggle `autoAssignEnabled` is ON, the app is auto-assigned to the least-loaded officer; otherwise, admins are notified
- GET /applications (auth)
	- Citizen: own apps
	- Admin: all apps
	- Officer: only active assigned apps
- GET /applications/:id (auth)
	- Citizen: own only
	- Admin: any
	- Officer: only if assigned
- PUT /applications/:id/status (auth as officer|admin)
	- Body: { status: 'approved'|'rejected'|'under_review', note? }
	- Admin can update if the app belongs to admin’s org; officers can update apps assigned to them

Admin
- GET /admin/organization (auth as admin)
- PUT /admin/organization (auth as admin)
	- Body: { name?, autoAssignEnabled?, newAdminPassword? }
- POST /admin/officers (auth as admin)
	- Body: { name, email, password }
- GET /admin/officers (auth as admin)
- POST /admin/assignments/automatic (auth as admin)
	- Assigns all unassigned apps (no org or this org) to least-loaded officers
- POST /admin/assignments/:appId/manual (auth as admin)
	- Body: { officerId } (officer must belong to admin’s org)
- GET /admin/officers/monitor (auth as admin)
	- Per-officer { solved, active }

Socket test (optional)
- GET /socket/test → broadcasts `test_event` over Socket.IO

## JSON examples for route testing

These examples show typical request bodies and compact example responses to help when testing with JMeter/Postman.

Auth
- POST /auth/register
```json
{
	"name": "Devansh",
	"email": "devansh@example.com",
	"password": "secret123",
	"confirmPassword": "secret123"
}
```

- POST /auth/login
```json
{
	"email": "admin@gmail.com",
	"password": "1234567890"
}
```
Example response (both login and refresh):
```json
{
	"accessToken": "<JWT>",
	"user": {
		"id": "665f2b...",
		"name": "India",
		"email": "admin@gmail.com",
		"role": "admin",
		"organizationId": "6660aa..."
	}
}
```

Users
- GET /users/me → Response example
```json
{
	"_id": "665f2b...",
	"name": "Devansh",
	"email": "devansh@example.com",
	"role": "citizen",
	"organizationId": null,
	"isActive": true
}
```

- PUT /users/me
```json
{
	"name": "New Name",
	"currentPassword": "oldpass",
	"newPassword": "newpass123"
}
```

- GET /users/me/performance (officer)
```json
{
	"solved": 5,
	"active": 2
}
```

Applications
- POST /applications (multipart form-data)
```
Fields:
	name = "Devansh"
	age = 22
	gender = "male"  // one of male|female|other
	address = "221B Baker Street"
Files:
	documents = <attach one or more files>
```

- GET /applications → Response item example
```json
{
	"_id": "6760b3...",
	"applicationNumber": "PAS-17630694142754-AGC64U",
	"user": { "_id": "665f2b...", "name": "Devansh", "email": "devansh@example.com" },
	"organizationId": null,
	"formData": { "name": "Devansh", "age": 22, "gender": "male", "address": "221B Baker Street" },
	"documents": [ { "url": "https://res.cloudinary.com/.../file.pdf", "resource_type": "raw", "originalname": "file.pdf" } ],
	"currentStatus": "applied",
	"assignedOfficer": null,
	"createdAt": "2025-11-14T12:34:56.000Z"
}
```

- PUT /applications/:id/status
```json
{ "status": "approved", "note": "All good" }
```

Admin
- GET /admin/organization → Response example
```json
{ "name": "India Passport Office", "autoAssignEnabled": true }
```

- PUT /admin/organization
```json
{ "name": "India Passport Office", "autoAssignEnabled": true, "newAdminPassword": "new-strong-pass" }
```

- POST /admin/officers
```json
{ "name": "Officer One", "email": "officer1@example.com", "password": "officer123" }
```

- POST /admin/assignments/automatic → Response example
```json
{
	"assignments": [
		{ "applicationId": "6760b3...", "officerId": "6760c1..." },
		{ "applicationId": "6760b4...", "officerId": "6760c2..." }
	]
}
```

- POST /admin/assignments/:appId/manual
```json
{ "officerId": "6760c1..." }
```

- GET /admin/officers/monitor → Response example
```json
[
	{ "officerId": "6760c1...", "name": "Officer One", "email": "officer1@example.com", "solved": 10, "active": 1 },
	{ "officerId": "6760c2...", "name": "Officer Two", "email": "officer2@example.com", "solved": 7, "active": 3 }
]
```

## JMeter tips
- Multipart upload example for `/applications`:
	- Use HTTP Request > POST > Body Data tab as multipart, add form fields and one or more files with param name `documents`
- Extract access token from login response using a JSON Extractor: `$.accessToken`
- Reuse token via a Header Manager on subsequent requests
- Add a Cookie Manager so the refresh cookie works for `/auth/refresh`

### Ready-made JMeter plan
- File: `docs/jmeter/passport_test_plan.jmx`
- What it includes:
	- 01 Health (GET /api/health)
	- 02 Citizen Flow (register, login, submit application, list apps)
	- 03 Admin Flow (login, org get/put, create officer, automatic/manual assignment)
	- 04 Officer Flow (login, list apps, performance, approve assigned app)
- Variables you can tweak under “User Defined Variables” in the Test Plan:
	- `ADMIN_EMAIL` / `ADMIN_PASSWORD` (defaults: admin@gmail.com / 1234567890)
	- `CITIZEN_EMAIL` / `CITIZEN_PASSWORD` (citizen email is generated unique by default)
	- `OFFICER_PASSWORD` (defaults to officer123)
- Data sharing across flows:
	- The citizen flow stores `APPLICATION_ID` as a JMeter property for later flows
	- The admin flow stores created `OFFICER_ID` and `OFFICER_EMAIL` as properties for the officer flow
- Run order: execute thread groups 01 → 04 in order

## Notes
- Local file uploads are served from `/uploads/*` by the backend
- Access token lifetime: ~15 minutes; refresh token: 7 days
- Officers only see active apps; approved/rejected disappear from their list

