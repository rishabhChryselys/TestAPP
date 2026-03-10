# Databricks Apps Deployment Guide

## How to deploy this FastAPI + React app on Databricks (free tier)

---

## Pre-requisites

| What                                 | Where to get it                                                                        |
| ------------------------------------ | -------------------------------------------------------------------------------------- |
| Databricks Community Edition account | [community.cloud.databricks.com](https://community.cloud.databricks.com/)              |
| Databricks CLI                       | `pip install databricks-cli`                                                           |
| Personal Access Token (PAT)          | Databricks UI → top-right icon → **User Settings** → **Developer** → **Access Tokens** |
| Node.js + npm                        | For building React frontend                                                            |

---

## Step 1 – Build the React frontend

Run this once (and again whenever you change React code):

```bash
cd frontend
npm install
npm run build
cd ..
```

This creates `frontend/dist/` which FastAPI serves as static files.

---

## Step 2 – Configure Databricks CLI

```bash
databricks configure --token
```

You'll be prompted for:

- **Databricks Host**: `https://community.cloud.databricks.com` (or your workspace URL)
- **Token**: paste your Personal Access Token

Verify it works:

```bash
databricks workspace ls /
```

---

## Step 3 – Upload the project to Databricks Workspace

```bash
# From the project root: d:\Temp Iteration\Testing\fastapi-react-app

databricks workspace import_dir . /Workspace/apps/fastapi-react-app --overwrite --exclude-hidden-files
```

> **Note:** The `frontend/node_modules/` folder is excluded by default (it's in `.gitignore`). Only the `frontend/dist/` build output is uploaded.

---

## Step 4 – Create and deploy the Databricks App

**Option A – Databricks UI (easiest)**

1. In your Databricks workspace, go to **Apps** in the left sidebar
2. Click **Create App**
3. Choose **Custom App**
4. Set **Source code path**: `/Workspace/apps/fastapi-react-app`
5. Click **Deploy**

**Option B – Databricks CLI**

```bash
# Create the app (first time only)
databricks apps create fastapi-react-app \
  --source-code-path /Workspace/apps/fastapi-react-app

# Deploy / redeploy
databricks apps deploy fastapi-react-app \
  --source-code-path /Workspace/apps/fastapi-react-app
```

---

## Step 5 – Access your app

After deployment (takes ~1-2 minutes), your app is available at:

```
https://<workspace>.azuredatabricks.net/apps/fastapi-react-app
```

The Databricks Apps page shows the exact URL.

| Endpoint      | Description              |
| ------------- | ------------------------ |
| `/`           | React Items page         |
| `/users`      | React Users page         |
| `/api/docs`   | FastAPI Swagger UI       |
| `/api/items/` | REST – list items (JSON) |
| `/api/users/` | REST – list users (JSON) |

---

## How the deployment works

```
Databricks Apps
│
├── reads app.yaml          → runs: uvicorn app:app --host 0.0.0.0
├── installs requirements.txt
│
├── app.py (repo root)      → adds backend/ to sys.path
│                             imports and re-exports the FastAPI app
│
├── backend/main.py         → FastAPI app with:
│   ├── CORS middleware      →   needed for *.azuredatabricks.net proxy
│   ├── /api/* routes       →   Items + Users CRUD
│   └── catch-all route     →   serves React's index.html
│
└── frontend/dist/          → React production build (static files)
    ├── index.html
    └── assets/
```

---

## Database on Databricks

The `app.yaml` sets:

```yaml
env_vars:
  - name: DATABASE_URL
    value: "sqlite:////dbfs/tmp/fastapi_app/app.db"
```

SQLite data is stored on **DBFS** (Databricks File System) so it survives app restarts.

> **For real production**: Replace SQLite with **Databricks SQL** (uses pyodbc/sqlalchemy) or an external PostgreSQL instance. Update `DATABASE_URL` accordingly in `app.yaml`.

---

## Re-deploying after code changes

```bash
# 1. Rebuild React if you changed frontend code
cd frontend && npm run build && cd ..

# 2. Re-upload changed files
databricks workspace import_dir . /Workspace/apps/fastapi-react-app --overwrite --exclude-hidden-files

# 3. Redeploy
databricks apps deploy fastapi-react-app \
  --source-code-path /Workspace/apps/fastapi-react-app
```

---

## Community Edition limits

| Limit              | Detail                              |
| ------------------ | ----------------------------------- |
| Apps per workspace | 1                                   |
| Auto-stop          | After 24 h of inactivity            |
| Restart            | Manual, anytime, from the Apps page |
| Worker nodes       | 0 (single-node cluster)             |
| Use case           | Non-commercial / learning           |

---

## Troubleshooting

| Problem                                | Solution                                                            |
| -------------------------------------- | ------------------------------------------------------------------- |
| App shows `Internal Server Error`      | Check App logs in the Databricks UI                                 |
| React page loads but `/api` calls fail | Ensure `CORS` middleware is present in `main.py`                    |
| `No such table` error                  | Tables are auto-created on startup via `lifespan`. Restart the app. |
| `frontend/dist/` not found             | Run `npm run build` inside `frontend/` and re-upload                |
| CLI `databricks` not found             | `pip install databricks-cli` and check PATH                         |
