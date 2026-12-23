# Library Management System — MEAN Stack

A single-repository Angular + Express + MongoDB library management application configured for one Vercel deployment.

## Features
- Dashboard statistics
- Book CRUD, search and validation
- Member registration and deletion
- Issue and return workflow
- Due-date and overdue status
- MongoDB persistence
- Responsive Angular interface

## Repository layout
```text
library-management-system-mean/
├── api/
│   ├── [...path].js
│   ├── app.js
│   └── models/
├── frontend/
│   ├── src/app/
│   ├── angular.json
│   └── package.json
├── .env.example
├── package.json
├── server.js
└── vercel.json
```

## Run locally
1. Install Node.js 20 or newer.
2. Create a MongoDB Atlas database and copy its connection string.
3. In the project root, create `.env` using `.env.example` and set `MONGODB_URI`.
4. Install dependencies: `npm install`.
5. Start the API: `node server.js`.
6. In another terminal: `npm run build`.
7. For local frontend development, install Angular CLI or run `npx ng serve --project library-management` from `frontend` and proxy `/api` to `http://localhost:5000` (see note below).

The frontend is built for same-origin `/api` requests when deployed. For a convenient local full-stack run, use a local proxy configuration or deploy a preview.

## Deploy as ONE Vercel project
1. Push this whole folder to one GitHub repository. Do not import the `frontend` or `api` folders separately.
2. In Vercel, import that repository as one project.
3. Set the root directory to `./`.
4. Add Environment Variable:
   - Name: `MONGODB_URI`
   - Value: your MongoDB Atlas connection string
5. Deploy. The `vercel.json` file builds Angular and serves the API through the `api` serverless function.

## API endpoints
- `GET /api/health`
- `GET /api/books?q=search`
- `POST /api/books`
- `PUT /api/books/:id`
- `DELETE /api/books/:id`
- `GET /api/members`
- `POST /api/members`
- `DELETE /api/members/:id`
- `GET /api/loans`
- `POST /api/loans`
- `PATCH /api/loans/:id/return`

## Testing checklist
- [ ] Health endpoint returns `status: ok`
- [ ] Add, edit, search and delete a book
- [ ] Add and delete a member
- [ ] Issue a book and verify available stock decreases
- [ ] Return a book and verify available stock increases
- [ ] Confirm an overdue loan is labelled Overdue
- [ ] Refresh the browser and confirm MongoDB data persists

## Important
This is an internship/demo starter, not a production-secured circulation system. Add authentication, role-based access, audit logging, rate limiting and stronger loan transaction handling before real-world use. The Vercel deployment requires a reachable MongoDB Atlas database and the `MONGODB_URI` environment variable.
