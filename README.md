# CodeAlpha_ProjectManagementTool

A full-stack project management tool (Trello/Asana-style) built for the CodeAlpha Full Stack Development internship — Task 3.

## Features

- **Authentication** — register/login with JWT, passwords hashed with bcrypt
- **Projects** — create projects, invite/remove teammates by email search
- **Boards & task cards** — drag-and-drop kanban board with To Do / In Progress / Done columns
- **Task details** — priority, due date, multiple assignees
- **Comments** — discuss directly inside a task card
- **Real-time updates (bonus)** — Socket.io pushes task create/update/delete events live to everyone viewing the same board, no refresh needed

## Stack

- **Frontend:** React (Vite), React Router, Axios, Socket.io-client
- **Backend:** Node.js, Express.js, Socket.io
- **Database:** MongoDB (Mongoose)
- **Auth:** JWT + bcryptjs

## Project structure

```
CodeAlpha_ProjectManagementTool/
├── backend/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── models/        User, Project, Task
│   │   ├── controllers/   auth, project, task logic
│   │   ├── routes/        auth, project, task routes
│   │   ├── middleware/    JWT auth guard
│   │   └── server.js      Express + Socket.io entry point
│   └── package.json
└── frontend/
    ├── src/
    │   ├── pages/          Login, Register, Dashboard, Board
    │   ├── components/     Sidebar, TaskCard, TaskModal, InviteModal
    │   ├── context/        AuthContext
    │   └── api/client.js   Axios instance with JWT interceptor
    └── package.json
```

## Setup

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env`:

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/codealpha_pmtool
JWT_SECRET=replace_this_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
```

If you don't have MongoDB installed locally, create a free cluster at
[MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and paste the connection string into `MONGO_URI`.

```bash
npm run dev
```

The API runs at `http://localhost:5000`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

The app runs at `http://localhost:5173`.

### 3. Try it out

1. Register two accounts (open a second browser/incognito tab for the second one).
2. Create a project with the first account.
3. Click **Invite**, search by name or email, and add the second account.
4. Open the same project as both users side by side — drag a card or add a comment in one tab
   and watch it appear instantly in the other (Socket.io real-time sync).

## API overview

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Log in, returns JWT |
| GET | `/api/auth/me` | Current user profile |
| GET | `/api/auth/users/search?q=` | Search users to invite |
| GET/POST | `/api/projects` | List / create projects |
| GET/PUT/DELETE | `/api/projects/:id` | Project detail / update / delete |
| POST | `/api/projects/:id/members` | Add a member |
| DELETE | `/api/projects/:id/members/:userId` | Remove a member |
| GET/POST | `/api/tasks/project/:projectId` | List / create tasks on a board |
| PUT/DELETE | `/api/tasks/:taskId` | Update / delete a task |
| POST | `/api/tasks/:taskId/comments` | Add a comment |

All routes except register/login require `Authorization: Bearer <token>`.

## Notes for submission

- Rename the GitHub repo to `CodeAlpha_ProjectManagementTool` as required by the internship instructions.
- Record a short video walking through: signup/login, creating a project, inviting a teammate,
  dragging cards across columns, and commenting — then post it on LinkedIn tagging @CodeAlpha
  along with the GitHub repo link.
- Don't commit your real `.env` file — only `.env.example` is included.
