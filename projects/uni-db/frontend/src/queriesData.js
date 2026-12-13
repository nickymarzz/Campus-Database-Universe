// Beautifully structured queries extracted from Uni_DB.sql for the Query Console and local mock executions
export const queryCategories = [
  {
    id: 'selects',
    name: 'Basic Selects & Ordering',
    icon: 'Database',
    queries: [
      {
        id: 'sel-1',
        title: 'Distinct Buildings',
        explanation: 'Retrieves all unique buildings that contain classrooms in the university.',
        sql: 'SELECT DISTINCT building\nFROM classroom;',
        mockResult: [
          { building: 'Taylor' },
          { building: 'Watson' },
          { building: 'Painter' },
          { building: 'Packard' },
          { building: 'Gates' }
        ]
      },
      {
        id: 'sel-2',
        title: 'Classrooms with Capacity > 30',
        explanation: 'Retrieves classroom buildings, room numbers, and capacities where capacity is greater than 30.',
        sql: 'SELECT building, room_number, capacity\nFROM classroom\nWHERE capacity > 30;',
        mockResult: [
          { building: 'Taylor', room_number: '3128', capacity: 50 },
          { building: 'Watson', room_number: '101', capacity: 45 },
          { building: 'Painter', room_number: '202', capacity: 40 },
          { building: 'Packard', room_number: '101', capacity: 100 },
          { building: 'Packard', room_number: '102', capacity: 80 },
          { building: 'Gates', room_number: '301', capacity: 60 },
          { building: 'Gates', room_number: '302', capacity: 55 }
        ]
      },
      {
        id: 'sel-3',
        title: 'Departments with Budgets between 70k and 80k',
        explanation: 'Uses BETWEEN operator to find departments with budget in the range $70,000 to $80,000.',
        sql: 'SELECT dept_name, budget\nFROM department\nWHERE budget BETWEEN 70000 AND 80000;',
        mockResult: [
          { dept_name: 'Music', budget: 80000.00 },
          { dept_name: 'History', budget: 75000.00 },
          { dept_name: 'English', budget: 70000.00 }
        ]
      },
      {
        id: 'sel-4',
        title: 'Courses with Title containing "Intro"',
        explanation: 'Uses the LIKE wildcards to find all courses that have the substring "Intro" in their title.',
        sql: "SELECT course_id, title\nFROM course\nWHERE title LIKE '%Intro%';",
        mockResult: [
          { course_id: 'CS-101', title: 'Intro. to CS' },
          { course_id: 'BIO-101', title: 'Intro. to Bio' }
        ]
      },
      {
        id: 'sel-5',
        title: 'Classrooms Ordered by Capacity Descending',
        explanation: 'Orders the classroom records from largest capacity to smallest.',
        sql: 'SELECT building, room_number, capacity\nFROM classroom\nORDER BY capacity DESC;',
        mockResult: [
          { building: 'Packard', room_number: '101', capacity: 100 },
          { building: 'Packard', room_number: '102', capacity: 80 },
          { building: 'Gates', room_number: '301', capacity: 60 },
          { building: 'Gates', room_number: '302', capacity: 55 },
          { building: 'Taylor', room_number: '3128', capacity: 50 },
          { building: 'Watson', room_number: '101', capacity: 45 },
          { building: 'Painter', room_number: '202', capacity: 40 },
          { building: 'Taylor', room_number: '112', capacity: 30 },
          { building: 'Watson', room_number: '120', capacity: 25 },
          { building: 'Painter', room_number: '514', capacity: 15 }
        ]
      },
      {
        id: 'sel-6',
        title: 'Top 2 Classrooms by Capacity',
        explanation: 'Retrieves the top 2 largest classrooms using the T-SQL SELECT TOP clause.',
        sql: 'SELECT TOP 2 building, room_number, capacity\nFROM classroom\nORDER BY capacity DESC;',
        mockResult: [
          { building: 'Packard', room_number: '101', capacity: 100 },
          { building: 'Packard', room_number: '102', capacity: 80 }
        ]
      },
      {
        id: 'sel-7',
        title: 'Offset Pagination',
        explanation: 'Offsets by 2 rows and fetches the next 2 rows of classroom listings ordered by capacity ascending.',
        sql: 'SELECT building, room_number, capacity\nFROM classroom\nORDER BY capacity ASC\nOFFSET 2 ROWS FETCH NEXT 2 ROWS ONLY;',
        mockResult: [
          { building: 'Watson', room_number: '120', capacity: 25 },
          { building: 'Taylor', room_number: '112', capacity: 30 }
        ]
      }
    ]
  },
  {
    id: 'operators',
    name: 'Operators & Expressions',
    icon: 'Percent',
    queries: [
      {
        id: 'op-1',
        title: 'Credits Incremented',
        explanation: 'Demonstrates basic arithmetic addition in a SELECT statement.',
        sql: 'SELECT course_id, title, credits, credits + 1 AS increased_credits\nFROM course;',
        mockResult: [
          { course_id: 'CS-101', title: 'Intro. to CS', credits: 4, increased_credits: 5 },
          { course_id: 'CS-190', title: 'Game Design', credits: 4, increased_credits: 5 },
          { course_id: 'BIO-101', title: 'Intro. to Bio', credits: 4, increased_credits: 5 },
          { course_id: 'PHY-101', title: 'Principles of Physics', credits: 4, increased_credits: 5 },
          { course_id: 'MUS-101', title: 'Music Theory', credits: 3, increased_credits: 4 },
          { course_id: 'FIN-201', title: 'Investment Banking', credits: 3, increased_credits: 4 },
          { course_id: 'HIS-351', title: 'World History', credits: 3, increased_credits: 4 },
          { course_id: 'MAT-101', title: 'Calculus I', credits: 4, increased_credits: 5 },
          { course_id: 'EE-181', title: 'Digital Systems', credits: 3, increased_credits: 4 },
          { course_id: 'ENG-101', title: 'Freshman English', credits: 3, increased_credits: 4 }
        ]
      },
      {
        id: 'op-2',
        title: 'Instructors with Name Starting with S',
        explanation: 'String matching using LIKE and the % wildcard character.',
        sql: "SELECT instructor_id, name, dept_name\nFROM instructor\nWHERE name LIKE 'S%';",
        mockResult: [
          { instructor_id: '10101', name: 'Srinivasan', dept_name: 'Comp. Sci.' },
          { instructor_id: '76543', name: 'Singh', dept_name: 'Finance' }
        ]
      },
      {
        id: 'op-3',
        title: 'Department Union Course Names',
        explanation: 'Combines all department names from department and course tables (removing duplicates).',
        sql: 'SELECT dept_name FROM department\nUNION\nSELECT dept_name FROM course;',
        mockResult: [
          { dept_name: 'Biology' },
          { dept_name: 'Comp. Sci.' },
          { dept_name: 'Elec. Eng.' },
          { dept_name: 'English' },
          { dept_name: 'Finance' },
          { dept_name: 'History' },
          { dept_name: 'Math' },
          { dept_name: 'Music' },
          { dept_name: 'Physics' },
          { dept_name: 'Psychology' }
        ]
      },
      {
        id: 'op-4',
        title: 'Department Intersect Student Departments',
        explanation: 'Finds departments that exist in both the department table and have active students enrolled.',
        sql: 'SELECT dept_name FROM department\nINTERSECT\nSELECT dept_name FROM student;',
        mockResult: [
          { dept_name: 'Biology' },
          { dept_name: 'Comp. Sci.' },
          { dept_name: 'Elec. Eng.' },
          { dept_name: 'Finance' },
          { dept_name: 'History' },
          { dept_name: 'Music' },
          { dept_name: 'Physics' }
        ]
      },
      {
        id: 'op-5',
        title: 'Active Instructors (Correlated EXISTS)',
        explanation: 'Finds all instructors who are currently teaching at least one course section using the EXISTS subquery.',
        sql: 'SELECT instructor_id, name, dept_name\nFROM instructor i\nWHERE EXISTS (\n    SELECT 1\n    FROM teaches t\n    WHERE t.instructor_id = i.instructor_id\n);',
        mockResult: [
          { instructor_id: '10101', name: 'Srinivasan', dept_name: 'Comp. Sci.' },
          { instructor_id: '12121', name: 'Wu', dept_name: 'Finance' },
          { instructor_id: '15151', name: 'Mozart', dept_name: 'Music' },
          { instructor_id: '22222', name: 'Einstein', dept_name: 'Physics' },
          { instructor_id: '32343', name: 'El Said', dept_name: 'History' },
          { instructor_id: '33456', name: 'Gold', dept_name: 'Physics' },
          { instructor_id: '45565', name: 'Katz', dept_name: 'Comp. Sci.' },
          { instructor_id: '76543', name: 'Singh', dept_name: 'Finance' },
          { instructor_id: '76766', name: 'Crick', dept_name: 'Biology' }
        ]
      }
    ]
  },
  {
    id: 'joins',
    name: 'Joins & Relations',
    icon: 'Shuffle',
    queries: [
      {
        id: 'join-1',
        title: 'Inner Join: Course & Department',
        explanation: 'Performs a standard inner join on dept_name to find courses and their corresponding buildings.',
        sql: 'SELECT course.course_id, course.title, department.dept_name, department.building\nFROM course \nINNER JOIN department ON course.dept_name = department.dept_name;',
        mockResult: [
          { course_id: 'CS-101', title: 'Intro. to CS', dept_name: 'Comp. Sci.', building: 'Taylor' },
          { course_id: 'CS-190', title: 'Game Design', dept_name: 'Comp. Sci.', building: 'Taylor' },
          { course_id: 'BIO-101', title: 'Intro. to Bio', dept_name: 'Biology', building: 'Watson' },
          { course_id: 'PHY-101', title: 'Principles of Physics', dept_name: 'Physics', building: 'Painter' },
          { course_id: 'MUS-101', title: 'Music Theory', dept_name: 'Music', building: 'Packard' },
          { course_id: 'FIN-201', title: 'Investment Banking', dept_name: 'Finance', building: 'Gates' },
          { course_id: 'HIS-351', title: 'World History', dept_name: 'History', building: 'Painter' },
          { course_id: 'MAT-101', title: 'Calculus I', dept_name: 'Math', building: 'Taylor' },
          { course_id: 'EE-181', title: 'Digital Systems', dept_name: 'Elec. Eng.', building: 'Taylor' },
          { course_id: 'ENG-101', title: 'Freshman English', dept_name: 'English', building: 'Watson' }
        ]
      },
      {
        id: 'join-2',
        title: 'Left Join: Instructors & Departments',
        explanation: 'Shows all instructors, including Brown who has a NULL department, and links their department data.',
        sql: 'SELECT instructor.instructor_id, instructor.name, department.dept_name, department.budget\nFROM instructor\nLEFT JOIN department ON instructor.dept_name = department.dept_name;',
        mockResult: [
          { instructor_id: '10101', name: 'Srinivasan', dept_name: 'Comp. Sci.', budget: 100000.00 },
          { instructor_id: '12121', name: 'Wu', dept_name: 'Finance', budget: 120000.00 },
          { instructor_id: '15151', name: 'Mozart', dept_name: 'Music', budget: 80000.00 },
          { instructor_id: '22222', name: 'Einstein', dept_name: 'Physics', budget: 95000.00 },
          { instructor_id: '32343', name: 'El Said', dept_name: 'History', budget: 75000.00 },
          { instructor_id: '33456', name: 'Gold', dept_name: 'Physics', budget: 95000.00 },
          { instructor_id: '45565', name: 'Katz', dept_name: 'Comp. Sci.', budget: 100000.00 },
          { instructor_id: '58583', name: 'Califieri', dept_name: 'History', budget: 75000.00 },
          { instructor_id: '76543', name: 'Singh', dept_name: 'Finance', budget: 120000.00 },
          { instructor_id: '76766', name: 'Crick', dept_name: 'Biology', budget: 90000.00 },
          { instructor_id: '11003', name: 'Brown', dept_name: null, budget: null }
        ]
      },
      {
        id: 'join-3',
        title: 'Course Prerequisites Self-Join',
        explanation: 'Resolves self-referencing prerequisite relationships to show courses and their prerequisites side-by-side.',
        sql: 'SELECT c1.title AS course,\n       c2.title AS prerequisite\nFROM course AS c1\nLEFT JOIN prereq ON c1.course_id = prereq.course_id \nLEFT JOIN course AS c2 ON prereq.prereq_id = c2.course_id;',
        mockResult: [
          { course: 'Intro. to CS', prerequisite: 'Calculus I' },
          { course: 'Game Design', prerequisite: 'Intro. to CS' },
          { course: 'Game Design', prerequisite: 'Calculus I' },
          { course: 'Intro. to Bio', prerequisite: 'Calculus I' },
          { course: 'Principles of Physics', prerequisite: 'Calculus I' },
          { course: 'Music Theory', prerequisite: null },
          { course: 'Investment Banking', prerequisite: 'Calculus I' },
          { course: 'World History', prerequisite: 'Freshman English' },
          { course: 'Calculus I', prerequisite: null },
          { course: 'Digital Systems', prerequisite: 'Principles of Physics' },
          { course: 'Digital Systems', prerequisite: 'Intro. to CS' },
          { course: 'Freshman English', prerequisite: 'World History' }
        ]
      },
      {
        id: 'join-4',
        title: 'Joining 5 Tables: Student, Instructor & Section Details',
        explanation: 'A highly comprehensive join tracing students, their enrolled sections, courses, and the instructors teaching them.',
        sql: 'SELECT student.student_id, student.name AS student_name, course.course_id, course.title, instructor.name AS instructor_name \nFROM student\nJOIN takes ON student.student_id = takes.student_id\nJOIN section ON takes.course_id = section.course_id \n\tAND takes.sec_id = section.sec_id\n\tAND takes.semester = section.semester\n\tAND takes.year = section.year\nJOIN course ON section.course_id = course.course_id\nJOIN teaches ON section.course_id = teaches.course_id\n\tAND section.sec_id = teaches.sec_id\n\tAND section.semester = teaches.semester\n\tAND section.year = teaches.year\nJOIN instructor ON teaches.instructor_id = instructor.instructor_id;',
        mockResult: [
          { student_id: '00128', student_name: 'Zhang', course_id: 'CS-101', title: 'Intro. to CS', instructor_name: 'Srinivasan' },
          { student_id: '00128', student_name: 'Zhang', course_id: 'CS-101', title: 'Intro. to CS', instructor_name: 'Katz' },
          { student_id: '12345', student_name: 'Shankar', course_id: 'CS-101', title: 'Intro. to CS', instructor_name: 'Srinivasan' },
          { student_id: '12345', student_name: 'Shankar', course_id: 'CS-101', title: 'Intro. to CS', instructor_name: 'Katz' },
          { student_id: '19991', student_name: 'Brandt', course_id: 'HIS-351', title: 'World History', instructor_name: 'El Said' },
          { student_id: '23121', student_name: 'Chavez', course_id: 'FIN-201', title: 'Investment Banking', instructor_name: 'Wu' },
          { student_id: '23121', student_name: 'Chavez', course_id: 'FIN-201', title: 'Investment Banking', instructor_name: 'Singh' },
          { student_id: '44553', student_name: 'Peltier', course_id: 'PHY-101', title: 'Principles of Physics', instructor_name: 'Einstein' },
          { student_id: '44553', student_name: 'Peltier', course_id: 'PHY-101', title: 'Principles of Physics', instructor_name: 'Gold' },
          { student_id: '45678', student_name: 'Levy', course_id: 'PHY-101', title: 'Principles of Physics', instructor_name: 'Einstein' },
          { student_id: '45678', student_name: 'Levy', course_id: 'PHY-101', title: 'Principles of Physics', instructor_name: 'Gold' },
          { student_id: '54321', student_name: 'Williams', course_id: 'BIO-101', title: 'Intro. to Bio', instructor_name: 'Crick' },
          { student_id: '55739', student_name: 'Sanchez', course_id: 'MUS-101', title: 'Music Theory', instructor_name: 'Mozart' },
          { student_id: '70557', student_name: 'Snow', course_id: 'PHY-101', title: 'Principles of Physics', instructor_name: 'Einstein' },
          { student_id: '70557', student_name: 'Snow', course_id: 'PHY-101', title: 'Principles of Physics', instructor_name: 'Gold' }
        ]
      }
    ]
  },
  {
    id: 'subqueries',
    name: 'Subqueries',
    icon: 'Layers',
    queries: [
      {
        id: 'sub-1',
        title: 'Single-Row Nested Select',
        explanation: 'Uses a subquery in the SELECT clause to fetch the maximum university salary and display it alongside every course.',
        sql: 'SELECT title,\n       (\n         SELECT MAX(salary) FROM instructor \n       ) AS max_university_salary\nFROM course;',
        mockResult: [
          { title: 'Intro. to CS', max_university_salary: 95000.00 },
          { title: 'Game Design', max_university_salary: 95000.00 },
          { title: 'Intro. to Bio', max_university_salary: 95000.00 },
          { title: 'Principles of Physics', max_university_salary: 95000.00 },
          { title: 'Music Theory', max_university_salary: 95000.00 },
          { title: 'Investment Banking', max_university_salary: 95000.00 },
          { title: 'World History', max_university_salary: 95000.00 },
          { title: 'Calculus I', max_university_salary: 95000.00 },
          { title: 'Digital Systems', max_university_salary: 95000.00 },
          { title: 'Freshman English', max_university_salary: 95000.00 }
        ]
      },
      {
        id: 'sub-2',
        title: 'Scalar Subquery Comparison',
        explanation: 'Finds all instructors whose salary is higher than the minimum salary in the Physics department.',
        sql: "SELECT name, salary\nFROM instructor\nWHERE salary > (\n    SELECT MIN(salary)\n    FROM instructor\n    WHERE dept_name = 'Physics'\n);",
        mockResult: [
          { name: 'Wu', salary: 90000.00 },
          { name: 'Einstein', salary: 95000.00 },
          { name: 'Gold', salary: 87000.00 },
          { name: 'Katz', salary: 75000.00 },
          { name: 'Singh', salary: 80000.00 }
        ]
      },
      {
        id: 'sub-3',
        title: 'Multi-Row Subquery IN',
        explanation: 'Retrieves instructors teaching classes within the Computer Science department using nested IN subqueries.',
        sql: "SELECT name \nFROM instructor\nWHERE instructor_id IN (\n    SELECT instructor_id \n    FROM teaches\n    WHERE course_id IN (\n        SELECT course_id\n        FROM course\n        WHERE dept_name = 'Comp. Sci.'\n    )\n);",
        mockResult: [
          { name: 'Srinivasan' },
          { name: 'Katz' }
        ]
      },
      {
        id: 'sub-4',
        title: 'Correlated Subquery: Department Major Match',
        explanation: 'Retrieves students who have enrolled in a course offered by their own major department.',
        sql: 'SELECT student_id, name \nFROM student s \nWHERE EXISTS (\n    SELECT 1\n    FROM takes t\n    JOIN course c ON t.course_id = c.course_id \n    WHERE t.student_id = s.student_id\n      AND c.dept_name = s.dept_name\n);',
        mockResult: [
          { student_id: '00128', name: 'Zhang' },
          { student_id: '12345', name: 'Shankar' },
          { student_id: '19991', name: 'Brandt' },
          { student_id: '23121', name: 'Chavez' },
          { student_id: '44553', name: 'Peltier' },
          { student_id: '45678', name: 'Levy' },
          { student_id: '54321', name: 'Williams' },
          { student_id: '55739', name: 'Sanchez' },
          { student_id: '70557', name: 'Snow' }
        ]
      }
    ]
  },
  {
    id: 'conditional',
    name: 'Conditional logic & CASE',
    icon: 'ToggleLeft',
    queries: [
      {
        id: 'cond-1',
        title: 'Simple CASE: Course Credit Category',
        explanation: 'Uses a simple CASE syntax to categorize courses based on credit load.',
        sql: "SELECT course_id, title, credits,\n  CASE credits\n    WHEN 1 THEN 'low'\n    WHEN 2 THEN 'low'\n    WHEN 3 THEN 'standard'\n    WHEN 4 THEN 'high'\n    ELSE 'special'\n  END AS credit_category\nFROM course\nWHERE dept_name = 'Comp. Sci.';",
        mockResult: [
          { course_id: 'CS-101', title: 'Intro. to CS', credits: 4, credit_category: 'high' },
          { course_id: 'CS-190', title: 'Game Design', credits: 4, credit_category: 'high' }
        ]
      },
      {
        id: 'cond-2',
        title: 'Searched CASE: Academic Level by Credits',
        explanation: 'Uses a searched CASE expression to classify students into freshman, sophomore, junior, or senior.',
        sql: "SELECT student_id, name, tot_cred,\n  CASE\n    WHEN tot_cred >= 90 THEN 'senior'\n    WHEN tot_cred >= 60 THEN 'junior'\n    WHEN tot_cred >= 30 THEN 'sophomore'\n    WHEN tot_cred > 0 THEN 'freshman'\n    ELSE 'no credits'\n  END AS academic_level\nFROM student\nORDER BY tot_cred DESC;",
        mockResult: [
          { student_id: '23121', name: 'Chavez', tot_cred: 110, academic_level: 'senior' },
          { student_id: '00128', name: 'Zhang', tot_cred: 102, academic_level: 'senior' },
          { student_id: '98765', name: 'Bourikas', tot_cred: 98, academic_level: 'senior' },
          { student_id: '19991', name: 'Brandt', tot_cred: 80, academic_level: 'junior' },
          { student_id: '44553', name: 'Peltier', tot_cred: 56, academic_level: 'sophomore' },
          { student_id: '54321', name: 'Williams', tot_cred: 54, academic_level: 'sophomore' },
          { student_id: '45678', name: 'Levy', tot_cred: 46, academic_level: 'sophomore' },
          { student_id: '55739', name: 'Sanchez', tot_cred: 38, academic_level: 'sophomore' },
          { student_id: '12345', name: 'Shankar', tot_cred: 32, academic_level: 'sophomore' },
          { student_id: '70557', name: 'Snow', tot_cred: 20, academic_level: 'freshman' }
        ]
      },
      {
        id: 'cond-3',
        title: 'COALESCE Handler',
        explanation: 'Handles null values using COALESCE to display a fallback message if an instructor has no department assigned.',
        sql: "SELECT instructor_id, name,\n  COALESCE(dept_name, 'No Department Assigned') AS department \nFROM instructor;",
        mockResult: [
          { instructor_id: '10101', name: 'Srinivasan', department: 'Comp. Sci.' },
          { instructor_id: '12121', name: 'Wu', department: 'Finance' },
          { instructor_id: '15151', name: 'Mozart', department: 'Music' },
          { instructor_id: '22222', name: 'Einstein', department: 'Physics' },
          { instructor_id: '32343', name: 'El Said', department: 'History' },
          { instructor_id: '33456', name: 'Gold', department: 'Physics' },
          { instructor_id: '45565', name: 'Katz', department: 'Comp. Sci.' },
          { instructor_id: '58583', name: 'Califieri', department: 'History' },
          { instructor_id: '76543', name: 'Singh', department: 'Finance' },
          { instructor_id: '76766', name: 'Crick', department: 'Biology' },
          { instructor_id: '11003', name: 'Brown', department: 'No Department Assigned' }
        ]
      }
    ]
  },
  {
    id: 'date',
    name: 'Date & Time Operations',
    icon: 'Calendar',
    queries: [
      {
        id: 'date-1',
        title: 'Current Date and Time Helpers',
        explanation: 'Runs standard T-SQL date functions like GETDATE() and SYSDATETIME() to fetch system timestamps.',
        sql: 'SELECT GETDATE() AS current_datetime, \n       SYSDATETIME() AS current_datetime2,\n       CURRENT_TIMESTAMP AS [current_timestamp];',
        mockResult: [
          {
            current_datetime: '2026-05-20 15:07:00.123',
            current_datetime2: '2026-05-20 15:07:00.1234567',
            current_timestamp: '2026-05-20 15:07:00.123'
          }
        ]
      },
      {
        id: 'date-2',
        title: 'DATEADD and DATEDIFF Calculations',
        explanation: 'Uses DATEADD to find a date 7 days later and DATEDIFF to calculate years difference between two dates.',
        sql: "SELECT DATEADD(day, 7, '2025-05-10') AS one_week_later,\n       DATEADD(month, -2, '2025-05-10') AS two_months_earlier,\n       DATEDIFF(year, '2023-01-15', '2025-05-10') AS years_diff;",
        mockResult: [
          { one_week_later: '2025-05-17', two_months_earlier: '2025-03-10', years_diff: 2 }
        ]
      },
      {
        id: 'date-3',
        title: 'Employee Years Employed Calculation',
        explanation: 'Calculates length of service in years from employee hire dates using DATEDIFF relative to a target date.',
        sql: "SELECT name, hire_date, \n       DATEDIFF(year, hire_date, '2025-05-10') AS years_employed \nFROM employee;",
        mockResult: [
          { name: 'Heion', hire_date: '2023-01-15', years_employed: 2 },
          { name: 'Jack', hire_date: '2024-06-20', years_employed: 1 },
          { name: 'Hamed', hire_date: '2022-03-10', years_employed: 3 }
        ]
      }
    ]
  },
  {
    id: 'window',
    name: 'Window Functions',
    icon: 'Grid',
    queries: [
      {
        id: 'win-1',
        title: 'Row Number, Rank, and Dense Rank Comparison',
        explanation: 'Executes ROW_NUMBER(), RANK(), and DENSE_RANK() concurrently over instructors grouped by department.',
        sql: 'SELECT i.name, i.dept_name, i.salary,\n       ROW_NUMBER() OVER (PARTITION BY dept_name ORDER BY salary DESC) AS row_num, \n       RANK() OVER (PARTITION BY dept_name ORDER BY salary DESC) AS rank,\n       DENSE_RANK() OVER (PARTITION BY dept_name ORDER BY salary DESC) AS dense_rank \nFROM instructor i\nORDER BY dept_name, salary DESC;',
        mockResult: [
          { name: 'Crick', dept_name: 'Biology', salary: 72000.00, row_num: 1, rank: 1, dense_rank: 1 },
          { name: 'Katz', dept_name: 'Comp. Sci.', salary: 75000.00, row_num: 1, rank: 1, dense_rank: 1 },
          { name: 'Srinivasan', dept_name: 'Comp. Sci.', salary: 65000.00, row_num: 2, rank: 2, dense_rank: 2 },
          { name: 'Wu', dept_name: 'Finance', salary: 90000.00, row_num: 1, rank: 1, dense_rank: 1 },
          { name: 'Singh', dept_name: 'Finance', salary: 80000.00, row_num: 2, rank: 2, dense_rank: 2 },
          { name: 'El Said', dept_name: 'History', salary: 60000.00, row_num: 1, rank: 1, dense_rank: 1 },
          { name: 'Califieri', dept_name: 'History', salary: 62000.00, row_num: 2, rank: 2, dense_rank: 2 },
          { name: 'Mozart', dept_name: 'Music', salary: 40000.00, row_num: 1, rank: 1, dense_rank: 1 },
          { name: 'Einstein', dept_name: 'Physics', salary: 95000.00, row_num: 1, rank: 1, dense_rank: 1 },
          { name: 'Gold', dept_name: 'Physics', salary: 87000.00, row_num: 2, rank: 2, dense_rank: 2 }
        ]
      },
      {
        id: 'win-2',
        title: 'Running Budget Totals',
        explanation: 'Computes a running total of department budgets in descending order using ROWS BETWEEN UNBOUNDED PRECEDING.',
        sql: 'SELECT dept_name, budget,\n       SUM(budget) OVER (\n           ORDER BY budget DESC \n           ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\n       ) AS running_total \nFROM department\nORDER BY budget DESC;',
        mockResult: [
          { dept_name: 'Finance', budget: 120000.00, running_total: 120000.00 },
          { dept_name: 'Elec. Eng.', budget: 110000.00, running_total: 230000.00 },
          { dept_name: 'Comp. Sci.', budget: 100000.00, running_total: 330000.00 },
          { dept_name: 'Physics', budget: 95000.00, running_total: 425000.00 },
          { dept_name: 'Biology', budget: 90000.00, running_total: 515000.00 },
          { dept_name: 'Psychology', budget: 88000.00, running_total: 603000.00 },
          { dept_name: 'Math', budget: 85000.00, running_total: 688000.00 },
          { dept_name: 'Music', budget: 80000.00, running_total: 768000.00 },
          { dept_name: 'History', budget: 75000.00, running_total: 843000.00 },
          { dept_name: 'English', budget: 70000.00, running_total: 913000.00 }
        ]
      },
      {
        id: 'win-3',
        title: 'Lag and Lead Salaries',
        explanation: 'Uses LAG() and LEAD() functions to access preceding and succeeding instructor salaries within the same department.',
        sql: 'SELECT name, dept_name, salary,\n       LAG(salary) OVER (PARTITION BY dept_name ORDER BY salary DESC) AS pre_salary,\n       LEAD(salary) OVER (PARTITION BY dept_name ORDER BY salary DESC) AS next_salary \nFROM instructor\nWHERE dept_name IS NOT NULL\nORDER BY dept_name, salary DESC;',
        mockResult: [
          { name: 'Crick', dept_name: 'Biology', salary: 72000.00, pre_salary: null, next_salary: null },
          { name: 'Katz', dept_name: 'Comp. Sci.', salary: 75000.00, pre_salary: null, next_salary: 65000.00 },
          { name: 'Srinivasan', dept_name: 'Comp. Sci.', salary: 65000.00, pre_salary: 75000.00, next_salary: null },
          { name: 'Wu', dept_name: 'Finance', salary: 90000.00, pre_salary: null, next_salary: 80000.00 },
          { name: 'Singh', dept_name: 'Finance', salary: 80000.00, pre_salary: 90000.00, next_salary: null },
          { name: 'Califieri', dept_name: 'History', salary: 62000.00, pre_salary: null, next_salary: 60000.00 },
          { name: 'El Said', dept_name: 'History', salary: 60000.00, pre_salary: 62000.00, next_salary: null },
          { name: 'Mozart', dept_name: 'Music', salary: 40000.00, pre_salary: null, next_salary: null },
          { name: 'Einstein', dept_name: 'Physics', salary: 95000.00, pre_salary: null, next_salary: 87000.00 },
          { name: 'Gold', dept_name: 'Physics', salary: 87000.00, pre_salary: 95000.00, next_salary: null }
        ]
      }
    ]
  },
  {
    id: 'ctes',
    name: 'CTEs & Views',
    icon: 'GitCommit',
    queries: [
      {
        id: 'cte-1',
        title: 'CTE: High Capacity Classrooms',
        explanation: 'Defines a Common Table Expression to filter classrooms with capacity > 50, then left joins it with departments.',
        sql: ';WITH HighCapacityClassroom AS (\n    SELECT building, room_number, capacity \n    FROM classroom\t\n    WHERE capacity > 50\n)\nSELECT hcc.building, hcc.room_number, hcc.capacity, d.dept_name \nFROM HighCapacityClassroom hcc\nLEFT JOIN department d ON hcc.building = d.building\nORDER BY hcc.capacity DESC;',
        mockResult: [
          { building: 'Packard', room_number: '101', capacity: 100, dept_name: 'Music' },
          { building: 'Packard', room_number: '102', capacity: 80, dept_name: 'Music' },
          { building: 'Gates', room_number: '301', capacity: 60, dept_name: 'Finance' },
          { building: 'Gates', room_number: '302', capacity: 55, dept_name: 'Finance' }
        ]
      },
      {
        id: 'cte-2',
        title: 'Recursive CTE: Course Prerequisite Tree',
        explanation: 'Demonstrates a T-SQL recursive CTE that maps out the hierarchy tree of prerequisites for course BIO-101.',
        sql: ';WITH CoursePrereqs (course_id, prereq_id, level) AS (\n    SELECT course_id, prereq_id, 1 AS level\n    FROM prereq\n    WHERE course_id = \'BIO-101\'\n\n    UNION ALL\n\n    SELECT p.course_id, p.prereq_id, cp.level + 1 \n    FROM prereq p\n    JOIN CoursePrereqs cp ON p.course_id = cp.prereq_id\n)\nSELECT c.course_id, c.title AS course_title, cp.prereq_id, pc.title AS prereq_title, cp.level\nFROM CoursePrereqs cp\nJOIN course c ON cp.course_id = c.course_id\nJOIN course pc ON cp.prereq_id = pc.course_id \nORDER BY cp.level, cp.prereq_id;',
        mockResult: [
          { course_id: 'BIO-101', course_title: 'Intro. to Bio', prereq_id: 'MAT-101', prereq_title: 'Calculus I', level: 1 }
        ]
      },
      {
        id: 'view-1',
        title: 'Select View: CourseDetails',
        explanation: 'Queries the `CourseDetails` view, which filters courses with credits >= 2 and joins their department budgets.',
        sql: "SELECT course_id, title, dept_name, credits, dept_budget\nFROM CourseDetails\nWHERE credits >= 3;",
        mockResult: [
          { course_id: 'CS-101', title: 'Intro. to CS', dept_name: 'Comp. Sci.', credits: 4, dept_budget: 100000.00 },
          { course_id: 'CS-190', title: 'Game Design', dept_name: 'Comp. Sci.', credits: 4, dept_budget: 100000.00 },
          { course_id: 'BIO-101', title: 'Intro. to Bio', dept_name: 'Biology', credits: 4, dept_budget: 90000.00 },
          { course_id: 'PHY-101', title: 'Principles of Physics', dept_name: 'Physics', credits: 4, dept_budget: 95000.00 },
          { course_id: 'MUS-101', title: 'Music Theory', dept_name: 'Music', credits: 3, dept_budget: 80000.00 },
          { course_id: 'FIN-201', title: 'Investment Banking', dept_name: 'Finance', credits: 3, dept_budget: 120000.00 },
          { course_id: 'HIS-351', title: 'World History', dept_name: 'History', credits: 3, dept_budget: 75000.00 },
          { course_id: 'MAT-101', title: 'Calculus I', dept_name: 'Math', credits: 4, dept_budget: 85000.00 },
          { course_id: 'EE-181', title: 'Digital Systems', dept_name: 'Elec. Eng.', credits: 3, dept_budget: 110000.00 },
          { course_id: 'ENG-101', title: 'Freshman English', dept_name: 'English', credits: 3, dept_budget: 70000.00 }
        ]
      }
    ]
  }
];
