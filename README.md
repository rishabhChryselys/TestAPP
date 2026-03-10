# FastAPI + React Skeleton

A minimal full-stack skeleton where **React is served by the FastAPI server on the same domain** – no CORS config needed in production.

## Project structure

```
fastapi-react-app/
├── backend/
│   ├── main.py            # FastAPI app + static file serving
│   ├── database.py        # SQLAlchemy engine & session
│   ├── models.py          # ORM models (Item, User)
│   ├── schemas.py         # Pydantic request/response schemas
│   ├── requirements.txt
│   └── routers/
│       ├── items.py       # CRUD – /api/items
│       └── users.py       # CRUD – /api/users
└── frontend/
    ├── index.html
    ├── vite.config.js     # Dev proxy → FastAPI; build output → dist/
    ├── package.json
    └── src/
        ├── main.jsx       # React entry point
        ├── App.jsx        # Routes (/ and /users)
        ├── api.js         # Axios client (baseURL = /api)
        └── pages/
            ├── ItemsPage.jsx
            └── UsersPage.jsx
```

---

## How the same-domain trick works

| Mode            | How it works                                                                                                                                                                                            |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Development** | Vite dev server on `:5173`. The `proxy` in `vite.config.js` forwards every `/api/*` request to FastAPI on `:8000`.                                                                                      |
| **Production**  | Run `npm run build` → React outputs to `frontend/dist/`. FastAPI mounts `/assets` as static files and has a catch-all route that returns `index.html` for any non-API path. **Single origin, no CORS.** |

---

## Quick start

### 1 – Backend

```bash
cd backend
python -m venv .venv
# Windows
.venv\Scripts\activate
# macOS / Linux
source .venv/bin/activate

pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

API docs → http://localhost:8000/api/docs

### 2 – Frontend (development mode)

Open a **second terminal**:

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
```

Vite proxies `/api` requests to FastAPI automatically.

### 3 – Production build (single server)

```bash
cd frontend
npm run build      # outputs to frontend/dist/
```

Now visit http://localhost:8000 – FastAPI serves both the React app and the API.

---

## API endpoints

| Method | Path              | Description    |
| ------ | ----------------- | -------------- |
| GET    | `/api/items/`     | List items     |
| POST   | `/api/items/`     | Create item    |
| GET    | `/api/items/{id}` | Get item by id |
| PUT    | `/api/items/{id}` | Update item    |
| DELETE | `/api/items/{id}` | Delete item    |
| GET    | `/api/users/`     | List users     |
| POST   | `/api/users/`     | Create user    |
| DELETE | `/api/users/{id}` | Delete user    |

Interactive docs → `/api/docs`
