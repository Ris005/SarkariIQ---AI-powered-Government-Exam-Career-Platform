# SarkariIQ

**AI-powered Government Exam & Career Platform**

SarkariIQ is a full-stack platform for Indian government job seekers. It combines job notifications, results, admit cards, answer keys, previous-year questions, current affairs, mock quizzes, exam tools, AI assistance, and personal saved-job management.

## Key Features

- Government job, result, admit card, answer-key, admission, and syllabus listings
- Category, state, qualification, and text-based search
- Previous-year question practice and mock quizzes
- Daily current affairs and exam study tools
- OpenAI-powered career, study, quiz, eligibility, and search assistance
- Gemini fallback for AI features
- User registration, login, logout, profile management, and saved jobs
- Telegram alert and crawler integrations
- Responsive Next.js interface with bilingual support and PWA capabilities
- PostgreSQL support for production and SQLite support for local development

## Technology Stack

### Frontend

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- Radix UI
- Framer Motion

### Backend

- Django 6
- Django REST Framework
- PostgreSQL / SQLite
- Gunicorn
- WhiteNoise
- OpenAI Responses API
- Gemini API fallback

## Repository Structure

```text
frontend/       Next.js web application
backend/        Django REST API and integrations
backend/accounts/  User accounts and saved jobs
backend/ai/        AI endpoints and fallback data
backend/jobs/      Government job data and search
backend/pyq/       Previous-year questions
docs/           Product and SEO documentation
.github/        CI, crawling, alert, and deployment workflows
```

## Local Setup

### 1. Backend

```powershell
cd backend
python -m venv ..\.venv
..\.venv\Scripts\python.exe -m pip install --upgrade pip
..\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Copy `backend/.env.example` to `backend/.env`, then configure only the values you need.

```powershell
$env:DJANGO_DEBUG="True"
$env:ALLOWED_HOSTS="localhost,127.0.0.1"
$env:CORS_ALLOWED_ORIGINS="http://localhost:3000,http://127.0.0.1:3000"
..\.venv\Scripts\python.exe manage.py migrate
..\.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000
```

If `DATABASE_URL` is empty, Django uses the local SQLite database. Set it to a PostgreSQL connection string for production.

### 2. Frontend

```powershell
cd frontend
npm ci
npm run dev -- --hostname 127.0.0.1
```

Open `http://127.0.0.1:3000`.

The frontend API default is `http://localhost:8000/api`.

## Environment Variables

Configure secrets through environment variables or deployment secret managers. Never commit real credentials.

| Variable | Purpose |
|---|---|
| `DJANGO_SECRET_KEY` | Django signing and encryption key |
| `DJANGO_DEBUG` | Enable local development behavior only |
| `ALLOWED_HOSTS` | Allowed Django hostnames |
| `CORS_ALLOWED_ORIGINS` | Frontend origins allowed to access the API |
| `CSRF_TRUSTED_ORIGINS` | Origins trusted for state-changing requests |
| `DATABASE_URL` | PostgreSQL connection string in production |
| `OPENAI_API_KEY` | OpenAI provider key |
| `OPENAI_API_MODEL` | OpenAI model, such as `gpt-4o-mini` |
| `GEMINI_API_KEY` | Optional Gemini fallback provider key |
| `TELEGRAM_BOT_TOKEN` | Telegram bot token |
| `TELEGRAM_CHANNEL_ID` | Numeric chat ID or `@public_channel_username` |
| `TELEGRAM_WEBHOOK_SECRET` | Optional Telegram webhook secret |

Rotate all credentials if they have previously been committed or shared outside a secret manager.

For the Render deployment, include every frontend origin in both `CORS_ALLOWED_ORIGINS`
and `CSRF_TRUSTED_ORIGINS`. Telegram alerts also require `TELEGRAM_BOT_TOKEN` and
`TELEGRAM_CHANNEL_ID` to be configured as backend environment secrets; the bot must
be able to post to the configured channel.

## API Health and Main Routes

- `GET /api/health/`
- `POST /api/auth/register/`
- `POST /api/auth/login/`
- `POST /api/auth/logout/`
- `GET /api/auth/me/`
- `GET /api/jobs/`
- `POST /api/ai/career/`
- `POST /api/ai/tool/`
- `POST /api/ai/quiz/`
- `POST /api/ai/search/`

## Testing

```powershell
cd backend
..\.venv\Scripts\python.exe manage.py test
..\.venv\Scripts\python.exe manage.py check
..\.venv\Scripts\python.exe manage.py makemigrations --check --dry-run
```

```powershell
cd frontend
npx tsc --noEmit
npx eslint src/app/login/page.tsx src/app/register/page.tsx src/app/account/page.tsx src/components/AuthProvider.tsx src/lib/auth.ts src/components/Header.tsx
npm run build
```

## Production Deployment

The repository includes a Render deployment manifest at `backend/render.yaml`.

Production requirements:

1. Use PostgreSQL through `DATABASE_URL`.
2. Set `DJANGO_DEBUG=False`.
3. Generate a unique `DJANGO_SECRET_KEY`.
4. Configure exact frontend and backend hostnames.
5. Configure HTTPS-enabled CORS and CSRF origins.
6. Store API and Telegram credentials as deployment secrets.
7. Run migrations and collect static files during deployment.

The backend build script already runs static collection and migrations.

## Security

- Never commit `.env` files or private keys.
- The repository ignores SQLite databases, virtual environments, build output, and environment files.
- Use secret managers and deployment environment variables.
- Use HTTPS and rotated credentials in production.
- Keep API providers, database access, and Telegram bots restricted to the minimum required scope.

## Architecture notes

- The production database backend must be identified through `GET /api/health/`; its `database_engine`
  field reports `postgresql`, `sqlite`, or another Django database vendor.
- Scheduled crawlers update the SQLite database used by GitHub Actions. If production uses PostgreSQL,
  configure the same `DATABASE_URL` in the scheduled workflows (and keep the SQLite release as a
  backup). A PostgreSQL deployment does not receive new scheduled rows by redeploying SQLite alone.
- OpenAI and Gemini calls are direct external API calls with provider fallback. The project does not
  maintain document embeddings or perform retrieval before generation, so it should not be described
  as RAG.
- Career chat and study tools now provide bilingual-rule-based offline fallbacks when AI providers are
  unavailable. The quiz, eligibility, and search endpoints already have offline fallbacks.

## Public metrics snapshot

As of 2026-12-11:

- 2,244 active listings across all content types (live `/api/health/`).
- 890 active job notices returned by `/api/jobs/`.
- 511 active results returned by `/api/results/`.
- 364 active admit cards returned by `/api/admit-cards/`.
- Live question and registered-user totals must be read from the enhanced `/api/health/` after deployment;
  the repository checkout currently contains no SQLite data and therefore reports no local user/question
  count.
