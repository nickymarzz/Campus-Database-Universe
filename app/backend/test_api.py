import os

os.environ["FAST_TEST_MODE"] = "1"

from fastapi.testclient import TestClient
from main import app

client = TestClient(app)


def test_overview_contains_all_three_projects_and_bridges():
    resp = client.get("/api/overview")
    assert resp.status_code == 200
    data = resp.json()
    assert data["projectName"] == "Campus-Database-Universe"
    assert data["totalTables"] == 30
    assert data["domainCounts"]["academic"] == 11
    assert data["domainCounts"]["cafeteria"] == 11
    assert data["domainCounts"]["databricks"] == 5
    assert data["domainCounts"]["bridge"] == 3
    assert len(data["projects"]) == 3


def test_graph_has_nodes_links_and_cross_domain_bridges():
    resp = client.get("/api/graph")
    assert resp.status_code == 200
    data = resp.json()
    node_ids = {n["id"] for n in data["nodes"]}
    assert "student" in node_ids
    assert "recipes" in node_ids
    assert "orders" in node_ids
    assert "campus_diner_profiles" in node_ids
    assert "cafeteria_meal_logs" in node_ids
    assert "campus_store_links" in node_ids
    assert len(data["links"]) >= 25
    kinds = {l["kind"] for l in data["links"]}
    assert {"fk", "bridge", "analytics"}.issubset(kinds)


def test_table_preview_and_not_found():
    resp = client.get("/api/tables/student?limit=5")
    assert resp.status_code == 200
    data = resp.json()
    assert data["table"] == "student"
    assert data["domain"] == "academic"
    assert len(data["rows"]) == 5
    assert data["totalRows"] == 10

    missing = client.get("/api/tables/nonexistent_table_xyz")
    assert missing.status_code == 404


def test_all_preset_queries_execute_cleanly():
    presets_resp = client.get("/api/presets")
    assert presets_resp.status_code == 200
    presets = presets_resp.json()
    assert len(presets) >= 6

    for preset in presets:
        res = client.post("/api/query", json={"query": preset["sql"]})
        assert res.status_code == 200, f"Preset {preset['id']} failed: {res.text}"
        body = res.json()
        assert body["rowCount"] > 0, f"Preset {preset['id']} returned 0 rows"
        assert len(body["touchedTables"]) > 0


def test_query_edge_cases_and_reset():
    # Empty query
    assert client.post("/api/query", json={"query": "   "}).status_code == 400
    # Syntax error
    assert client.post("/api/query", json={"query": "SELECT * FROM does_not_exist"}).status_code == 400

    # Spark SQL compatibility (%sql + DATE_TRUNC)
    spark_res = client.post(
        "/api/query",
        json={"query": "%sql SELECT DATE_TRUNC('month', order_date) AS m, COUNT(*) AS cnt FROM orders GROUP BY m LIMIT 5"},
    )
    assert spark_res.status_code == 200
    assert spark_res.json()["rowCount"] > 0

    # Mutation then reset
    ins = client.post(
        "/api/query",
        json={"query": "INSERT INTO categories (name) VALUES ('Midnight Ramen')"},
    )
    assert ins.status_code == 200
    check = client.get("/api/tables/categories").json()
    assert check["totalRows"] == 11

    reset = client.post("/api/reset")
    assert reset.status_code == 200
    check_after = client.get("/api/tables/categories").json()
    assert check_after["totalRows"] == 10


def test_student_journey_360():
    students = client.get("/api/students").json()
    assert len(students) == 10

    journey = client.get("/api/students/00128/journey")
    assert journey.status_code == 200
    j = journey.json()
    assert j["student"]["name"] == "Zhang"
    assert len(j["courses"]) >= 1
    assert j["dinerProfile"]["username"] == "chef_mario"
    assert len(j["cafeteriaMeals"]) >= 2
    assert j["storeProfile"]["customer_id"] == "C001"

    assert client.get("/api/students/99999/journey").status_code == 404


def test_notebooks_and_sejong_nlp():
    nbs = client.get("/api/notebooks")
    assert nbs.status_code == 200
    nb_list = nbs.json()
    assert len(nb_list) == 5

    for key in ("sejong", "sejong_wikipedia"):
        nlp = client.get(f"/api/nlp/analyze?file={key}")
        assert nlp.status_code == 200
        body = nlp.json()
        assert body["totalWords"] > 50
        assert len(body["wordFrequencies"]) > 5

        csv_resp = client.get(f"/api/nlp/export?file={key}")
        assert csv_resp.status_code == 200
        assert "word,count" in csv_resp.text

    assert client.get("/api/nlp/analyze?file=invalid").status_code == 400


def test_built_frontend_served_at_root():
    resp = client.get("/")
    assert resp.status_code == 200
    assert "Campus-Database-Universe" in resp.text


def test_multi_statement_comment_only_and_ddl():
    # Comment-only query must return 400
    assert client.post("/api/query", json={"query": "-- just a comment\n/* block */"}).status_code == 400

    # Multi-statement with semicolon inside string literal + final SELECT
    multi = client.post(
        "/api/query",
        json={
            "query": "INSERT INTO categories (name) VALUES ('Late;Night'); SELECT name FROM categories WHERE name = 'Late;Night';"
        },
    )
    assert multi.status_code == 200
    body = multi.json()
    assert body["mutated"] is True
    assert body["rows"] == [["Late;Night"]]

    # DDL returns rows_affected == 0 (not -1) and dynamically appears in /api/graph
    ddl = client.post(
        "/api/query",
        json={"query": "CREATE TABLE custom_study_notes (id INT PRIMARY KEY, student_id TEXT REFERENCES student(student_id), note TEXT);"},
    )
    assert ddl.status_code == 200
    assert ddl.json()["rows"] == [[0]]
    assert ddl.json()["mutated"] is True
    graph = client.get("/api/graph").json()
    assert any(n["id"] == "custom_study_notes" for n in graph["nodes"])

    # Clean up via reset
    assert client.post("/api/reset").status_code == 200
    graph_after = client.get("/api/graph").json()
    assert not any(n["id"] == "custom_study_notes" for n in graph_after["nodes"])


def test_all_notebook_sql_cells_execute():
    nbs = client.get("/api/notebooks").json()
    executed = 0
    for nb in nbs:
        for cell in nb["cells"]:
            if cell["isQuery"] and cell["sqlContent"]:
                res = client.post(
                    "/api/query",
                    json={"query": cell["sqlContent"], "notebook": nb["name"]},
                )
                assert res.status_code == 200, f"{nb['name']} cell {cell['id']+1} failed: {res.text}"
                executed += 1
    assert executed >= 20


def test_notebooks_include_saved_cell_outputs():
    nbs = client.get("/api/notebooks").json()
    kinds = set()
    cells_with_outputs = 0
    for nb in nbs:
        for cell in nb["cells"]:
            outputs = cell.get("outputs", [])
            if outputs:
                cells_with_outputs += 1
                for out in outputs:
                    kinds.add(out["kind"])
    assert cells_with_outputs >= 30
    assert {"text", "table", "image"}.issubset(kinds)



