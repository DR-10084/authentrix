# authentrix
AI-powered MCP server with human-in-the-loop approval for secure internal data access
# Authentrix

AI-powered MCP server with human-in-the-loop approval for secure internal data access.

Employees can ask an AI assistant about company data. The AI works with the logged-in user's permissions, and it cannot delete a customer on its own: it can only request it, and an admin must approve.

## How it works

```mermaid
flowchart LR
  D[Dashboard chat] --> C[API: /api/chat]
  C <--> G[Gemini]
  C <--> M[MCP server]
  T[Terminal agent] <--> G
  T <--> M
  M --> A[API routes: login and role checks]
  A --> DB[(MongoDB Atlas)]
```

## Features

- Login with argon2 password hashing and JWT (expires in 1 hour)
- Role-based access: admin, manager, support
- Approval needed for customer and employee deletion
- No self-approval, and requests expire after 24 hours
- Audit logs, including failed requests
- Input validation with Zod
- Dashboard with Approvals, Audit logs and Chat tabs

## MCP tools

| Tool | What it does |
|---|---|
| `ping` | Checks that the server is running |
| `list_customers` | Lists all customers |
| `get_customer` | Gets one customer by ID |
| `request_customer_deletion` | Creates an approval request (deletes nothing) |
| `get_approval_request` | Checks the status of a request |

## Roles

| Action | admin | manager | support |
|---|---|---|---|
| View customers | Yes | Yes | Yes |
| Create and update customers | Yes | Yes | No |
| Request customer deletion | Yes | Yes | No |
| Approve or reject requests | Yes | No | No |
| Manage employees and view audit logs | Yes | No | No |

## Tech stack

TypeScript, Node.js 22, Express 5, MongoDB with Mongoose, MCP SDK, Google Gemini, React with Vite, Vitest.

## Setup

1. Install packages:

   ```
   npm install
   ```

2. Create `apps/api/.env` with these settings:
   - `MONGODB_URI`: your MongoDB connection string
   - `JWT_SECRET`: a random text of at least 32 characters
   - `GEMINI_API_KEY`: your Gemini API key
   - `PORT`: optional, default 4000

3. For the terminal agent, create `apps/agent/.env` with `GEMINI_API_KEY`.

You also need employee accounts in the database before you can log in.

## Run

Start each in a separate terminal:

```
npm run dev -w @authentrix/api
npm run dev -w @authentrix/dashboard
```

Open http://localhost:5173.

The terminal agent needs a login token in the `AUTHENTRIX_TOKEN` environment variable (get it from `POST /api/auth/login`):

```
npm run dev -w @authentrix/agent
```

## Tests

```
npm run typecheck -w @authentrix/api
npm run test -w @authentrix/api
```

## Current limits

- The dashboard chat does not remember earlier questions.
- Refreshing the dashboard logs you out.
- The chat has no rate limiting.
- Data returned by tools is sent to Google Gemini, so use test data only.
- The project runs locally and is not deployed.