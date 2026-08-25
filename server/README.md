# Member 1 — Database + REST API (Kanban)

Stack: **Node.js + Express + MongoDB + Mongoose** (plain JavaScript, CommonJS)

Responsibilities: Board / Column / Card CRUD, card position & ordering,
optimistic-concurrency **version** checking, and MongoDB transactions.

---

## 1. Create your branch

```bash
git checkout develop
git pull origin develop
git checkout -b feature/member1-database-api
```

## 2. Install dependencies

```bash
cd server
npm install
```

(This installs express, mongoose, cors, dotenv, and nodemon for dev reloads —
already listed in `package.json`.)

## 3. Set up MongoDB

**Option A — MongoDB Atlas (recommended for teams):**
Create a free cluster and copy the connection string, e.g.
`mongodb+srv://user:pass@cluster.mongodb.net/kanban`

**Option B — Local MongoDB:**
`mongodb://localhost:27017/kanban`

Atlas is recommended when teammates work from different machines, since
everyone connects to the same database. Note MongoDB **transactions**
(step 9 below) require a replica set — a standard Atlas cluster provides
this automatically; a bare local `mongod` does not, unless started as a
single-node replica set.

## 4. Configure environment variables

```bash
cp .env.example .env
```

Edit `server/.env`:

```env
MONGO_URI=mongodb://localhost:27017/kanban
PORT=5000
```

Never commit `.env`.

## 5. Project structure

```text
server/
├── src/
│   ├── config/database.js        # mongoose connection
│   ├── models/                   # Board, Column, Card schemas
│   ├── services/                 # business logic + version checks
│   ├── routes/                   # Express routers
│   └── index.js                  # app entrypoint
├── package.json
└── .env
```

## 6. Run the server

```bash
npm run dev
```

Expected output:

```text
MongoDB connected
Server running on port 5000
```

Production:

```bash
npm start
```

## 7. Endpoints

| Method | Path                | Purpose                          |
|--------|---------------------|-----------------------------------|
| GET    | `/health`            | Health check                      |
| GET    | `/boards`            | List boards                       |
| POST   | `/boards`            | Create board                      |
| GET    | `/boards/:boardId`   | Get board with columns + cards    |
| GET    | `/columns?boardId=`  | List columns for a board          |
| POST   | `/columns`           | Create column                     |
| PATCH  | `/columns/:columnId` | Update column                     |
| DELETE | `/columns/:columnId` | Delete column                     |
| GET    | `/cards/:cardId`     | Get a card                        |
| POST   | `/cards`             | Create card                       |
| PATCH  | `/cards/:cardId`     | Update card (requires `version`)  |
| DELETE | `/cards/:cardId`     | Delete card (requires `version`)  |
| PATCH  | `/cards/:cardId/move`| Move card (requires `version`)    |

## 8. Test the version-conflict flow

1. Create a card → `version: 1`.
2. Client A: `PATCH /cards/:id { "version": 1, "title": "Updated by A" }` → succeeds, card is now `version: 2`.
3. Client B (still holding the stale `version: 1`): sends the same request →
   API responds `409 { "error": "VERSION_CONFLICT" }`.

`updateCard`, `deleteCard`, and `moveCard` in `card.service.js` all use an
**atomic** `findOneAndUpdate`/`findOneAndDelete` filtered on `{ _id, version }`,
so the version check and the write happen as a single MongoDB operation —
no race between reading the version and writing the update.

## 9. MongoDB transactions

For operations that need multiple writes to succeed or fail together:

```js
const mongoose = require("mongoose");

const session = await mongoose.startSession();

try {
  await session.withTransaction(async () => {
    // multiple writes here, e.g. reordering several cards at once
  });
} finally {
  await session.endSession();
}
```

## 10. Integration with the rest of the team

```text
Socket event (Member 2) ──▶ calls into card.service.js (Member 1) ──▶ MongoDB
REST request (Member 3, frontend) ──▶ routes/*.routes.js (Member 1) ──▶ MongoDB
```

Member 2's realtime layer should call the same service functions
(`updateCard`, `moveCard`, `deleteCard`) rather than writing to MongoDB
directly, so there's a single place enforcing version rules.

## 11. Checklist

- [ ] MongoDB connection works
- [ ] Board / Column / Card models created
- [ ] Card has `version` and `position`
- [ ] Board create/list/get work
- [ ] Column create/update/delete work
- [ ] Card create/update/delete/move work
- [ ] `VERSION_CONFLICT`, `CARD_NOT_FOUND`, `COLUMN_NOT_FOUND` all tested
- [ ] Transaction path tested where needed
- [ ] Branch pushed, PR opened
