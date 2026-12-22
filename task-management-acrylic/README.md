# Canvas Tasks — Task Management System

A beginner-friendly task manager built for **Milestone Project 3: Task Management System (Node.js & MongoDB)**. The frontend uses an acrylic-painting-inspired visual style; the backend is an Express REST API with MongoDB and Mongoose.

## Features

- Create, view all, view one, update and delete tasks.
- Task title (required), description, status, priority and optional due date.
- Defaults: `Pending` status and `Medium` priority.
- Filter by status and priority; search by title.
- Sort by newest, oldest or due date.
- Task summary counts: total, pending, in progress and completed.
- Bonus: pagination query parameters and overdue-task filter.
- Validation, meaningful JSON messages and HTTP status codes.
- Responsive frontend with add/edit/delete and status progression.

## Technology

Node.js, Express.js, MongoDB, Mongoose, dotenv, Nodemon, HTML, CSS and browser JavaScript. Postman can be used to test all API routes.

## Requirements

Install Node.js (LTS recommended) and MongoDB Community Server locally, or create a free MongoDB Atlas cluster. No paid service is required for local development. Hosting and Atlas free-tier availability/limits depend on the provider's current plans.

## Run locally

1. Extract the ZIP and open this folder in VS Code.
2. Open a terminal in this folder and run `npm install`.
3. Copy `.env.example` to a new file named `.env`.
4. Set `MONGODB_URI` in `.env` to your local MongoDB URL or Atlas connection string. Keep `.env` private.
5. Run `npm run dev` (or `npm start`).
6. Open `http://localhost:5000`.

The app connects to MongoDB before starting the server. If MongoDB is not running or the URI is incorrect, the server will stop and print a connection error.

## Environment variables

| Variable | Purpose |
|---|---|
| `PORT` | Server port (default 5000) |
| `MONGODB_URI` | MongoDB connection string |

## API endpoints

Base URL: `http://localhost:5000`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Open the frontend |
| GET | `/api/health` | Server status |
| POST | `/api/tasks` | Create task |
| GET | `/api/tasks` | List tasks |
| GET | `/api/tasks/:id` | Get one task |
| PATCH | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |
| GET | `/api/tasks/stats` | Task summary |

### Query parameters

- `status=Pending` / `In%20Progress` / `Completed`
- `priority=Low` / `Medium` / `High`
- `search=assignment` searches task titles
- `sort=latest` (default), `sort=oldest`, `sort=dueDate`
- `page=1&limit=10` pagination (limit maximum 100)
- `overdue=true` returns tasks with a past due date that are not completed

Example: `/api/tasks?status=Pending&priority=High&sort=latest`

### Example POST body

```json
{
  "title": "Complete Node.js Assignment",
  "description": "Build a REST API using Express",
  "priority": "High",
  "status": "Pending",
  "dueDate": "2026-12-28"
}
```

### Response status codes

`200` successful request; `201` resource created; `400` invalid input or ID; `404` resource not found; `500` internal server error.

## Postman testing

Import `postman/Task-Management-API.postman_collection.json` into Postman. Set the collection variable `baseUrl` to `http://localhost:5000`. Run requests in order: health, create, list, stats, get by ID, update, delete. The create request stores the new task ID for later requests. Also test invalid ID and invalid status to verify error handling.

## Deployment checklist

- Create a MongoDB Atlas database and configure its network access and database user.
- Deploy the repository to Render, Railway or another Node.js host.
- Set `MONGODB_URI` and `PORT` as host environment variables; never upload `.env`.
- Use the host's live URL to test `/api/health` and all CRUD routes.
- Update this README with your actual live API URL after deployment.

Deployment is not preconfigured because it requires your own database credentials and hosting account.

## GitHub submission checklist

- Create a public GitHub repository.
- Confirm `.env` and `node_modules` are excluded by `.gitignore`.
- Make at least 12 meaningful commits as you build and test the project; do not create fake commit history.
- Export your Postman collection and include genuine screenshots of successful CRUD and error responses.
- Prepare a 2–3 minute demo if requested.

## AI usage note

AI assistance was used to help scaffold and review the project structure, frontend styling and API implementation. The learner should read, run, test and understand each file and be ready to explain it during the viva.

## Suggested viva topics

1. What is Express and why is it used?
2. What is a REST API? Explain GET, POST, PATCH and DELETE.
3. What is Mongoose and what is a schema?
4. Why are `createdAt` and `updatedAt` generated with timestamps?
5. What is middleware?
6. Why are environment variables used?
7. What do HTTP status codes 200, 201, 400, 404 and 500 mean?
8. How do search, filter and sort query parameters work?
