# Campus-Database-Universe

A unified university-themed database monorepo and interactive **Obsidian-style 3D Database Graph** web application combining all three course database projects into one interconnected ecosystem — with **100% of original files and git commit histories preserved** via `git subtree`.

## Unified Architecture

```mermaid
graph LR
    subgraph Academic["Domain 1: UniDB Academic Core (11 tables)"]
        student --> department
        course --> department
        instructor --> department
        takes --> student
        takes --> section
        teaches --> instructor
        teaches --> section
        section --> classroom
        section --> time_slot
        advisor --> student
        advisor --> instructor
        prereq --> course
    end

    subgraph Bridges["Cross-Domain Campus Bridges (3 tables)"]
        campus_diner_profiles
        cafeteria_meal_logs
        campus_store_links
    end

    subgraph Cafeteria["Domain 2: WorldPlate Cafeteria (11 tables)"]
        recipes --> users
        recipe_ingredients --> recipes
        recipe_ingredients --> ingredients
        recipe_ingredients --> units
        steps --> recipes
        steps --> actions
        recipe_categories --> recipes
        recipe_categories --> categories
        ratings --> recipes
        favorites --> recipes
    end

    subgraph Databricks["Domain 3: Databricks Lakehouse & Sejong NLP (5 tables + 5 notebooks)"]
        orders --> customers
        orders --> products
        category_revenue_summary --> orders
        retail --> orders
    end

    campus_diner_profiles --> student
    campus_diner_profiles --> instructor
    campus_diner_profiles --> users
    cafeteria_meal_logs --> student
    cafeteria_meal_logs --> recipes
    campus_store_links --> student
    campus_store_links --> customers
    campus_store_links --> department
```

## Repository Layout

| Path | Origin | Contents |
|---|---|---|
| `apps/campus-universe/backend/` | New Unified API | FastAPI + SQLite 30-table interconnected database, Spark SQL compatibility layer, graph introspection API, Student 360° API, Sejong NLP & Jupyter Notebook API, pytest suite. |
| `apps/campus-universe/frontend/` | New Unified Web App | React + Vite + `3d-force-graph` / Three.js Obsidian-style 3D database graph, Cross-Domain SQL Lab, Student 360° Journey Explorer, Databricks Notebook & NLP Dashboard. |
| `projects/uni-db/` | `nickymarzz/UniDB-Database-Project` | Full original UniDB T-SQL scripts (`Uni_DB.sql`), Express MSSQL backend, React frontend, and git commit history. |
| `projects/recipe-db/` | `nickymarzz/WorldPlate-Recipe-App-Database` | Full original WorldPlate Recipe DB T-SQL scripts (`query_2nd.sql`), Express MSSQL backend, React frontend, and git commit history. |
| `projects/databricks/` | `nickymarzz/databricksproject` | Full original PySpark/Spark SQL notebooks (`*.ipynb`), retail & Sejong University datasets (`data/`), FastAPI webapp, and git commit history. |

## Key Features

- **Obsidian-Style 3D Database Graph**: Force-directed 3D graph of all 30 tables and foreign-key/bridge relationships with glowing domain clusters, floating labels, hover/click 1-hop neighbor highlighting, animated directional particles, camera fly-to search, and **live SQL Query Trace** highlighting.
- **Cross-Domain SQL & Spark SQL Lab**: Execute live SQL queries joining UniDB students, WorldPlate cafeteria recipes, and Databricks campus store orders in one statement, with curated presets and one-click 3D graph tracing.
- **Student 360° Campus Explorer**: Select any student (e.g. *Zhang*, *Chavez*, *Brandt*) to inspect their courses, advisor, cafeteria chef profile, meal logs, and campus store orders side-by-side.
- **Databricks Notebooks & Sejong NLP**: Inspect all 5 preserved `.ipynb` notebooks, execute Spark SQL cells live, and explore Sejong University text analytics with CSV export.

## Quickstart

### One-Click Launch (Windows)
Double-click `run-universe.bat` (or run it from terminal) to start the unified server at `http://127.0.0.1:8000`.

### Manual Run
```bash
# 1. Build frontend
cd apps/campus-universe/frontend
npm install
npm run build

# 2. Run unified backend (serves API + built 3D frontend)
cd ../backend
pip install -r requirements.txt
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

### Run Automated Tests
```bash
cd apps/campus-universe/backend
python -m pytest -v
```
