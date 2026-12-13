import io
import json
import os
import re
from collections import Counter
from html.parser import HTMLParser
from typing import Any, Dict, List, Optional

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from database import DATA_DIR, NOTEBOOKS_DIR, UniverseDatabase

app = FastAPI(
    title="Campus-Database-Universe API",
    description="Unified University Ecosystem integrating UniDB, WorldPlate Cafeteria DB, and Databricks Lakehouse.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

db = UniverseDatabase(load_full_online_retail=os.getenv("FAST_TEST_MODE") != "1")

PRESET_QUERIES: List[Dict[str, str]] = [
    {
        "id": "cross-student-360",
        "domain": "bridge",
        "title": "Student 360°: Academics + Cafeteria + Campus Store",
        "description": "Joins UniDB students, WorldPlate cafeteria meal logs, and Databricks campus store revenue in one query.",
        "sql": """SELECT
    s.student_id,
    s.name AS student_name,
    s.dept_name,
    COUNT(DISTINCT m.meal_log_id) AS cafeteria_meals,
    COALESCE(SUM(m.price_krw), 0) AS cafeteria_spend_krw,
    l.campus_card_tier,
    ROUND(COALESCE((
        SELECT SUM(o.sales_amount_krw)
        FROM orders o
        WHERE o.customer_id = l.customer_id AND o.returned = 'No'
    ), 0), 0) AS campus_store_spend_krw
FROM student s
LEFT JOIN cafeteria_meal_logs m ON s.student_id = m.student_id
LEFT JOIN campus_store_links l ON s.student_id = l.student_id
GROUP BY s.student_id, s.name, s.dept_name, l.campus_card_tier, l.customer_id
ORDER BY campus_store_spend_krw DESC;""",
    },
    {
        "id": "cross-dept-cafeteria",
        "domain": "bridge",
        "title": "Department Dining Preferences & Top Recipes",
        "description": "See which WorldPlate recipes are most popular across academic departments and campus buildings.",
        "sql": """SELECT
    s.dept_name,
    m.building,
    r.title AS recipe_title,
    r.difficulty,
    m.meal_period,
    m.price_krw,
    ROUND(AVG(rt.rating_score), 2) AS avg_recipe_rating
FROM cafeteria_meal_logs m
JOIN student s ON m.student_id = s.student_id
JOIN recipes r ON m.recipe_id = r.recipe_id
LEFT JOIN ratings rt ON r.recipe_id = rt.recipe_id
GROUP BY s.dept_name, m.building, r.title, r.difficulty, m.meal_period, m.price_krw
ORDER BY avg_recipe_rating DESC, m.price_krw DESC;""",
    },
    {
        "id": "cross-advisor-chef",
        "domain": "bridge",
        "title": "Students, Faculty Advisors & Cafeteria Chef Accounts",
        "description": "Connects UniDB advisor pairs with their linked WorldPlate culinary profiles and meal plans.",
        "sql": """SELECT
    s.name AS student_name,
    s.dept_name,
    i.name AS faculty_advisor,
    u.username AS cafeteria_handle,
    p.meal_plan,
    p.favorite_building
FROM campus_diner_profiles p
JOIN student s ON p.student_id = s.student_id
LEFT JOIN instructor i ON p.instructor_id = i.instructor_id
JOIN users u ON p.recipe_user_id = u.user_id
ORDER BY s.dept_name, s.name;""",
    },
    {
        "id": "uni-enrollment-roster",
        "domain": "academic",
        "title": "UniDB: Student Course Roster with Instructors & Rooms",
        "description": "Multi-table academic join across student, takes, section, course, teaches, instructor, and classroom.",
        "sql": """SELECT
    s.student_id,
    s.name AS student_name,
    c.course_id,
    c.title AS course_title,
    t.grade,
    i.name AS instructor_name,
    sec.building,
    sec.room_number,
    cl.capacity
FROM student s
JOIN takes t ON s.student_id = t.student_id
JOIN section sec ON t.course_id = sec.course_id
    AND t.sec_id = sec.sec_id AND t.semester = sec.semester AND t.year = sec.year
JOIN course c ON sec.course_id = c.course_id
JOIN teaches te ON sec.course_id = te.course_id
    AND sec.sec_id = te.sec_id AND sec.semester = te.semester AND sec.year = te.year
JOIN instructor i ON te.instructor_id = i.instructor_id
LEFT JOIN classroom cl ON sec.building = cl.building AND sec.room_number = cl.room_number
ORDER BY c.course_id, s.name;""",
    },
    {
        "id": "recipe-full-dish-map",
        "domain": "cafeteria",
        "title": "WorldPlate: Chef -> Dish -> Ingredients -> Category",
        "description": "Multi-way culinary join from query_2nd.sql showing full recipe composition and cook times.",
        "sql": """SELECT
    u.username AS chef,
    r.title AS dish,
    c.name AS category,
    i.name AS ingredient,
    ri.quantity,
    un.unit_name,
    (r.prep_time + r.cook_time) AS total_minutes
FROM users u
JOIN recipes r ON u.user_id = r.user_id
JOIN recipe_ingredients ri ON r.recipe_id = ri.recipe_id
JOIN ingredients i ON ri.ingredient_id = i.ingredient_id
LEFT JOIN units un ON ri.unit_id = un.unit_id
JOIN recipe_categories rc ON r.recipe_id = rc.recipe_id
JOIN categories c ON rc.category_id = c.category_id
ORDER BY total_minutes DESC;""",
    },
    {
        "id": "databricks-category-revenue",
        "domain": "databricks",
        "title": "Databricks Spark SQL: Top Revenue Categories & Customer Segments",
        "description": "Joins orders, customers, and products from the Databricks lakehouse with window ranking.",
        "sql": """SELECT
    p.category_from_dim AS category,
    c.segment_from_dim AS customer_segment,
    COUNT(o.order_id) AS orders_count,
    ROUND(SUM(o.sales_amount_krw), 0) AS total_revenue_krw,
    ROUND(AVG(o.rating), 2) AS avg_rating
FROM orders o
JOIN customers c ON o.customer_id = c.customer_id
JOIN products p ON o.product_id = p.product_id
WHERE o.returned = 'No'
GROUP BY p.category_from_dim, c.segment_from_dim
ORDER BY total_revenue_krw DESC;""",
    },
]

STOPWORDS = set(
    """a an and are as at be been being but by for from has
    have had he her his i in is it its of on or our she such that the their
    them then there these they this to was will with you list update category
    from table select order group by limit where into""".split()
)


class QueryRequest(BaseModel):
    query: str
    notebook: Optional[str] = ""


@app.get("/api/overview")
def get_overview() -> Dict[str, Any]:
    graph = db.get_graph_data()
    domain_counts: Dict[str, int] = {"academic": 0, "cafeteria": 0, "databricks": 0, "bridge": 0}
    total_rows = 0
    for n in graph["nodes"]:
        domain_counts[n["domain"]] = domain_counts.get(n["domain"], 0) + 1
        total_rows += int(n["rowCount"])

    return {
        "projectName": "Campus-Database-Universe",
        "totalTables": len(graph["nodes"]),
        "totalRelationships": len(graph["links"]),
        "totalRows": total_rows,
        "domainCounts": domain_counts,
        "projects": [
            {
                "id": "uni-db",
                "name": "UniDB Academic Core",
                "originalRepo": "nickymarzz/UniDB-Database-Project",
                "path": "projects/uni-db",
                "domain": "academic",
                "tables": domain_counts["academic"],
                "summary": "Relational university schema (students, instructors, departments, courses, sections, prerequisites).",
            },
            {
                "id": "recipe-db",
                "name": "WorldPlate Campus Cafeteria",
                "originalRepo": "nickymarzz/WorldPlate-Recipe-App-Database",
                "path": "projects/recipe-db",
                "domain": "cafeteria",
                "tables": domain_counts["cafeteria"],
                "summary": "Culinary & cafeteria recipe database (recipes, ingredients, cooking steps, ratings, favorites).",
            },
            {
                "id": "databricks",
                "name": "Databricks Campus Lakehouse & Sejong NLP",
                "originalRepo": "nickymarzz/databricksproject",
                "path": "projects/databricks",
                "domain": "databricks",
                "tables": domain_counts["databricks"],
                "summary": "PySpark & Spark SQL retail lakehouse, Delta summaries, Jupyter notebooks, and Sejong University NLP corpus.",
            },
        ],
    }


@app.get("/api/graph")
def get_graph() -> Dict[str, Any]:
    return db.get_graph_data()


@app.get("/api/tables/{table_name}")
def get_table(table_name: str, limit: int = Query(50, ge=1, le=200)) -> Dict[str, Any]:
    try:
        return db.get_table_preview(table_name, limit=limit)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc))


@app.get("/api/presets")
def get_presets() -> List[Dict[str, str]]:
    return PRESET_QUERIES


@app.post("/api/query")
def run_query(payload: QueryRequest) -> Dict[str, Any]:
    try:
        return db.execute_query(payload.query, payload.notebook or "")
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"SQL Error: {exc}")


@app.post("/api/reset")
def reset_database() -> Dict[str, str]:
    db.reset()
    return {"status": "ok", "message": "Campus-Database-Universe database reset to initial state."}


@app.get("/api/students")
def list_students() -> List[Dict[str, Any]]:
    res = db.execute_query(
        """
        SELECT s.student_id, s.name, s.dept_name, s.tot_cred,
               p.meal_plan, l.campus_card_tier
        FROM student s
        LEFT JOIN campus_diner_profiles p ON s.student_id = p.student_id
        LEFT JOIN campus_store_links l ON s.student_id = l.student_id
        ORDER BY s.name
        """
    )
    cols = res["columns"]
    return [dict(zip(cols, row)) for row in res["rows"]]


@app.get("/api/students/{student_id}/journey")
def student_journey(student_id: str) -> Dict[str, Any]:
    try:
        return db.get_student_journey(student_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc))


class _HtmlTableParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.columns: List[str] = []
        self.rows: List[List[str]] = []
        self._in_thead = False
        self._in_tr = False
        self._in_cell = False
        self._cell_tag = ""
        self._cell_buf: List[str] = []
        self._current_row: List[str] = []

    def handle_starttag(self, tag: str, attrs: List[Any]) -> None:
        tag_l = tag.lower()
        if tag_l == "thead":
            self._in_thead = True
        elif tag_l == "tr":
            self._in_tr = True
            self._current_row = []
        elif tag_l in ("th", "td") and self._in_tr:
            self._in_cell = True
            self._cell_tag = tag_l
            self._cell_buf = []

    def handle_endtag(self, tag: str) -> None:
        tag_l = tag.lower()
        if tag_l == "thead":
            self._in_thead = False
        elif tag_l in ("th", "td") and self._in_cell:
            self._current_row.append("".join(self._cell_buf).strip())
            self._in_cell = False
        elif tag_l == "tr" and self._in_tr:
            if self._current_row:
                if self._in_thead or (not self.columns and self._cell_tag == "th"):
                    self.columns = self._current_row
                else:
                    self.rows.append(self._current_row)
            self._in_tr = False

    def handle_data(self, data: str) -> None:
        if self._in_cell:
            self._cell_buf.append(data)


def _extract_cell_outputs(raw_outputs: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    parsed: List[Dict[str, Any]] = []
    for out in raw_outputs or []:
        out_type = out.get("output_type")
        if out_type == "stream":
            text = "".join(out.get("text", []))
            if text.strip():
                parsed.append({"kind": "text", "text": text.rstrip("\n")})
        elif out_type in ("display_data", "execute_result"):
            data = out.get("data") or {}
            emitted = False
            if "image/png" in data:
                img = "".join(data["image/png"]) if isinstance(data["image/png"], list) else str(data["image/png"])
                img = img.strip()
                if img:
                    parsed.append({"kind": "image", "mime": "image/png", "data": img})
                    emitted = True
            if "text/html" in data:
                html_str = "".join(data["text/html"]) if isinstance(data["text/html"], list) else str(data["text/html"])
                parser = _HtmlTableParser()
                parser.feed(html_str)
                if parser.columns or parser.rows:
                    parsed.append(
                        {
                            "kind": "table",
                            "columns": parser.columns,
                            "rows": parser.rows[:40],
                            "totalRows": len(parser.rows),
                        }
                    )
                    emitted = True
            if not emitted and "text/plain" in data:
                plain = "".join(data["text/plain"]) if isinstance(data["text/plain"], list) else str(data["text/plain"])
                if plain.strip():
                    parsed.append({"kind": "text", "text": plain.rstrip("\n")})
        elif out_type == "error":
            ename = out.get("ename", "Error")
            evalue = out.get("evalue", "")
            parsed.append({"kind": "error", "text": f"{ename}: {evalue}".strip(": ")})
    return parsed


@app.get("/api/notebooks")
def get_notebooks() -> List[Dict[str, Any]]:
    if not os.path.isdir(NOTEBOOKS_DIR):
        return []
    notebooks = []
    for nb_file in sorted(os.listdir(NOTEBOOKS_DIR)):
        if not nb_file.endswith(".ipynb"):
            continue
        path = os.path.join(NOTEBOOKS_DIR, nb_file)
        try:
            with open(path, "r", encoding="utf-8") as f:
                data = json.load(f)
            cells = []
            for idx, cell in enumerate(data.get("cells", [])):
                cell_type = cell.get("cell_type")
                source = "".join(cell.get("source", []))
                is_query = False
                sql_content = ""
                if cell_type == "code":
                    if source.strip().startswith("%sql"):
                        is_query = True
                        sql_content = re.sub(r"^%sql\s*", "", source).strip()
                    elif "saveastable" in source.lower():
                        is_query = True
                        sql_content = source.strip()
                    elif "spark.sql(" in source:
                        is_query = True
                        m = re.search(r'spark\.sql\("""(.*)"""\)', source, re.DOTALL | re.IGNORECASE)
                        if m:
                            sql_content = m.group(1).strip()
                        else:
                            m2 = re.search(r'spark\.sql\("(.*)"\)', source, re.IGNORECASE)
                            if m2:
                                sql_content = m2.group(1).strip()
                cells.append(
                    {
                        "id": idx,
                        "type": cell_type,
                        "source": source,
                        "isQuery": is_query,
                        "sqlContent": sql_content,
                        "outputs": _extract_cell_outputs(cell.get("outputs", [])),
                    }
                )
            notebooks.append(
                {
                    "name": nb_file,
                    "title": nb_file.replace(".ipynb", "").replace("_", " ").title(),
                    "cellCount": len(cells),
                    "queryCount": sum(1 for c in cells if c["isQuery"]),
                    "cells": cells,
                }
            )
        except Exception:
            continue
    return notebooks


def _resolve_nlp_file(file_key: str) -> tuple[str, str]:
    if file_key == "sejong":
        return os.path.join(DATA_DIR, "sejong.txt"), "sejong_word_counts.csv"
    if file_key == "sejong_wikipedia":
        return os.path.join(DATA_DIR, "sejong_university_wikipedia.txt"), "sejong_wikipedia_word_counts.csv"
    raise HTTPException(status_code=400, detail="Invalid file key. Use 'sejong' or 'sejong_wikipedia'.")


@app.get("/api/nlp/analyze")
def analyze_nlp(file: str = Query("sejong", description="sejong or sejong_wikipedia")) -> Dict[str, Any]:
    file_path, _ = _resolve_nlp_file(file)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Corpus file not found")

    with open(file_path, "r", encoding="utf-8") as f:
        text = f.read()

    sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+", text) if s.strip()]
    sejong_sentences = [s for s in sentences if "Sejong" in s]
    clean_text = re.sub(r"[^\w\s]", " ", text.lower())
    words = [w for w in clean_text.split() if w.strip()]
    filtered = [w for w in words if w not in STOPWORDS and len(w) > 1]

    word_freq = Counter(filtered).most_common(25)
    bigrams = Counter(zip(filtered, filtered[1:])).most_common(12)

    return {
        "fileName": os.path.basename(file_path),
        "totalCharacters": len(text),
        "totalWords": len(words),
        "totalSentences": len(sentences),
        "sejongSentencesCount": len(sejong_sentences),
        "sejongSentences": sejong_sentences[:8],
        "wordFrequencies": [{"word": w, "count": c} for w, c in word_freq],
        "bigramFrequencies": [{"phrase": f"{a} {b}", "count": c} for (a, b), c in bigrams],
    }


@app.get("/api/nlp/export")
def export_nlp_csv(file: str = Query("sejong")) -> StreamingResponse:
    file_path, csv_name = _resolve_nlp_file(file)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Corpus file not found")

    with open(file_path, "r", encoding="utf-8") as f:
        text = f.read()

    clean_text = re.sub(r"[^\w\s]", " ", text.lower())
    filtered = [w for w in clean_text.split() if w not in STOPWORDS and len(w) > 1]
    buf = io.StringIO()
    buf.write("word,count\n")
    for w, c in Counter(filtered).most_common():
        buf.write(f"{w},{c}\n")
    buf.seek(0)

    return StreamingResponse(
        iter([buf.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename={csv_name}"},
    )


# Serve built React frontend when available
FRONTEND_DIST = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend", "dist"))
if os.path.isdir(FRONTEND_DIST):
    assets_dir = os.path.join(FRONTEND_DIST, "assets")
    if os.path.isdir(assets_dir):
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    @app.get("/")
    def serve_index():
        return FileResponse(os.path.join(FRONTEND_DIST, "index.html"))
