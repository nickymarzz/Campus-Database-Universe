import os
import re
import sqlite3
import threading
import time
from typing import Any, Dict, List, Optional, Tuple

import pandas as pd

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
DATABRICKS_DIR = os.path.join(REPO_ROOT, "projects", "databricks")
DATA_DIR = os.path.join(DATABRICKS_DIR, "data")
NOTEBOOKS_DIR = os.path.join(DATABRICKS_DIR, "notebooks")

# Domain classification for the Obsidian 3D Graph
TABLE_DOMAINS: Dict[str, str] = {
    # Domain 1: UniDB (Academic Core)
    "classroom": "academic",
    "department": "academic",
    "course": "academic",
    "instructor": "academic",
    "time_slot": "academic",
    "section": "academic",
    "teaches": "academic",
    "student": "academic",
    "takes": "academic",
    "advisor": "academic",
    "prereq": "academic",
    # Domain 2: WorldPlate (Campus Cafeteria)
    "users": "cafeteria",
    "ingredients": "cafeteria",
    "units": "cafeteria",
    "actions": "cafeteria",
    "categories": "cafeteria",
    "recipes": "cafeteria",
    "recipe_ingredients": "cafeteria",
    "steps": "cafeteria",
    "recipe_categories": "cafeteria",
    "ratings": "cafeteria",
    "favorites": "cafeteria",
    # Domain 3: Databricks Lakehouse (Campus Commerce & Analytics)
    "orders": "databricks",
    "customers": "databricks",
    "products": "databricks",
    "retail": "databricks",
    "category_revenue_summary": "databricks",
    # Cross-Domain Bridges
    "campus_diner_profiles": "bridge",
    "cafeteria_meal_logs": "bridge",
    "campus_store_links": "bridge",
}

TABLE_DESCRIPTIONS: Dict[str, str] = {
    "classroom": "Campus buildings, room numbers, and seating capacities.",
    "department": "Academic departments, home buildings, and annual budgets.",
    "course": "University course catalog with credit weights and owning department.",
    "instructor": "Faculty members, department affiliations, and salaries.",
    "time_slot": "Scheduled class time blocks across days of the week.",
    "section": "Scheduled course offerings by semester, year, room, and time slot.",
    "teaches": "Maps instructors to the course sections they teach.",
    "student": "Enrolled university students, majors, and accumulated credits.",
    "takes": "Student course enrollments and earned letter grades.",
    "advisor": "Faculty academic advising assignments for students.",
    "prereq": "Course prerequisite dependency graph.",
    "users": "WorldPlate culinary accounts for campus chefs and student diners.",
    "ingredients": "Cafeteria kitchen ingredient inventory.",
    "units": "Measurement units used across cafeteria recipes.",
    "actions": "Cooking verbs and kitchen preparation techniques.",
    "categories": "Meal and dietary categories (Breakfast, Vegan, Italian, etc.).",
    "recipes": "WorldPlate recipes served in the campus cafeteria.",
    "recipe_ingredients": "Many-to-many bill of materials linking recipes to ingredients.",
    "steps": "Ordered cooking instructions and step durations per recipe.",
    "recipe_categories": "Maps recipes to dietary and meal categories.",
    "ratings": "Student and chef ratings (1-5 stars) for cafeteria recipes.",
    "favorites": "Bookmarked favorite cafeteria dishes per user.",
    "orders": "Databricks retail orders dataset (KRW sales, discounts, ratings).",
    "customers": "Campus store customer dimension table (city & tier).",
    "products": "Campus store product catalog dimension (Electronics, Grocery, etc.).",
    "retail": "Online Retail international transactions dataset (Spark SQL lab).",
    "category_revenue_summary": "Materialized Delta-style summary of non-returned revenue by category.",
    "campus_diner_profiles": "BRIDGE: Connects University students/instructors to WorldPlate cafeteria accounts.",
    "cafeteria_meal_logs": "BRIDGE: Records University students dining on WorldPlate recipes on campus.",
    "campus_store_links": "BRIDGE: Connects University students & departments to Databricks store customers.",
}

# Logical foreign keys for tables created via pandas.to_sql (which don't emit SQLite FK DDL)
LOGICAL_LINKS: List[Dict[str, str]] = [
    {"source": "orders", "target": "customers", "from_col": "customer_id", "to_col": "customer_id", "kind": "analytics"},
    {"source": "orders", "target": "products", "from_col": "product_id", "to_col": "product_id", "kind": "analytics"},
    {"source": "category_revenue_summary", "target": "orders", "from_col": "category", "to_col": "category", "kind": "analytics"},
    {"source": "retail", "target": "orders", "from_col": "Country", "to_col": "region", "kind": "analytics"},
    {"source": "campus_store_links", "target": "customers", "from_col": "customer_id", "to_col": "customer_id", "kind": "bridge"},
]


_ISO_DATE_RE = re.compile(r"^(\d{4})-(\d{1,2})-(\d{1,2})")
_SLASH_DATE_RE = re.compile(r"^(\d{1,2})/(\d{1,2})/(\d{4})")


def _fast_parse_ymd(date_str: str) -> Optional[Tuple[int, int, int]]:
    s = str(date_str).strip()
    m = _ISO_DATE_RE.match(s)
    if m:
        return int(m.group(1)), int(m.group(2)), int(m.group(3))
    m2 = _SLASH_DATE_RE.match(s)
    if m2:
        a, b, y = int(m2.group(1)), int(m2.group(2)), int(m2.group(3))
        if a <= 12:
            return y, a, b
        return y, b, a
    return None


def _sqlite_date_trunc(unit: str, date_str: str) -> Optional[str]:
    if not date_str:
        return None
    u = unit.lower()
    ymd = _fast_parse_ymd(date_str)
    if ymd:
        y, m, d = ymd
        if u == "month":
            return f"{y:04d}-{m:02d}-01"
        if u == "year":
            return f"{y:04d}-01-01"
        if u == "day":
            return f"{y:04d}-{m:02d}-{d:02d}"
        return date_str
    try:
        dt = pd.to_datetime(date_str)
        if u == "month":
            return dt.strftime("%Y-%m-01")
        if u == "year":
            return dt.strftime("%Y-01-01")
        if u == "day":
            return dt.strftime("%Y-%m-%d")
        return date_str
    except Exception:
        return date_str


def _sqlite_year(date_str: str) -> Optional[int]:
    if not date_str:
        return None
    ymd = _fast_parse_ymd(date_str)
    if ymd:
        return ymd[0]
    try:
        return int(pd.to_datetime(date_str).year)
    except Exception:
        return None


def _sqlite_month(date_str: str) -> Optional[int]:
    if not date_str:
        return None
    ymd = _fast_parse_ymd(date_str)
    if ymd:
        return ymd[1]
    try:
        return int(pd.to_datetime(date_str).month)
    except Exception:
        return None


def _strip_sql_comments(sql: str) -> str:
    no_block = re.sub(r"/\*.*?\*/", "", sql, flags=re.DOTALL)
    no_line = re.sub(r"--[^\n]*", "", no_block)
    return no_line.strip()


def _split_sql_statements(sql: str) -> List[str]:
    statements: List[str] = []
    buf: List[str] = []
    in_single = False
    in_double = False
    in_line_comment = False
    in_block_comment = False
    i = 0
    n = len(sql)
    while i < n:
        ch = sql[i]
        nxt = sql[i + 1] if i + 1 < n else ""
        if in_line_comment:
            buf.append(ch)
            if ch == "\n":
                in_line_comment = False
        elif in_block_comment:
            buf.append(ch)
            if ch == "*" and nxt == "/":
                buf.append(nxt)
                i += 1
                in_block_comment = False
        elif in_single:
            buf.append(ch)
            if ch == "'" and nxt == "'":
                buf.append(nxt)
                i += 1
            elif ch == "'":
                in_single = False
        elif in_double:
            buf.append(ch)
            if ch == '"' and nxt == '"':
                buf.append(nxt)
                i += 1
            elif ch == '"':
                in_double = False
        else:
            if ch == "-" and nxt == "-":
                buf.append(ch)
                buf.append(nxt)
                i += 1
                in_line_comment = True
            elif ch == "/" and nxt == "*":
                buf.append(ch)
                buf.append(nxt)
                i += 1
                in_block_comment = True
            elif ch == "'":
                buf.append(ch)
                in_single = True
            elif ch == '"':
                buf.append(ch)
                in_double = True
            elif ch == ";":
                stmt = "".join(buf).strip()
                if _strip_sql_comments(stmt):
                    statements.append(stmt)
                buf = []
            else:
                buf.append(ch)
        i += 1
    tail = "".join(buf).strip()
    if _strip_sql_comments(tail):
        statements.append(tail)
    return statements


class UniverseDatabase:
    def __init__(self, load_full_online_retail: bool = True):
        self._lock = threading.RLock()
        self.load_full_online_retail = load_full_online_retail
        self.conn = sqlite3.connect(":memory:", check_same_thread=False)
        self.conn.row_factory = sqlite3.Row
        self._register_functions()
        self.init_all()

    def _register_functions(self) -> None:
        self.conn.create_function("DATE_TRUNC", 2, _sqlite_date_trunc)
        self.conn.create_function("YEAR", 1, _sqlite_year)
        self.conn.create_function("MONTH", 1, _sqlite_month)

    def reset(self) -> None:
        with self._lock:
            self.conn.close()
            self.conn = sqlite3.connect(":memory:", check_same_thread=False)
            self.conn.row_factory = sqlite3.Row
            self._register_functions()
            self.init_all()

    def init_all(self) -> None:
        with self._lock:
            self.conn.execute("PRAGMA foreign_keys = ON;")
            self._init_unidb()
            self._init_recipedb()
            self._init_databricks()
            self._init_bridges()
            self.conn.commit()

    def _init_unidb(self) -> None:
        cur = self.conn.cursor()
        cur.executescript(
            """
            CREATE TABLE classroom (
                building TEXT NOT NULL,
                room_number TEXT NOT NULL,
                capacity INTEGER CHECK (capacity >= 0),
                PRIMARY KEY (building, room_number)
            );

            CREATE TABLE department (
                dept_name TEXT NOT NULL PRIMARY KEY,
                building TEXT,
                budget REAL CHECK (budget > 0)
            );

            CREATE TABLE course (
                course_id TEXT NOT NULL PRIMARY KEY,
                title TEXT NOT NULL,
                dept_name TEXT,
                credits INTEGER CHECK (credits > 0),
                FOREIGN KEY (dept_name) REFERENCES department(dept_name) ON DELETE SET NULL ON UPDATE CASCADE
            );

            CREATE TABLE instructor (
                instructor_id TEXT NOT NULL PRIMARY KEY,
                name TEXT NOT NULL,
                dept_name TEXT,
                salary REAL CHECK (salary > 3000),
                FOREIGN KEY (dept_name) REFERENCES department(dept_name) ON DELETE SET NULL ON UPDATE CASCADE
            );

            CREATE TABLE time_slot (
                time_slot_id TEXT NOT NULL PRIMARY KEY,
                day TEXT CHECK (day IN ('M', 'T', 'W', 'R', 'F', 'S', 'U')),
                start_time TEXT NOT NULL,
                end_time TEXT NOT NULL,
                UNIQUE (day, start_time)
            );

            CREATE TABLE section (
                course_id TEXT NOT NULL,
                sec_id TEXT NOT NULL,
                semester TEXT NOT NULL CHECK (semester IN ('Fall', 'Winter', 'Spring', 'Summer')),
                year INTEGER NOT NULL,
                building TEXT,
                room_number TEXT,
                time_slot_id TEXT,
                PRIMARY KEY (course_id, sec_id, semester, year),
                FOREIGN KEY (course_id) REFERENCES course(course_id) ON DELETE CASCADE ON UPDATE CASCADE,
                FOREIGN KEY (building, room_number) REFERENCES classroom(building, room_number) ON DELETE SET NULL,
                FOREIGN KEY (time_slot_id) REFERENCES time_slot(time_slot_id) ON DELETE SET NULL
            );

            CREATE TABLE teaches (
                instructor_id TEXT NOT NULL,
                course_id TEXT NOT NULL,
                sec_id TEXT NOT NULL,
                semester TEXT NOT NULL,
                year INTEGER NOT NULL,
                PRIMARY KEY (instructor_id, course_id, sec_id, semester, year),
                FOREIGN KEY (course_id, sec_id, semester, year) REFERENCES section(course_id, sec_id, semester, year) ON DELETE CASCADE,
                FOREIGN KEY (instructor_id) REFERENCES instructor(instructor_id) ON DELETE CASCADE
            );

            CREATE TABLE student (
                student_id TEXT NOT NULL PRIMARY KEY,
                name TEXT NOT NULL,
                dept_name TEXT,
                tot_cred INTEGER DEFAULT 0 CHECK (tot_cred >= 0),
                FOREIGN KEY (dept_name) REFERENCES department(dept_name) ON DELETE SET NULL ON UPDATE CASCADE
            );

            CREATE TABLE takes (
                student_id TEXT NOT NULL,
                course_id TEXT NOT NULL,
                sec_id TEXT NOT NULL,
                semester TEXT NOT NULL,
                year INTEGER NOT NULL,
                grade TEXT,
                PRIMARY KEY (student_id, course_id, sec_id, semester, year),
                FOREIGN KEY (course_id, sec_id, semester, year) REFERENCES section(course_id, sec_id, semester, year) ON DELETE CASCADE,
                FOREIGN KEY (student_id) REFERENCES student(student_id) ON DELETE CASCADE
            );

            CREATE TABLE advisor (
                student_id TEXT NOT NULL PRIMARY KEY,
                instructor_id TEXT,
                FOREIGN KEY (instructor_id) REFERENCES instructor(instructor_id) ON DELETE SET NULL,
                FOREIGN KEY (student_id) REFERENCES student(student_id) ON DELETE CASCADE
            );

            CREATE TABLE prereq (
                course_id TEXT NOT NULL,
                prereq_id TEXT NOT NULL,
                PRIMARY KEY (course_id, prereq_id),
                FOREIGN KEY (course_id) REFERENCES course(course_id) ON DELETE CASCADE,
                FOREIGN KEY (prereq_id) REFERENCES course(course_id)
            );

            INSERT INTO classroom VALUES
                ('Taylor', '3128', 50), ('Taylor', '112', 30), ('Watson', '101', 45),
                ('Watson', '120', 25), ('Painter', '514', 15), ('Painter', '202', 40),
                ('Packard', '101', 100), ('Packard', '102', 80), ('Gates', '301', 60),
                ('Gates', '302', 55);

            INSERT INTO department VALUES
                ('Comp. Sci.', 'Taylor', 100000.00), ('Biology', 'Watson', 90000.00),
                ('Physics', 'Painter', 95000.00), ('Music', 'Packard', 80000.00),
                ('Finance', 'Gates', 120000.00), ('History', 'Painter', 75000.00),
                ('Math', 'Taylor', 85000.00), ('Elec. Eng.', 'Taylor', 110000.00),
                ('English', 'Watson', 70000.00), ('Psychology', 'Gates', 88000.00);

            INSERT INTO course VALUES
                ('CS-101', 'Intro. to CS', 'Comp. Sci.', 4),
                ('CS-190', 'Game Design', 'Comp. Sci.', 4),
                ('BIO-101', 'Intro. to Bio', 'Biology', 4),
                ('PHY-101', 'Principles of Physics', 'Physics', 4),
                ('MUS-101', 'Music Theory', 'Music', 3),
                ('FIN-201', 'Investment Banking', 'Finance', 3),
                ('HIS-351', 'World History', 'History', 3),
                ('MAT-101', 'Calculus I', 'Math', 4),
                ('EE-181', 'Digital Systems', 'Elec. Eng.', 3),
                ('ENG-101', 'Freshman English', 'English', 3);

            INSERT INTO instructor VALUES
                ('10101', 'Srinivasan', 'Comp. Sci.', 65000),
                ('12121', 'Wu', 'Finance', 90000),
                ('15151', 'Mozart', 'Music', 40000),
                ('22222', 'Einstein', 'Physics', 95000),
                ('32343', 'El Said', 'History', 60000),
                ('33456', 'Gold', 'Physics', 87000),
                ('45565', 'Katz', 'Comp. Sci.', 75000),
                ('58583', 'Califieri', 'History', 62000),
                ('76543', 'Singh', 'Finance', 80000),
                ('76766', 'Crick', 'Biology', 72000);

            INSERT INTO time_slot VALUES
                ('A1', 'M', '08:00:00', '09:00:00'), ('A2', 'T', '08:00:00', '09:00:00'),
                ('B1', 'M', '09:00:00', '10:00:00'), ('C1', 'W', '10:00:00', '11:00:00'),
                ('D1', 'R', '11:00:00', '12:00:00'), ('E1', 'F', '13:00:00', '14:00:00'),
                ('F1', 'S', '09:00:00', '10:00:00'), ('G1', 'U', '10:00:00', '11:00:00'),
                ('H1', 'W', '14:00:00', '15:00:00'), ('I1', 'M', '16:00:00', '17:00:00');

            INSERT INTO section VALUES
                ('CS-101', '1', 'Fall', 1999, 'Taylor', '3128', 'A1'),
                ('CS-190', '1', 'Spring', 1999, 'Taylor', '3128', 'B1'),
                ('BIO-101', '1', 'Summer', 1998, 'Watson', '120', 'C1'),
                ('PHY-101', '1', 'Fall', 1999, 'Painter', '514', 'D1'),
                ('MUS-101', '1', 'Spring', 1999, 'Packard', '101', 'E1'),
                ('FIN-201', '1', 'Fall', 1999, 'Gates', '301', 'A1'),
                ('HIS-351', '1', 'Spring', 1999, 'Painter', '202', 'B1'),
                ('MAT-101', '1', 'Fall', 1999, 'Taylor', '112', 'C1'),
                ('EE-181', '1', 'Spring', 1998, 'Taylor', '3128', 'D1'),
                ('ENG-101', '1', 'Fall', 1999, 'Watson', '101', 'E1');

            INSERT INTO teaches VALUES
                ('10101', 'CS-101', '1', 'Fall', 1999),
                ('10101', 'CS-190', '1', 'Spring', 1999),
                ('76766', 'BIO-101', '1', 'Summer', 1998),
                ('22222', 'PHY-101', '1', 'Fall', 1999),
                ('15151', 'MUS-101', '1', 'Spring', 1999),
                ('12121', 'FIN-201', '1', 'Fall', 1999),
                ('32343', 'HIS-351', '1', 'Spring', 1999),
                ('45565', 'CS-101', '1', 'Fall', 1999),
                ('76543', 'FIN-201', '1', 'Fall', 1999),
                ('33456', 'PHY-101', '1', 'Fall', 1999);

            INSERT INTO student VALUES
                ('00128', 'Zhang', 'Comp. Sci.', 102),
                ('12345', 'Shankar', 'Comp. Sci.', 32),
                ('19991', 'Brandt', 'History', 80),
                ('23121', 'Chavez', 'Finance', 110),
                ('44553', 'Peltier', 'Physics', 56),
                ('45678', 'Levy', 'Physics', 46),
                ('54321', 'Williams', 'Biology', 54),
                ('55739', 'Sanchez', 'Music', 38),
                ('70557', 'Snow', 'Physics', 20),
                ('98765', 'Bourikas', 'Elec. Eng.', 98);

            INSERT INTO takes VALUES
                ('00128', 'CS-101', '1', 'Fall', 1999, 'A'),
                ('12345', 'CS-101', '1', 'Fall', 1999, 'C'),
                ('19991', 'HIS-351', '1', 'Spring', 1999, 'B+'),
                ('23121', 'FIN-201', '1', 'Fall', 1999, 'A'),
                ('44553', 'PHY-101', '1', 'Fall', 1999, 'B'),
                ('45678', 'PHY-101', '1', 'Fall', 1999, 'B+'),
                ('54321', 'BIO-101', '1', 'Summer', 1998, 'A'),
                ('55739', 'MUS-101', '1', 'Spring', 1999, 'A-'),
                ('70557', 'PHY-101', '1', 'Fall', 1999, 'C+'),
                ('98765', 'EE-181', '1', 'Spring', 1998, 'B');

            INSERT INTO advisor VALUES
                ('00128', '10101'), ('12345', '45565'), ('19991', '32343'),
                ('23121', '12121'), ('44553', '22222'), ('45678', '33456'),
                ('54321', '76766'), ('55739', '15151'), ('70557', '33456'),
                ('98765', '10101');

            INSERT INTO prereq VALUES
                ('CS-190', 'CS-101'), ('CS-101', 'MAT-101'), ('EE-181', 'PHY-101'),
                ('FIN-201', 'MAT-101'), ('BIO-101', 'MAT-101'), ('PHY-101', 'MAT-101'),
                ('CS-190', 'MAT-101'), ('EE-181', 'CS-101'), ('HIS-351', 'ENG-101'),
                ('ENG-101', 'HIS-351');
            """
        )

    def _init_recipedb(self) -> None:
        cur = self.conn.cursor()
        cur.executescript(
            """
            CREATE TABLE users (
                user_id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL UNIQUE,
                email TEXT NOT NULL UNIQUE
            );

            CREATE TABLE ingredients (
                ingredient_id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL UNIQUE
            );

            CREATE TABLE units (
                unit_id INTEGER PRIMARY KEY AUTOINCREMENT,
                unit_name TEXT NOT NULL UNIQUE
            );

            CREATE TABLE actions (
                action_id INTEGER PRIMARY KEY AUTOINCREMENT,
                action_name TEXT NOT NULL UNIQUE
            );

            CREATE TABLE categories (
                category_id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL UNIQUE
            );

            CREATE TABLE recipes (
                recipe_id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE ON UPDATE CASCADE,
                title TEXT NOT NULL UNIQUE,
                prep_time INTEGER NOT NULL CHECK (prep_time > 0),
                cook_time INTEGER NOT NULL CHECK (cook_time >= 0),
                difficulty TEXT CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE recipe_ingredients (
                recipe_id INTEGER NOT NULL REFERENCES recipes(recipe_id) ON DELETE CASCADE,
                ingredient_id INTEGER NOT NULL REFERENCES ingredients(ingredient_id) ON DELETE CASCADE,
                unit_id INTEGER REFERENCES units(unit_id) ON DELETE SET NULL,
                quantity REAL NOT NULL CHECK (quantity > 0),
                PRIMARY KEY (recipe_id, ingredient_id)
            );

            CREATE TABLE steps (
                recipe_id INTEGER NOT NULL REFERENCES recipes(recipe_id) ON DELETE CASCADE,
                step_number INTEGER NOT NULL CHECK (step_number > 0),
                action_id INTEGER REFERENCES actions(action_id) ON DELETE SET NULL,
                duration INTEGER CHECK (duration >= 0),
                PRIMARY KEY (recipe_id, step_number)
            );

            CREATE TABLE recipe_categories (
                recipe_id INTEGER NOT NULL REFERENCES recipes(recipe_id) ON DELETE CASCADE,
                category_id INTEGER NOT NULL REFERENCES categories(category_id) ON DELETE CASCADE,
                PRIMARY KEY (recipe_id, category_id)
            );

            CREATE TABLE ratings (
                rating_id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
                recipe_id INTEGER NOT NULL REFERENCES recipes(recipe_id),
                rating_score INTEGER NOT NULL CHECK (rating_score BETWEEN 1 AND 5),
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE favorites (
                user_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
                recipe_id INTEGER NOT NULL REFERENCES recipes(recipe_id),
                saved_at TEXT DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (user_id, recipe_id)
            );

            INSERT INTO users (username, email) VALUES
                ('chef_mario', 'mario@example.com'), ('baker_jane', 'jane@example.com'),
                ('spicy_sam', 'sam@food.com'), ('healthy_heather', 'heather@fit.com'),
                ('keto_king', 'king@keto.com'), ('vegan_vibe', 'vibe@green.com'),
                ('pasta_pro', 'pro@italy.com'), ('grill_master', 'master@bbq.com'),
                ('sweet_sarah', 'sarah@dessert.com'), ('quick_cook', 'quick@meals.com');

            INSERT INTO ingredients (name) VALUES
                ('Chicken Breast'), ('Olive Oil'), ('Salt'), ('Black Pepper'),
                ('Garlic'), ('Onion'), ('Tomato'), ('Flour'), ('Butter'), ('Milk');

            INSERT INTO units (unit_name) VALUES
                ('Grams'), ('Kilograms'), ('Milliliters'), ('Liters'),
                ('Teaspoon'), ('Tablespoon'), ('Cup'), ('Piece'), ('Clove'), ('Pinch');

            INSERT INTO actions (action_name) VALUES
                ('Chop'), ('Fry'), ('Bake'), ('Boil'), ('Grill'),
                ('Stir'), ('Whisk'), ('Mince'), ('Simmer'), ('Steam');

            INSERT INTO categories (name) VALUES
                ('Breakfast'), ('Lunch'), ('Dinner'), ('Dessert'), ('Snack'),
                ('Vegan'), ('Gluten-Free'), ('Italian'), ('Mexican'), ('Low-Carb');

            INSERT INTO recipes (user_id, title, prep_time, cook_time, difficulty, created_at) VALUES
                (1, 'Classic Roasted Chicken', 15, 60, 'Medium', '2025-05-10 10:00:00'),
                (2, 'Simple Butter Cookies', 20, 12, 'Easy', '2025-05-11 11:30:00'),
                (3, 'Spicy Tomato Pasta', 10, 15, 'Easy', '2025-05-12 12:45:00'),
                (4, 'Garlic Steamed Veggies', 10, 10, 'Easy', '2025-05-13 13:15:00'),
                (5, 'Keto Grilled Steak', 5, 12, 'Medium', '2025-05-14 14:00:00'),
                (6, 'Vegan Onion Soup', 15, 40, 'Medium', '2025-05-15 15:20:00'),
                (7, 'Homemade Pizza Dough', 30, 0, 'Hard', '2025-05-16 16:10:00'),
                (8, 'BBQ Chicken Wings', 10, 25, 'Medium', '2025-05-17 17:05:00'),
                (9, 'Creamy Garlic Sauce', 5, 5, 'Easy', '2025-05-18 18:30:00'),
                (10, 'Quick Morning Omelet', 5, 5, 'Easy', '2025-05-19 08:00:00');

            INSERT INTO recipe_ingredients VALUES
                (1, 1, 8, 2.00), (1, 2, 6, 2.00), (3, 7, 8, 4.00), (3, 5, 9, 3.00),
                (2, 8, 7, 2.50), (2, 9, 1, 200.00), (6, 6, 8, 3.00), (9, 10, 3, 100.00),
                (10, 9, 6, 1.00), (1, 3, 10, 2.00);

            INSERT INTO steps VALUES
                (1, 1, 1, 10), (1, 2, 3, 50), (3, 1, 8, 5), (3, 2, 2, 10),
                (10, 1, 7, 2), (10, 2, 2, 3), (8, 1, 5, 20), (4, 1, 10, 10),
                (6, 1, 1, 5), (6, 2, 9, 35);

            INSERT INTO recipe_categories VALUES
                (1, 3), (2, 4), (3, 8), (4, 6), (5, 10),
                (6, 6), (7, 8), (8, 3), (9, 5), (10, 1);

            INSERT INTO ratings (user_id, recipe_id, rating_score, created_at) VALUES
                (2, 1, 5, '2025-05-11 10:00:00'), (1, 2, 4, '2025-05-12 11:00:00'),
                (3, 3, 5, '2025-05-13 12:00:00'), (4, 4, 3, '2025-05-14 13:00:00'),
                (5, 5, 5, '2025-05-15 14:00:00'), (6, 6, 4, '2025-05-16 15:00:00'),
                (7, 7, 2, '2025-05-17 16:00:00'), (8, 8, 5, '2025-05-18 17:00:00'),
                (9, 9, 4, '2025-05-19 18:00:00'), (10, 10, 5, '2025-05-20 09:00:00');

            INSERT INTO favorites (user_id, recipe_id) VALUES
                (1, 3), (1, 5), (2, 1), (3, 8), (4, 6),
                (5, 5), (6, 4), (7, 3), (8, 1), (9, 2);
            """
        )

    def _init_databricks(self) -> None:
        orders_csv = os.path.join(DATA_DIR, "retail_orders.csv")
        if os.path.exists(orders_csv):
            df_orders = pd.read_csv(orders_csv)
            df_orders["order_date"] = pd.to_datetime(df_orders["order_date"]).dt.strftime("%Y-%m-%d")
            df_orders["quantity"] = pd.to_numeric(df_orders["quantity"], errors="coerce").fillna(0).astype(int)
            df_orders["unit_price_krw"] = pd.to_numeric(df_orders["unit_price_krw"], errors="coerce").fillna(0.0)
            df_orders["discount_rate"] = pd.to_numeric(df_orders["discount_rate"], errors="coerce").fillna(0.0)
            df_orders["sales_amount_krw"] = pd.to_numeric(df_orders["sales_amount_krw"], errors="coerce").fillna(0.0)
            df_orders["returned"] = df_orders["returned"].fillna("No")
            df_orders["rating"] = pd.to_numeric(df_orders["rating"], errors="coerce")
            df_orders.to_sql("orders", self.conn, if_exists="replace", index=False)

        customers_data = [
            ("C001", "Seoul", "Premium"), ("C002", "Busan", "Standard"), ("C003", "Incheon", "Premium"),
            ("C004", "Daegu", "Standard"), ("C005", "Daejeon", "Basic"), ("C006", "Gwangju", "Standard"),
            ("C007", "Suwon", "Basic"), ("C008", "Ulsan", "Premium"), ("C009", "Jeju", "Standard"),
            ("C010", "Sejong", "Premium"), ("C011", "Yongin", "Basic"), ("C012", "Anyang", "Standard"),
        ]
        products_data = [
            ("P001", "Laptop", "Electronics"), ("P002", "Smartphone", "Electronics"), ("P003", "Headphones", "Electronics"),
            ("P004", "Office Chair", "Furniture"), ("P005", "Desk", "Furniture"), ("P006", "Coffee Beans", "Grocery"),
            ("P007", "Green Tea", "Grocery"), ("P008", "Notebook", "Stationery"), ("P009", "Pen Set", "Stationery"),
            ("P010", "Backpack", "Accessories"), ("P011", "Water Bottle", "Accessories"), ("P012", "Monitor", "Electronics"),
        ]
        pd.DataFrame(customers_data, columns=["customer_id", "home_city", "segment_from_dim"]).to_sql(
            "customers", self.conn, if_exists="replace", index=False
        )
        pd.DataFrame(products_data, columns=["product_id", "product_name_dim", "category_from_dim"]).to_sql(
            "products", self.conn, if_exists="replace", index=False
        )

        retail_csv = os.path.join(DATA_DIR, "Online_Retail-1.csv")
        if os.path.exists(retail_csv):
            nrows = None if self.load_full_online_retail else 5000
            df_retail = pd.read_csv(retail_csv, encoding="ISO-8859-1", nrows=nrows)
            df_retail = df_retail[df_retail["CustomerID"].notna()].copy()
            df_retail["Quantity"] = pd.to_numeric(df_retail["Quantity"], errors="coerce").fillna(0).astype(int)
            df_retail["UnitPrice"] = pd.to_numeric(df_retail["UnitPrice"], errors="coerce").fillna(0.0)
            df_retail["TotalPrice"] = df_retail["Quantity"] * df_retail["UnitPrice"]
            df_retail["CustomerID"] = df_retail["CustomerID"].astype(int)
            df_retail["IsUK"] = (df_retail["Country"] == "United Kingdom").astype(int)
            df_retail.to_sql("retail", self.conn, if_exists="replace", index=False)

        self.conn.execute(
            """
            CREATE TABLE IF NOT EXISTS category_revenue_summary AS
            SELECT category, ROUND(SUM(sales_amount_krw), 2) AS revenue_krw, COUNT(*) AS order_count
            FROM orders
            WHERE returned = 'No'
            GROUP BY category
            ORDER BY revenue_krw DESC
            """
        )

    def _init_bridges(self) -> None:
        cur = self.conn.cursor()
        cur.executescript(
            """
            CREATE TABLE campus_diner_profiles (
                diner_id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_id TEXT REFERENCES student(student_id) ON DELETE CASCADE,
                instructor_id TEXT REFERENCES instructor(instructor_id) ON DELETE SET NULL,
                recipe_user_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
                meal_plan TEXT NOT NULL,
                favorite_building TEXT
            );

            CREATE TABLE cafeteria_meal_logs (
                meal_log_id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_id TEXT NOT NULL REFERENCES student(student_id) ON DELETE CASCADE,
                recipe_id INTEGER NOT NULL REFERENCES recipes(recipe_id) ON DELETE CASCADE,
                building TEXT NOT NULL,
                meal_period TEXT CHECK (meal_period IN ('Breakfast', 'Lunch', 'Dinner', 'Late Study')),
                served_date TEXT NOT NULL,
                price_krw INTEGER NOT NULL
            );

            CREATE TABLE campus_store_links (
                link_id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_id TEXT NOT NULL REFERENCES student(student_id) ON DELETE CASCADE,
                customer_id TEXT NOT NULL,
                dept_name TEXT REFERENCES department(dept_name) ON DELETE SET NULL,
                campus_card_tier TEXT NOT NULL
            );

            INSERT INTO campus_diner_profiles (student_id, instructor_id, recipe_user_id, meal_plan, favorite_building) VALUES
                ('00128', '10101', 1, 'Unlimited Campus', 'Taylor'),
                ('12345', '45565', 2, '14-Meal Flex', 'Taylor'),
                ('19991', '32343', 3, '10-Meal Commuter', 'Painter'),
                ('23121', '12121', 4, 'Unlimited Campus', 'Gates'),
                ('44553', '22222', 5, '14-Meal Flex', 'Painter'),
                ('45678', '33456', 6, 'Vegan Green Plan', 'Painter'),
                ('54321', '76766', 7, '14-Meal Flex', 'Watson'),
                ('55739', '15151', 8, 'Unlimited Campus', 'Packard'),
                ('70557', '33456', 9, '10-Meal Commuter', 'Painter'),
                ('98765', '10101', 10, 'Unlimited Campus', 'Taylor');

            INSERT INTO cafeteria_meal_logs (student_id, recipe_id, building, meal_period, served_date, price_krw) VALUES
                ('00128', 1, 'Taylor', 'Dinner', '2025-05-12', 8500),
                ('00128', 3, 'Taylor', 'Lunch', '2025-05-13', 6500),
                ('12345', 2, 'Taylor', 'Late Study', '2025-05-13', 4000),
                ('19991', 8, 'Painter', 'Dinner', '2025-05-14', 9000),
                ('23121', 5, 'Gates', 'Dinner', '2025-05-14', 12000),
                ('44553', 1, 'Painter', 'Lunch', '2025-05-15', 8500),
                ('45678', 6, 'Painter', 'Lunch', '2025-05-15', 7000),
                ('54321', 4, 'Watson', 'Lunch', '2025-05-16', 6000),
                ('55739', 3, 'Packard', 'Dinner', '2025-05-16', 6500),
                ('70557', 9, 'Painter', 'Late Study', '2025-05-17', 4500),
                ('98765', 10, 'Taylor', 'Breakfast', '2025-05-18', 5000),
                ('23121', 10, 'Gates', 'Breakfast', '2025-05-18', 5000);

            INSERT INTO campus_store_links (student_id, customer_id, dept_name, campus_card_tier) VALUES
                ('00128', 'C001', 'Comp. Sci.', 'Gold Scholar'),
                ('12345', 'C002', 'Comp. Sci.', 'Silver'),
                ('19991', 'C003', 'History', 'Gold Scholar'),
                ('23121', 'C004', 'Finance', 'Platinum'),
                ('44553', 'C005', 'Physics', 'Standard'),
                ('45678', 'C006', 'Physics', 'Silver'),
                ('54321', 'C007', 'Biology', 'Standard'),
                ('55739', 'C008', 'Music', 'Gold Scholar'),
                ('70557', 'C009', 'Physics', 'Standard'),
                ('98765', 'C010', 'Elec. Eng.', 'Platinum');
            """
        )

    def list_tables(self) -> List[str]:
        with self._lock:
            cur = self.conn.execute(
                "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name"
            )
            return [row[0] for row in cur.fetchall()]

    def get_graph_data(self) -> Dict[str, Any]:
        with self._lock:
            tables = self.list_tables()
            table_set = set(tables)
            nodes = []
            links = []
            link_seen = set()

            for tbl in tables:
                col_rows = self.conn.execute(f'PRAGMA table_info("{tbl}")').fetchall()
                columns = [
                    {
                        "name": c[1],
                        "type": c[2] or "TEXT",
                        "notnull": bool(c[3]),
                        "pk": bool(c[5]),
                    }
                    for c in col_rows
                ]
                count = self.conn.execute(f'SELECT COUNT(*) FROM "{tbl}"').fetchone()[0]
                fks = self.conn.execute(f'PRAGMA foreign_key_list("{tbl}")').fetchall()

                domain = TABLE_DOMAINS.get(tbl, "academic")
                nodes.append(
                    {
                        "id": tbl,
                        "label": tbl,
                        "domain": domain,
                        "rowCount": count,
                        "columnCount": len(columns),
                        "columns": columns,
                        "description": TABLE_DESCRIPTIONS.get(tbl, "Unified database table."),
                        "degree": 0,
                    }
                )

                for fk in fks:
                    target = fk[2]
                    from_col = fk[3]
                    to_col = fk[4]
                    if target in table_set and target != tbl:
                        key = (tbl, target, from_col, to_col)
                        if key not in link_seen:
                            link_seen.add(key)
                            kind = "bridge" if domain == "bridge" or TABLE_DOMAINS.get(target) == "bridge" else "fk"
                            links.append(
                                {
                                    "source": tbl,
                                    "target": target,
                                    "fromCol": from_col,
                                    "toCol": to_col,
                                    "kind": kind,
                                }
                            )

            for logical in LOGICAL_LINKS:
                if logical["source"] in table_set and logical["target"] in table_set:
                    key = (logical["source"], logical["target"], logical["from_col"], logical["to_col"])
                    if key not in link_seen:
                        link_seen.add(key)
                        links.append(
                            {
                                "source": logical["source"],
                                "target": logical["target"],
                                "fromCol": logical["from_col"],
                                "toCol": logical["to_col"],
                                "kind": logical["kind"],
                            }
                        )

            degree_map: Dict[str, int] = {n["id"]: 0 for n in nodes}
            for lk in links:
                degree_map[lk["source"]] = degree_map.get(lk["source"], 0) + 1
                degree_map[lk["target"]] = degree_map.get(lk["target"], 0) + 1
            for n in nodes:
                n["degree"] = degree_map.get(n["id"], 0)

            return {"nodes": nodes, "links": links}

    def get_table_preview(self, table_name: str, limit: int = 50) -> Dict[str, Any]:
        with self._lock:
            tables = set(self.list_tables())
            if table_name not in tables:
                raise KeyError(f"Table '{table_name}' not found")
            safe_limit = max(1, min(int(limit), 200))
            col_rows = self.conn.execute(f'PRAGMA table_info("{table_name}")').fetchall()
            columns = [
                {"name": c[1], "type": c[2] or "TEXT", "notnull": bool(c[3]), "pk": bool(c[5])}
                for c in col_rows
            ]
            total = self.conn.execute(f'SELECT COUNT(*) FROM "{table_name}"').fetchone()[0]
            cur = self.conn.execute(f'SELECT * FROM "{table_name}" LIMIT ?', (safe_limit,))
            rows = [list(r) for r in cur.fetchall()]
            return {
                "table": table_name,
                "domain": TABLE_DOMAINS.get(table_name, "academic"),
                "description": TABLE_DESCRIPTIONS.get(table_name, ""),
                "totalRows": total,
                "columns": columns,
                "rows": rows,
            }

    def clean_sql_query(self, query: str, notebook_name: str = "") -> str:
        q = re.sub(r"^%sql\s*", "", query.strip(), flags=re.IGNORECASE)
        m_spark = re.search(r'spark\.sql\("""(.*)"""\)', q, re.DOTALL | re.IGNORECASE)
        if m_spark:
            q = m_spark.group(1)

        if "sparksql.ipynb" in notebook_name.lower():
            q = re.sub(r"\bjoin\s+customers\b", "join retail", q, flags=re.IGNORECASE)
            q = re.sub(r"\bfrom\s+customers\b", "from retail", q, flags=re.IGNORECASE)

        if "qualify" in q.lower():
            m_qualify = re.search(
                r"SELECT(.*)FROM\s+(\w+)(.*)QUALIFY\s+(\w+)\s*<=\s*(\d+)(.*)",
                q,
                re.DOTALL | re.IGNORECASE,
            )
            if m_qualify:
                q = f"""
                WITH ranked_data AS (
                    SELECT {m_qualify.group(1).strip()}
                    FROM {m_qualify.group(2).strip()} {m_qualify.group(3).strip()}
                )
                SELECT * FROM ranked_data
                WHERE {m_qualify.group(4).strip()} <= {m_qualify.group(5).strip()}
                {m_qualify.group(6).strip()}
                """
        return q.strip()

    def detect_touched_tables(self, sql: str) -> List[str]:
        tables = self.list_tables()
        lowered = sql.lower()
        touched = []
        for t in tables:
            if re.search(rf"\b{re.escape(t.lower())}\b", lowered):
                touched.append(t)
        return touched

    def execute_query(self, query: str, notebook: str = "") -> Dict[str, Any]:
        with self._lock:
            cleaned = self.clean_sql_query(query, notebook)
            if not cleaned:
                raise ValueError("SQL query cannot be empty")

            start = time.perf_counter()
            if "saveastable" in query.lower():
                self.conn.execute("DROP TABLE IF EXISTS category_revenue_summary")
                self.conn.execute(
                    """
                    CREATE TABLE category_revenue_summary AS
                    SELECT category, ROUND(SUM(sales_amount_krw), 2) AS revenue_krw, COUNT(*) AS order_count
                    FROM orders
                    WHERE returned = 'No'
                    GROUP BY category
                    ORDER BY revenue_krw DESC
                    """
                )
                self.conn.commit()
                elapsed = round((time.perf_counter() - start) * 1000.0, 2)
                return {
                    "columns": ["status"],
                    "rows": [["Refreshed materialized table 'category_revenue_summary' from orders."]],
                    "rowCount": 1,
                    "executionTimeMs": elapsed,
                    "touchedTables": ["orders", "category_revenue_summary"],
                    "executedSql": cleaned,
                    "mutated": True,
                }

            statements = _split_sql_statements(cleaned)
            if not statements:
                raise ValueError("SQL query cannot be empty")

            cur = self.conn.cursor()
            last_columns: Optional[List[str]] = None
            last_rows: List[List[Any]] = []
            last_row_count = 0
            total_affected = 0
            mutated = False

            for stmt in statements:
                cur.execute(stmt)
                if cur.description:
                    last_columns = [d[0] for d in cur.description]
                    all_rows = cur.fetchall()
                    last_row_count = len(all_rows)
                    last_rows = [list(r) for r in all_rows[:500]]
                else:
                    mutated = True
                    if cur.rowcount and cur.rowcount > 0:
                        total_affected += cur.rowcount

            if mutated:
                self.conn.commit()

            if last_columns is not None:
                columns = last_columns
                rows = last_rows
                row_count = last_row_count
            else:
                columns = ["rows_affected"]
                rows = [[total_affected]]
                row_count = 1

            elapsed = round((time.perf_counter() - start) * 1000.0, 2)
            return {
                "columns": columns,
                "rows": rows,
                "rowCount": row_count,
                "executionTimeMs": elapsed,
                "touchedTables": self.detect_touched_tables(cleaned),
                "executedSql": cleaned,
                "mutated": mutated,
            }

    def get_student_journey(self, student_id: str) -> Dict[str, Any]:
        with self._lock:
            st = self.conn.execute(
                """
                SELECT s.student_id, s.name, s.dept_name, s.tot_cred,
                       d.building AS dept_building, d.budget AS dept_budget,
                       i.name AS advisor_name, i.instructor_id AS advisor_id
                FROM student s
                LEFT JOIN department d ON s.dept_name = d.dept_name
                LEFT JOIN advisor a ON s.student_id = a.student_id
                LEFT JOIN instructor i ON a.instructor_id = i.instructor_id
                WHERE s.student_id = ?
                """,
                (student_id,),
            ).fetchone()
            if not st:
                raise KeyError(f"Student '{student_id}' not found")

            courses = [
                dict(r)
                for r in self.conn.execute(
                    """
                    SELECT t.course_id, c.title, c.credits, t.semester, t.year, t.grade,
                           sec.building, sec.room_number
                    FROM takes t
                    JOIN course c ON t.course_id = c.course_id
                    LEFT JOIN section sec ON t.course_id = sec.course_id
                        AND t.sec_id = sec.sec_id AND t.semester = sec.semester AND t.year = sec.year
                    WHERE t.student_id = ?
                    """,
                    (student_id,),
                ).fetchall()
            ]

            diner = self.conn.execute(
                """
                SELECT p.meal_plan, p.favorite_building, u.user_id, u.username, u.email
                FROM campus_diner_profiles p
                JOIN users u ON p.recipe_user_id = u.user_id
                WHERE p.student_id = ?
                """,
                (student_id,),
            ).fetchone()

            meals = [
                dict(r)
                for r in self.conn.execute(
                    """
                    SELECT m.meal_log_id, r.recipe_id, r.title, r.difficulty,
                           (r.prep_time + r.cook_time) AS total_time_min,
                           m.building, m.meal_period, m.served_date, m.price_krw
                    FROM cafeteria_meal_logs m
                    JOIN recipes r ON m.recipe_id = r.recipe_id
                    WHERE m.student_id = ?
                    ORDER BY m.served_date DESC
                    """,
                    (student_id,),
                ).fetchall()
            ]

            store_link = self.conn.execute(
                """
                SELECT l.customer_id, l.campus_card_tier, c.home_city, c.segment_from_dim
                FROM campus_store_links l
                LEFT JOIN customers c ON l.customer_id = c.customer_id
                WHERE l.student_id = ?
                """,
                (student_id,),
            ).fetchone()

            store_orders: List[Dict[str, Any]] = []
            store_spend = 0.0
            if store_link:
                cid = store_link["customer_id"]
                rows = self.conn.execute(
                    """
                    SELECT o.order_id, o.order_date, o.category, o.product_name,
                           o.quantity, o.sales_amount_krw, o.returned, o.rating
                    FROM orders o
                    WHERE o.customer_id = ?
                    ORDER BY o.order_date DESC
                    LIMIT 15
                    """,
                    (cid,),
                ).fetchall()
                store_orders = [dict(r) for r in rows]
                spend_row = self.conn.execute(
                    "SELECT COALESCE(SUM(sales_amount_krw), 0) FROM orders WHERE customer_id = ? AND returned = 'No'",
                    (cid,),
                ).fetchone()
                store_spend = round(float(spend_row[0] or 0), 2)

            return {
                "student": dict(st),
                "courses": courses,
                "dinerProfile": dict(diner) if diner else None,
                "cafeteriaMeals": meals,
                "storeProfile": dict(store_link) if store_link else None,
                "storeOrders": store_orders,
                "totalStoreSpendKrw": store_spend,
            }
