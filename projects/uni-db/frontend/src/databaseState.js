// Seed data extracted from Uni_DB.sql to simulate the database in Demo Mode
export const initialDatabaseState = {
  classroom: [
    { building: 'Taylor', room_number: '3128', capacity: 50 },
    { building: 'Taylor', room_number: '112', capacity: 30 },
    { building: 'Watson', room_number: '101', capacity: 45 },
    { building: 'Watson', room_number: '120', capacity: 25 },
    { building: 'Painter', room_number: '514', capacity: 15 },
    { building: 'Painter', room_number: '202', capacity: 40 },
    { building: 'Packard', room_number: '101', capacity: 100 },
    { building: 'Packard', room_number: '102', capacity: 80 },
    { building: 'Gates', room_number: '301', capacity: 60 },
    { building: 'Gates', room_number: '302', capacity: 55 }
  ],
  department: [
    { dept_name: 'Comp. Sci.', building: 'Taylor', budget: 100000.00 },
    { dept_name: 'Biology', building: 'Watson', budget: 90000.00 },
    { dept_name: 'Physics', building: 'Painter', budget: 95000.00 },
    { dept_name: 'Music', building: 'Packard', budget: 80000.00 },
    { dept_name: 'Finance', building: 'Gates', budget: 120000.00 },
    { dept_name: 'History', building: 'Painter', budget: 75000.00 },
    { dept_name: 'Math', building: 'Taylor', budget: 85000.00 },
    { dept_name: 'Elec. Eng.', building: 'Taylor', budget: 110000.00 },
    { dept_name: 'English', building: 'Watson', budget: 70000.00 },
    { dept_name: 'Psychology', building: 'Gates', budget: 88000.00 }
  ],
  course: [
    { course_id: 'CS-101', title: 'Intro. to CS', dept_name: 'Comp. Sci.', credits: 4 },
    { course_id: 'CS-190', title: 'Game Design', dept_name: 'Comp. Sci.', credits: 4 },
    { course_id: 'BIO-101', title: 'Intro. to Bio', dept_name: 'Biology', credits: 4 },
    { course_id: 'PHY-101', title: 'Principles of Physics', dept_name: 'Physics', credits: 4 },
    { course_id: 'MUS-101', title: 'Music Theory', dept_name: 'Music', credits: 3 },
    { course_id: 'FIN-201', title: 'Investment Banking', dept_name: 'Finance', credits: 3 },
    { course_id: 'HIS-351', title: 'World History', dept_name: 'History', credits: 3 },
    { course_id: 'MAT-101', title: 'Calculus I', dept_name: 'Math', credits: 4 },
    { course_id: 'EE-181', title: 'Digital Systems', dept_name: 'Elec. Eng.', credits: 3 },
    { course_id: 'ENG-101', title: 'Freshman English', dept_name: 'English', credits: 3 }
  ],
  instructor: [
    { instructor_id: '10101', name: 'Srinivasan', dept_name: 'Comp. Sci.', salary: 65000.00 },
    { instructor_id: '12121', name: 'Wu', dept_name: 'Finance', salary: 90000.00 },
    { instructor_id: '15151', name: 'Mozart', dept_name: 'Music', salary: 40000.00 },
    { instructor_id: '22222', name: 'Einstein', dept_name: 'Physics', salary: 95000.00 },
    { instructor_id: '32343', name: 'El Said', dept_name: 'History', salary: 60000.00 },
    { instructor_id: '33456', name: 'Gold', dept_name: 'Physics', salary: 87000.00 },
    { instructor_id: '45565', name: 'Katz', dept_name: 'Comp. Sci.', salary: 75000.00 },
    { instructor_id: '58583', name: 'Califieri', dept_name: 'History', salary: 62000.00 },
    { instructor_id: '76543', name: 'Singh', dept_name: 'Finance', salary: 80000.00 },
    { instructor_id: '76766', name: 'Crick', dept_name: 'Biology', salary: 72000.00 }
  ],
  time_slot: [
    { time_slot_id: 'A1', day: 'M', start_time: '08:00:00', end_time: '09:00:00' },
    { time_slot_id: 'A2', day: 'T', start_time: '08:00:00', end_time: '09:00:00' },
    { time_slot_id: 'B1', day: 'M', start_time: '09:00:00', end_time: '10:00:00' },
    { time_slot_id: 'C1', day: 'W', start_time: '10:00:00', end_time: '11:00:00' },
    { time_slot_id: 'D1', day: 'R', start_time: '11:00:00', end_time: '12:00:00' },
    { time_slot_id: 'E1', day: 'F', start_time: '13:00:00', end_time: '14:00:00' },
    { time_slot_id: 'F1', day: 'S', start_time: '09:00:00', end_time: '10:00:00' },
    { time_slot_id: 'G1', day: 'U', start_time: '10:00:00', end_time: '11:00:00' },
    { time_slot_id: 'H1', day: 'W', start_time: '14:00:00', end_time: '15:00:00' },
    { time_slot_id: 'I1', day: 'M', start_time: '16:00:00', end_time: '17:00:00' }
  ],
  section: [
    { course_id: 'CS-101', sec_id: '1', semester: 'Fall', year: 1999, building: 'Taylor', room_number: '3128', time_slot_id: 'A1' },
    { course_id: 'CS-190', sec_id: '1', semester: 'Spring', year: 1999, building: 'Taylor', room_number: '3128', time_slot_id: 'B1' },
    { course_id: 'BIO-101', sec_id: '1', semester: 'Summer', year: 1998, building: 'Watson', room_number: '120', time_slot_id: 'C1' },
    { course_id: 'PHY-101', sec_id: '1', semester: 'Fall', year: 1999, building: 'Painter', room_number: '514', time_slot_id: 'D1' },
    { course_id: 'MUS-101', sec_id: '1', semester: 'Spring', year: 1999, building: 'Packard', room_number: '101', time_slot_id: 'E1' },
    { course_id: 'FIN-201', sec_id: '1', semester: 'Fall', year: 1999, building: 'Gates', room_number: '301', time_slot_id: 'A1' },
    { course_id: 'HIS-351', sec_id: '1', semester: 'Spring', year: 1999, building: 'Painter', room_number: '202', time_slot_id: 'B1' },
    { course_id: 'MAT-101', sec_id: '1', semester: 'Fall', year: 1999, building: 'Taylor', room_number: '112', time_slot_id: 'C1' },
    { course_id: 'EE-181', sec_id: '1', semester: 'Spring', year: 1998, building: 'Taylor', room_number: '3128', time_slot_id: 'D1' },
    { course_id: 'ENG-101', sec_id: '1', semester: 'Fall', year: 1999, building: 'Watson', room_number: '101', time_slot_id: 'E1' }
  ],
  teaches: [
    { instructor_id: '10101', course_id: 'CS-101', sec_id: '1', semester: 'Fall', year: 1999 },
    { instructor_id: '10101', course_id: 'CS-190', sec_id: '1', semester: 'Spring', year: 1999 },
    { instructor_id: '76766', course_id: 'BIO-101', sec_id: '1', semester: 'Summer', year: 1998 },
    { instructor_id: '22222', course_id: 'PHY-101', sec_id: '1', semester: 'Fall', year: 1999 },
    { instructor_id: '15151', course_id: 'MUS-101', sec_id: '1', semester: 'Spring', year: 1999 },
    { instructor_id: '12121', course_id: 'FIN-201', sec_id: '1', semester: 'Fall', year: 1999 },
    { instructor_id: '32343', course_id: 'HIS-351', sec_id: '1', semester: 'Spring', year: 1999 },
    { instructor_id: '45565', course_id: 'CS-101', sec_id: '1', semester: 'Fall', year: 1999 },
    { instructor_id: '76543', course_id: 'FIN-201', sec_id: '1', semester: 'Fall', year: 1999 },
    { instructor_id: '33456', course_id: 'PHY-101', sec_id: '1', semester: 'Fall', year: 1999 }
  ],
  student: [
    { student_id: '00128', name: 'Zhang', dept_name: 'Comp. Sci.', tot_cred: 102, DoB: '1998-05-15', age: 28 },
    { student_id: '12345', name: 'Shankar', dept_name: 'Comp. Sci.', tot_cred: 32, DoB: '1998-06-12', age: 28 },
    { student_id: '19991', name: 'Brandt', dept_name: 'History', tot_cred: 80, DoB: '1998-05-15', age: 28 },
    { student_id: '23121', name: 'Chavez', dept_name: 'Finance', tot_cred: 110, DoB: '1998-06-12', age: 28 },
    { student_id: '44553', name: 'Peltier', dept_name: 'Physics', tot_cred: 56, DoB: '1998-05-15', age: 28 },
    { student_id: '45678', name: 'Levy', dept_name: 'Physics', tot_cred: 46, DoB: '1998-06-12', age: 28 },
    { student_id: '54321', name: 'Williams', dept_name: 'Biology', tot_cred: 54, DoB: '1998-05-15', age: 28 },
    { student_id: '55739', name: 'Sanchez', dept_name: 'Music', tot_cred: 38, DoB: '1998-06-12', age: 28 },
    { student_id: '70557', name: 'Snow', dept_name: 'Physics', tot_cred: 20, DoB: '1998-05-15', age: 28 },
    { student_id: '98765', name: 'Bourikas', dept_name: 'Elec. Eng.', tot_cred: 98, DoB: '1998-06-12', age: 28 }
  ],
  takes: [
    { student_id: '00128', course_id: 'CS-101', sec_id: '1', semester: 'Fall', year: 1999, grade: 'A' },
    { student_id: '12345', course_id: 'CS-101', sec_id: '1', semester: 'Fall', year: 1999, grade: 'C' },
    { student_id: '19991', course_id: 'HIS-351', sec_id: '1', semester: 'Spring', year: 1999, grade: 'B+' },
    { student_id: '23121', course_id: 'FIN-201', sec_id: '1', semester: 'Fall', year: 1999, grade: 'A' },
    { student_id: '44553', course_id: 'PHY-101', sec_id: '1', semester: 'Fall', year: 1999, grade: 'B' },
    { student_id: '45678', course_id: 'PHY-101', sec_id: '1', semester: 'Fall', year: 1999, grade: 'B+' },
    { student_id: '54321', course_id: 'BIO-101', sec_id: '1', semester: 'Summer', year: 1998, grade: 'A' },
    { student_id: '55739', course_id: 'MUS-101', sec_id: '1', semester: 'Spring', year: 1999, grade: 'A-' },
    { student_id: '70557', course_id: 'PHY-101', sec_id: '1', semester: 'Fall', year: 1999, grade: 'C+' },
    { student_id: '98765', course_id: 'EE-181', sec_id: '1', semester: 'Spring', year: 1998, grade: 'B' }
  ],
  advisor: [
    { student_id: '00128', instructor_id: '10101' },
    { student_id: '12345', instructor_id: '45565' },
    { student_id: '19991', instructor_id: '32343' },
    { student_id: '23121', instructor_id: '12121' },
    { student_id: '44553', instructor_id: '22222' },
    { student_id: '45678', instructor_id: '33456' },
    { student_id: '54321', instructor_id: '76766' },
    { student_id: '55739', instructor_id: '15151' },
    { student_id: '70557', instructor_id: '33456' },
    { student_id: '98765', instructor_id: '10101' }
  ],
  prereq: [
    { course_id: 'CS-190', prereq_id: 'CS-101' },
    { course_id: 'CS-101', prereq_id: 'MAT-101' },
    { course_id: 'EE-181', prereq_id: 'PHY-101' },
    { course_id: 'FIN-201', prereq_id: 'MAT-101' },
    { course_id: 'BIO-101', prereq_id: 'MAT-101' },
    { course_id: 'PHY-101', prereq_id: 'MAT-101' },
    { course_id: 'CS-190', prereq_id: 'MAT-101' },
    { course_id: 'EE-181', prereq_id: 'CS-101' },
    { course_id: 'HIS-351', prereq_id: 'ENG-101' },
    { course_id: 'ENG-101', prereq_id: 'HIS-351' }
  ],
  employee: [
    { id: 1, name: 'Heion', hire_date: '2023-01-15', last_login: '2025-05-10 08:45:00' },
    { id: 2, name: 'Jack', hire_date: '2024-06-20', last_login: '2025-05-10 18:15:00' },
    { id: 3, name: 'Hamed', hire_date: '2022-03-10', last_login: '2025-05-10 12:45:00' }
  ],
  department_log: [
    { log_id: 1, dept_name: 'New AI1', budget: 210000.00, action: 'insert', log_time: '2026-05-20 12:00:00' },
    { log_id: 2, dept_name: 'New AI1', budget: 210000.00, action: 'delete', log_time: '2026-05-20 12:05:00' }
  ]
};

// Simple visual schema metadata showing table descriptions, columns, and relations for UI ER Diagram
export const databaseSchema = [
  {
    name: 'classroom',
    description: 'Classrooms at the university',
    columns: [
      { name: 'building', type: 'varchar(15)', key: 'PK' },
      { name: 'room_number', type: 'varchar(7)', key: 'PK' },
      { name: 'capacity', type: 'smallint', key: '' }
    ],
    relations: []
  },
  {
    name: 'department',
    description: 'University academic departments',
    columns: [
      { name: 'dept_name', type: 'varchar(20)', key: 'PK' },
      { name: 'building', type: 'varchar(15)', key: 'FK -> classroom.building' },
      { name: 'budget', type: 'decimal(12,2)', key: '' }
    ],
    relations: [{ from: 'building', toTable: 'classroom', toColumn: 'building' }]
  },
  {
    name: 'course',
    description: 'Offered courses',
    columns: [
      { name: 'course_id', type: 'varchar(8)', key: 'PK' },
      { name: 'title', type: 'varchar(50)', key: '' },
      { name: 'dept_name', type: 'varchar(20)', key: 'FK -> department.dept_name' },
      { name: 'credits', type: 'smallint', key: '' }
    ],
    relations: [{ from: 'dept_name', toTable: 'department', toColumn: 'dept_name' }]
  },
  {
    name: 'instructor',
    description: 'Faculty instructors',
    columns: [
      { name: 'instructor_id', type: 'varchar(5)', key: 'PK' },
      { name: 'name', type: 'varchar(20)', key: '' },
      { name: 'dept_name', type: 'varchar(20)', key: 'FK -> department.dept_name' },
      { name: 'salary', type: 'decimal(8,2)', key: '' }
    ],
    relations: [{ from: 'dept_name', toTable: 'department', toColumn: 'dept_name' }]
  },
  {
    name: 'time_slot',
    description: 'Class scheduling slots',
    columns: [
      { name: 'time_slot_id', type: 'varchar(4)', key: 'PK' },
      { name: 'day', type: 'char(1)', key: 'PK' },
      { name: 'start_time', type: 'time', key: 'PK' },
      { name: 'end_time', type: 'time', key: '' }
    ],
    relations: []
  },
  {
    name: 'section',
    description: 'Specific course classes taught in a semester/year',
    columns: [
      { name: 'course_id', type: 'varchar(8)', key: 'PK, FK -> course.course_id' },
      { name: 'sec_id', type: 'varchar(8)', key: 'PK' },
      { name: 'semester', type: 'char(6)', key: 'PK' },
      { name: 'year', type: 'smallint', key: 'PK' },
      { name: 'building', type: 'varchar(15)', key: 'FK -> classroom.building' },
      { name: 'room_number', type: 'varchar(7)', key: 'FK -> classroom.room_number' },
      { name: 'time_slot_id', type: 'varchar(4)', key: 'FK -> time_slot.time_slot_id' }
    ],
    relations: [
      { from: 'course_id', toTable: 'course', toColumn: 'course_id' },
      { from: 'building, room_number', toTable: 'classroom', toColumn: 'building, room_number' },
      { from: 'time_slot_id', toTable: 'time_slot', toColumn: 'time_slot_id' }
    ]
  },
  {
    name: 'teaches',
    description: 'Mapping of instructors to course sections',
    columns: [
      { name: 'instructor_id', type: 'varchar(5)', key: 'PK, FK -> instructor.instructor_id' },
      { name: 'course_id', type: 'varchar(8)', key: 'PK, FK -> section.course_id' },
      { name: 'sec_id', type: 'varchar(8)', key: 'PK, FK -> section.sec_id' },
      { name: 'semester', type: 'char(6)', key: 'PK, FK -> section.semester' },
      { name: 'year', type: 'smallint', key: 'PK, FK -> section.year' }
    ],
    relations: [
      { from: 'instructor_id', toTable: 'instructor', toColumn: 'instructor_id' },
      { from: 'course_id, sec_id, semester, year', toTable: 'section', toColumn: 'course_id, sec_id, semester, year' }
    ]
  },
  {
    name: 'student',
    description: 'Registered university students',
    columns: [
      { name: 'student_id', type: 'varchar(5)', key: 'PK' },
      { name: 'name', type: 'varchar(20)', key: '' },
      { name: 'dept_name', type: 'varchar(20)', key: 'FK -> department.dept_name' },
      { name: 'tot_cred', type: 'smallint', key: '' },
      { name: 'DoB', type: 'date', key: '' },
      { name: 'age', type: 'smallint', key: '' }
    ],
    relations: [{ from: 'dept_name', toTable: 'department', toColumn: 'dept_name' }]
  },
  {
    name: 'takes',
    description: 'Mapping of students to sections enrolled, with grades',
    columns: [
      { name: 'student_id', type: 'varchar(5)', key: 'PK, FK -> student.student_id' },
      { name: 'course_id', type: 'varchar(8)', key: 'PK, FK -> section.course_id' },
      { name: 'sec_id', type: 'varchar(8)', key: 'PK, FK -> section.sec_id' },
      { name: 'semester', type: 'char(6)', key: 'PK, FK -> section.semester' },
      { name: 'year', type: 'smallint', key: 'PK, FK -> section.year' },
      { name: 'grade', type: 'varchar(2)', key: '' }
    ],
    relations: [
      { from: 'student_id', toTable: 'student', toColumn: 'student_id' },
      { from: 'course_id, sec_id, semester, year', toTable: 'section', toColumn: 'course_id, sec_id, semester, year' }
    ]
  },
  {
    name: 'advisor',
    description: 'Advisor-advisee associations',
    columns: [
      { name: 'student_id', type: 'varchar(5)', key: 'PK, FK -> student.student_id' },
      { name: 'instructor_id', type: 'varchar(5)', key: 'FK -> instructor.instructor_id' }
    ],
    relations: [
      { from: 'student_id', toTable: 'student', toColumn: 'student_id' },
      { from: 'instructor_id', toTable: 'instructor', toColumn: 'instructor_id' }
    ]
  },
  {
    name: 'prereq',
    description: 'Prerequisites for courses',
    columns: [
      { name: 'course_id', type: 'varchar(8)', key: 'PK, FK -> course.course_id' },
      { name: 'prereq_id', type: 'varchar(8)', key: 'PK, FK -> course.course_id' }
    ],
    relations: [
      { from: 'course_id', toTable: 'course', toColumn: 'course_id' },
      { from: 'prereq_id', toTable: 'course', toColumn: 'course_id' }
    ]
  }
];
