# Contributing to Campus-Database-Universe

Thank you for your interest in contributing to **Campus-Database-Universe**! To keep the monorepo clean and maintainable, please follow the guidelines below.

## Code of Conduct

All contributors are expected to uphold the [Code of Conduct](CODE_OF_CONDUCT.md). Please report any unacceptable behavior to **<nickymarzz@gmail.com>**.

## How to Contribute

### 1. Reporting Bugs

- Search existing issues to make sure the bug has not already been reported.
- Open a new issue using the **Bug Report** template.
- Include reproduction steps, expected vs. actual behavior, and environment details (OS, Python/Node versions, browser).

### 2. Suggesting Features

- Open an issue using the **Feature Request** template.
- Describe the problem, proposed solution, and any alternatives you considered.

### 3. Submitting Pull Requests

- Fork the repository and create a branch from `main` (e.g., `feat/sql-export` or `fix/graph-highlight`).
- Follow the repository layout:
  - Unified API & tests: `apps/campus-universe/backend/`
  - Unified React + 3D Graph UI: `apps/campus-universe/frontend/`
  - Preserved original course repositories: `projects/uni-db/`, `projects/recipe-db/`, `projects/databricks/`
- Use Conventional Commits (`feat:`, `fix:`, `refactor:`, `test:`, `docs:`, `chore:`) under 50 characters in imperative mood.
- Fill out the **Pull Request Template** when opening your PR.

## Local Development Setup

1. Clone your fork:

   ```bash
   git clone https://github.com/nickymarzz/Campus-Database-Universe.git
   cd Campus-Database-Universe
   ```

2. Build and lint the unified frontend:

   ```bash
   cd apps/campus-universe/frontend
   npm install
   npm run lint
   npm run build
   ```

3. Run the unified FastAPI backend and automated test suite:

   ```bash
   cd ../backend
   pip install -r requirements.txt
   python -m pytest -v
   python -m uvicorn main:app --host 127.0.0.1 --port 8000
   ```
