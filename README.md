# RunTrack — Full-Stack Running Tracker & AI Analytics

RunTrack is a full-stack web application designed to help runners manage their running activities, track performance, set personal goals, and gain insights into their progress through data analytics and AI-powered reports.

The project combines a modern Angular frontend, a Node.js and Express backend, a MySQL relational database, and a locally running AI model.

## Features

- **Authentication:** User registration, login, password hashing, and JWT-based authentication.
- **Running Sessions:** Create, view, update, and delete running activities.
- **Performance Analytics:** Track running distance, average pace, monthly and yearly progress, workout distribution, and weekly consistency.
- **Goals Management:** Create personal running goals and monitor progress dynamically.
- **Achievements:** Unlock badges based on running milestones and activity statistics.
- **AI Coach:** Generate personalized performance reports using actual running data, with insights into progress, consistency, and performance trends.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | Angular 21, TypeScript, HTML, CSS |
| Backend | Node.js, Express.js |
| Database | MySQL |
| Authentication | JWT, bcrypt |
| Data Visualization | Chart.js |
| AI Integration | Ollama, Qwen 2.5 Coder 3B |
| Development Tools | Visual Studio Code, npm, XAMPP |

## Architecture

RunTrack follows a client-server architecture with a layered backend structure.

```text
runtrack/
│
├── client/                 # Angular frontend
│   └── src/app/
│       ├── core/           # Services, guards, interceptors
│       ├── models/         # TypeScript interfaces
│       └── features/       # Application pages and components
│
├── server/                 # Express backend
│   ├── config/             # Database configuration
│   ├── controllers/        # Request and response handling
│   ├── middlewares/        # Authentication and authorization
│   ├── repositories/       # Database queries
│   ├── routes/             # REST API endpoints
│   └── services/           # Business logic and AI integration
│
├── database/               # SQL scripts
│
├── .gitignore
└── README.md
```

### Application Workflow

1. Angular communicates with the backend through REST APIs.
2. Express routes requests to the appropriate controllers and services.
3. Repositories handle parameterized SQL queries against MySQL.
4. JWT middleware protects authenticated endpoints and ensures user-specific data access.
5. The AI Coach receives structured statistics calculated by the backend and uses a local Ollama model to generate performance reports.

## Getting Started

### Prerequisites

Make sure you have installed:

- Node.js and npm
- MySQL (XAMPP can be used)
- Ollama
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd runtrack
```

### 2. Set Up the Database

1. Start MySQL through XAMPP or your preferred MySQL environment.
2. Create a database named:

```sql
CREATE DATABASE runtrack_db_web;
```

3. Import the SQL scripts available in the `database/` directory.

### 3. Configure the Backend

Navigate to the server directory:

```bash
cd server
npm install
```

Create a `.env` file inside `server/`:

```env
PORT=3000

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=runtrack_db_web

JWT_SECRET=your_secret_key

OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=qwen2.5-coder:3b
```

Start the backend:

```bash
npm run dev
```

### 4. Configure the AI Model

Install and start Ollama, then pull the model:

```bash
ollama pull qwen2.5-coder:3b
```

Make sure the Ollama service is running before generating AI Coach reports.

### 5. Set Up the Angular Frontend

Open another terminal:

```bash
cd client
npm install
ng serve
```

Open the application at:

**http://localhost:4200**

The backend API runs at:

**http://localhost:3000**

## Security

RunTrack includes several security mechanisms:

- Password hashing using bcrypt.
- JWT-based authentication.
- Protected routes and authorization middleware.
- User-specific data access.
- Input validation.
- Parameterized SQL queries to reduce SQL injection risks.

## Project Goals

This project was developed to explore the practical implementation of full-stack software engineering concepts, relational database design, REST API development, data visualization, and AI integration.

It also focuses on building a maintainable application architecture while connecting data processing with AI-generated insights.

## Future Improvements

Potential extensions include:

- GPS-based running activity tracking.
- Exportable performance reports.
- Additional analytics and visualizations.
- Enhanced user profile and customization features.

---

**RunTrack — Every kilometer counts.**