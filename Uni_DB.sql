---------------------------------------------------------------------------------------------------------
--DDL--
create table classroom(
	building varchar(15) not null,
	room_number varchar(7) not null,
	capacity smallint check (capacity >= 0),
	primary key (building, room_number)
)

create table department(
	dept_name varchar(20) not null,
	building varchar(15),
	budget decimal(12,2) check (budget>0),
	primary key(dept_name)
)

create table course(
	course_id varchar(8) not null,
	title varchar(50) not null,
	dept_name varchar(20),
	credits smallint check(credits>0),
	primary key(course_id),
	foreign key(dept_name) references department(dept_name)
	on delete set null on update cascade
)

create table instructor(
	instructor_id varchar(5) not null,
	name varchar(20) not null,
	dept_name varchar(20),
	salary decimal(8,2) check (salary>3000),
	primary key(instructor_id),
	foreign key(dept_name) references department(dept_name)
	on delete set null on update cascade
)

create table time_slot(
	time_slot_id varchar(4) not null,
	day char(1) check( day in ('M', 'T', 'W', 'R', 'F', 'S', 'U')),
	start_time time not null,
	end_time time not null,
	primary key (time_slot_id),
	check(start_time < end_time),
	unique (day, start_time)
)

create table section(
	course_id varchar(8) not null,
	sec_id varchar(8) not null,
	semester char(6) not null check(semester in ('Fall', 'Winter', 'Spring', 'Summer')),
	year smallint not null check (year > 1800 and year < 2000),
	building varchar(15),
	room_number varchar(7),
	time_slot_id varchar(4),
	primary key(course_id, sec_id, semester, year),
	foreign key(course_id) references course(course_id)
	on delete cascade on update cascade,
	foreign key(building, room_number) references classroom(building, room_number)
	on delete set null,
	foreign key(time_slot_id) references time_slot(time_slot_id)
	on delete set null,
)

create table teaches(
	instructor_id varchar(5) not null,
	course_id varchar(8) not null,
	sec_id varchar(8) not null,
	semester char(6) not null,
	year smallint not null,
	primary key(instructor_id, course_id, sec_id, semester, year),
	foreign key(course_id, sec_id, semester, year) references section(course_id, sec_id, semester, year) on delete cascade on update cascade,
	foreign key(instructor_id) references instructor(instructor_id) on delete cascade
)

create table student(
	student_id varchar(5) not null,
	name varchar(20) not null,
	dept_name varchar(20),
	tot_cred smallint default 0 check(tot_cred > 0),
	primary key(student_id),
	foreign key(dept_name) references department(dept_name) on delete set null on update cascade
)

create table takes(
	student_id varchar(5) not null,
	course_id varchar(8) not null,
	sec_id varchar(8) not null,
	semester char(6) not null,
	year smallint not null,
	grade varchar(2) check(grade in('A+','A','B+','B','C+','C','D+','D','F',null))
	primary key(student_id, sec_id, semester, year),
	foreign key(course_id, sec_id, semester, year) references section(course_id, sec_id, semester, year) on delete cascade on update cascade,
	foreign key(student_id) references student(student_id) on delete cascade
)

create table advisor(
	student_id varchar(5) not null,
	instructor_id varchar(5),
	primary key (student_id),
	foreign key (instructor_id) references instructor(instructor_id) on delete set null,
	foreign key (student_id) references student(student_id) on delete cascade,
)

create table prereq(
	course_id varchar(8) not null,
	prereq_id varchar(8) not null,
	primary key(course_id, prereq_id),
	foreign key(course_id) references course(course_id) on delete cascade on update cascade,
	foreign key(prereq_id) references course(course_id)
)

create table student1(
	ID int not null identity(1,1) primary key,
	CS_ID as 'CS' + RIGHT('0000' + convert(varchar(5), ID), 6) persisted,
	name varchar(50),
	dept_name varchar(20),
	tot_cred int
)

---------------------------------------------------------------------------------------------------------

select * from student1

insert into student1(name, dept_name, tot_cred)
values('John', 'CSE', 65)

insert into student1(name, dept_name, tot_cred)
values('Lee', 'CSE', 15)

---------------------------------------------------------------------------------------------------------
select * from classroom

-- insert single row
insert into classroom(building, room_number, capacity)
values ('Watson', 'B102', 50)

-- insert without column name
insert into classroom
values ('Watson', 'B103', 40)

-- insert multiple rows
insert into classroom
values 
('Watson', 'B104', 40),
('Watson', 'B105', 20),
('Watson', 'B106', 10),
('Watson', 'B107', 70)

-- insert from another table
create table classroom2(
	building varchar(15) not null,
	room_number varchar(7) not null,
	capacity smallint check(capacity>=0),
	primary key (building, room_number)
)

insert into classroom2(building, room_number, capacity)
select *
from classroom

select * from classroom2

-- insert with csv
delete from classroom

bulk insert classroom
from 'C:\Users\U S E R\Desktop\ASSIGNMENT\Database\classroom_data.csv'
with(
	fieldTerminator = ',',
	rowterminator = '\n',
	firstrow = 2
)

select * from classroom

---------------------------------------------------------------------------------------------------------
--DML--
-- 1. CLASSROOM
INSERT INTO classroom (building, room_number, capacity) VALUES 
('Taylor', '3128', 50), 
('Taylor', '112', 30), 
('Watson', '101', 45),
('Watson', '120', 25), 
('Painter', '514', 15), 
('Painter', '202', 40),
('Packard', '101', 100), 
('Packard', '102', 80), 
('Gates', '301', 60),
('Gates', '302', 55);

-- 2. DEPARTMENT
INSERT INTO department (dept_name, building, budget) VALUES 
('Comp. Sci.', 'Taylor', 100000.00), 
('Biology', 'Watson', 90000.00),
('Physics', 'Painter', 95000.00), 
('Music', 'Packard', 80000.00),
('Finance', 'Gates', 120000.00), 
('History', 'Painter', 75000.00),
('Math', 'Taylor', 85000.00), 
('Elec. Eng.', 'Taylor', 110000.00),
('English', 'Watson', 70000.00), 
('Psychology', 'Gates', 88000.00);

-- 3. COURSE
INSERT INTO course (course_id, title, dept_name, credits) VALUES 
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

-- 4. INSTRUCTOR
INSERT INTO instructor (instructor_id, name, dept_name, salary) VALUES 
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

-- 5. TIME_SLOT
INSERT INTO time_slot (time_slot_id, day, start_time, end_time) VALUES 
('A1', 'M', '08:00:00', '09:00:00'), 
('A2', 'T', '08:00:00', '09:00:00'),
('B1', 'M', '09:00:00', '10:00:00'), 
('C1', 'W', '10:00:00', '11:00:00'),
('D1', 'R', '11:00:00', '12:00:00'), 
('E1', 'F', '13:00:00', '14:00:00'),
('F1', 'S', '09:00:00', '10:00:00'), 
('G1', 'U', '10:00:00', '11:00:00'),
('H1', 'W', '14:00:00', '15:00:00'), 
('I1', 'M', '16:00:00', '17:00:00');

-- 6. SECTION (Years limited to 1801-1999)
INSERT INTO section (course_id, sec_id, semester, year, building, room_number, time_slot_id) VALUES 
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

-- 7. TEACHES
INSERT INTO teaches (instructor_id, course_id, sec_id, semester, year) VALUES 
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

-- 8. STUDENT (tot_cred must be > 0)
INSERT INTO student (student_id, name, dept_name, tot_cred) VALUES 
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

-- 9. TAKES
INSERT INTO takes (student_id, course_id, sec_id, semester, year, grade) VALUES 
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

-- 10. ADVISOR
INSERT INTO advisor (student_id, instructor_id) VALUES 
('00128', '10101'), 
('12345', '45565'), 
('19991', '32343'), 
('23121', '12121'),
('44553', '22222'), 
('45678', '33456'), 
('54321', '76766'), 
('55739', '15151'),
('70557', '33456'), 
('98765', '10101');

-- 11. PREREQ
INSERT INTO prereq (course_id, prereq_id) VALUES 
('CS-190', 'CS-101'), 
('CS-101', 'MAT-101'), 
('EE-181', 'PHY-101'),
('FIN-201', 'MAT-101'), 
('BIO-101', 'MAT-101'), 
('PHY-101', 'MAT-101'),
('CS-190', 'MAT-101'), 
('EE-181', 'CS-101'), 
('HIS-351', 'ENG-101'),
('ENG-101', 'HIS-351');

---------------------------------------------------------------------------------------------------------
-- Select --
Select distinct building
from classroom

Select concat(building, '_','Room', room_number) as classroom_name, capacity
from classroom

Select building, room_number, capacity
from classroom
where capacity > 30;

Select dept_name, budget
from department
where budget between 70000 and 80000;

Select course_id, title 
from course
where dept_name = 'Comp. Sci.';

Select building, room_number, capacity
from classroom
where (building = 'Taylor' and capacity >= 30) or building = 'Watson';

Select course_id, title
from course
where title LIKE '%Intro%';

Select building, room_number, capacity
from classroom
ORDER BY capacity Desc;

Select building, room_number, capacity
from classroom
ORDER BY building asc, capacity desc,
	case when capacity is null then 1 else 0 end

Select course_id, title, credits
from course
ORDER BY credits DESC, title ASC;

Select top 2 building, room_number, capacity
from classroom
ORDER BY capacity DESC;

Select top 2 course_id, title, credits
from course
where dept_name = 'Comp. Sci.' and credits >=3
order by title asc

Select building, room_number, capacity
from classroom
ORDER BY capacity asc
offset 2 rows fetch next 2 rows only

Select building, room_number, capacity
from classroom
ORDER BY capacity asc;

---------------------------------------------------------------------------------------------------------
-- Operators -- 

Select course_id, credits, credits + 1 AS increased_credits
from course

Select dept_name, budget, budget - 5000 AS reduced_budget
from department

Select instructor_id, name, salary, salary*1.05 as new_salary
from instructor

Select dept_name, budget, budget/12 AS monthly_budget
from department

select student_id, tot_cred, tot_cred % 10 as credit_reminder
from student

select *
from student
where tot_cred <= 30

select * 
from section
where not semester = 'Fall'

select student_id, tot_cred, tot_cred & 1 as is_odd
from student

select student_id, tot_cred, tot_cred ^ 1 as toggle_bit
from student

select *
from instructor
where name like 'S%'

select *
from instructor
where name not like 'S%'

select name
from instructor
where name like '______%'

select name
from instructor
where name like '_a%'

select dept_name
from department
where dept_name like '%\.%' escape '\'

select dept_name
from department
union --all for repititon
	(select dept_name from course)


select dept_name
from department
intersect 
	(select dept_name from student)


select dept_name
from department
except 
	(select dept_name from student)


select *
from instructor i
where exists
	(select *
	from teaches t
	where t.instructor_id = i.instructor_id
	)
---------------------------------------------------------------------------------------------------------
-- UPDATE --

update instructor 
set salary = salary * 1.1
where dept_name = 'physics'

update classroom 
set capacity = 80
where building = 'Taylor' and room_number = 3128

delete from course
where course_id = 'ACC-101'

update instructor
set salary = 50000
where salary is null


update section
set building = 'Taylor', room_number = 3129
where semester = 'spring' and year = 2011 and building='Watson'

---------------------------------------------------------------------------------------------------------
--Join--
-- inner join
select course.course_id, course.title, department.dept_name, department.building
from course 
inner join department on course.dept_name = department.dept_name

select * from course
select * from department

select * from section
select * from classroom

select section.course_id, section.sec_id, section. semester, section.year,
		classroom.building, classroom.room_number, classroom.capacity
from section
inner join classroom on section.building = classroom.building and section.room_number = classroom.room_number

select instructor.instructor_id, instructor.name, department.dept_name
from instructor
inner join department on instructor.dept_name = department.dept_name
where department.dept_name = 'Comp. Sci.'

-- left join
select course.course_id, course.title, department.dept_name, department.budget 
from course
left join department on course.dept_name = department.dept_name

select section.course_id, section.sec_id, section. semester, section.year,
		classroom.building, classroom.room_number, classroom.capacity
from section
left join classroom on section.building = classroom.building and section.room_number = classroom.room_number

insert into instructor (instructor_id, name, dept_name, salary) 
values('11003', 'Brown', Null, 70000)

select instructor.instructor_id, instructor.name, department.dept_name
from instructor
left join department on instructor.dept_name = department.dept_name
where department.dept_name = 'Comp. Sci.'

select instructor.instructor_id, instructor.name, department.dept_name
from instructor
left join department on instructor.dept_name = department.dept_name

-- right join
select department.dept_name, department.building, course.course_id, course.title
from course
right join department on course.dept_name = department.dept_name

select department.dept_name, department.budget, instructor. instructor_id, instructor.name 
from instructor
right join department on instructor.dept_name = department.dept_name

-- full join
select course.course_id, course.title, department.dept_name, department.building 
from course
full join department on course.dept_name = department.dept_name

select instructor.instructor_id, instructor.name, department.dept_name 
from instructor
full join department on instructor.dept_name = department.dept_name

-- self join
select c1.title as course,
		c2.title as prerequisite
from course as c1
left join prereq on c1.course_id = prereq.course_id 
left join course as c2 on prereq.prereq_id = c2.course_id


select a1. student_id as student1, s1.name as name1, 
		a2.student_id as student2, s2.name as name2,
		a1.instructor_id
from advisor as a1
join advisor as a2 on a1.instructor_id = a2.instructor_id and a1.student_id < a2. student_id 
join student as s1 on a1.student_id = s1.student_id 
join student as s2 on a2. student_id = s2.student_id


-- joining multiple tables
select instructor.name, course.title
from instructor
join teaches on instructor.instructor_id = teaches.instructor_id
join course on teaches.instructor_id = course.course_id

select student.student_id, student.name, course.title
from student
join takes on student.student_id = takes.student_id
join course on takes.course_id = course.course_id

select student.student_id, student.name, course.course_id, course.title, instructor.name as instructor_name 
from student
join takes on student.student_id = takes.student_id
join section on takes.course_id = section.course_id 
	and takes.sec_id = section.sec_id
	and takes.semester = section.semester
	and takes.year = section.year
join course on section.course_id = course.course_id
join teaches on section.course_id = teaches.course_id
	and section.sec_id = teaches.sec_id
	and section.semester =  teaches.semester
	and section.year = teaches. year
join instructor on teaches. instructor_id = instructor.instructor_id


select course.course_id, course.title, section. semester, section.year, classroom.building, classroom.room_number, 
	time_slot.day, time_slot.start_time, time_slot.end_time 
from course
join section on course.course_id = section.course_id
left join classroom on section.building = classroom.building
	and section.room_number= classroom.room_number
left join time_slot on section.time_slot_id = time_slot.time_slot_id

---------------------------------------------------------------------------------------------------------
-- Subqueries --
-- single row subquery select title,
select title,
	(
	select max(salary) from instructor 
	)as max_university_salary
from course

select dept_name,
	(
	select count(*) from course 
	)as total_courses
from department

select dept_name, budget
from department
where budget >(
	select avg(budget) from department 
)

select name, salary
from instructor
where salary >
	(
	select min(salary)
	from instructor
	where dept_name = 'Physics'
	)


--multi-row subqueries select name
select name
from instructor
where instructor_id in (
	select instructor_id 
	from teaches
	where course_id in (
		select course_id
		from course
		where dept_name = 'Comp. Sci.'
	)
)

select name 
from student
where student_id in ( 
	select student_id 
	from takes
	where course_id in (
		select course_id
		from course
		where credits > 3
	)
)


select name, salary from instructor
where salary > all(
	select salary
	from instructor
	where dept_name = 'history')

select avg(capacity) as avg_classroom_capacity
from (
	select distinct classroom.capacity
	from section
	join classroom on section.building = classroom.building and section.room_number = classroom.room_number 
	where section.course_id in(
		select course_id
		from course
		where dept_name = 'AI Studies'
	)
		and section.semester = 'Fall'
		and section.year = 2023
) as physics_classroom

select * from classroom
select * from section

select instructor_id, sum(credits) as total_credits 
from
	(select distinct t.instructor_id, c.credits 
	from teaches t
	join course c on t.course_id = c.course_id 
	where t.semester = 'Spring'
	and t.year = 2024
) as instrctor_courses
group by instructor_id

select * from teaches
select * from course

-- correlated subqueries 
select student_id, name 
from student s 
where exists 
	(select 1
	from takes t
	join course c on t.course_id = c.course_id 
	where t.student_id = s.student_id
	and c.dept_name = s.dept_name
	)


select name
from instructor i 
where exists(
	select 1
	from teaches t
	join section s on t.course_id = s.course_id and t.sec_id=s.sec_id and t.semester = s. semester and s. year=t. year 
	join classroom c on s.building = c.building and s.room_number = c.room_number
	where t.instructor_id = i.instructor_id and capacity > 50
)


select course_id, title,
(
	select count(*)
	from takes t
	where t.course_id = c.course_id
	and t.semester = 'Fall'
	and t.year = 2023
	)as enrollment_count
from course c

select course_id, title,
(
	select count(*)
	from takes t
	where t.course_id = c.course_id
	)as num_students
from course c


select dept_name,
	(
	select count(*)
	from instructor i
	where i.dept_name = d.dept_name 
	and i.salary> (
		select avg(salary)
		from instructor
	)
	) as high_salary_instructor
from department d

---------------------------------------------------------------------------------------------------------
-- Conditional Logic --
select course_id, title, credits,
	case credits
		when 1 then 'low'
		when 2 then 'low' when 3 then 'standard'
		when 4 then 'high'
		else 'special'
	end as credit_catagory
from course
where dept_name = 'Comp. Sci.'


select *
from takes
where semester = 'Fall' and year = 1999


select top 5
	student_id, course_id, grade,
	case
		when grade = 'A' or grade  = 'A-' then 'Excellent' 
		when grade in ('B+', 'B', 'B-') then 'Good'
		when grade in ('C+', 'C', 'C-') then 'Satisfactory'
		when grade in ('D+', 'D') then 'needs imporvement' 
		when grade =  'F' then 'Fail'
		else 'Not Graded'
	end as grade_description
from takes
where semester = 'Fall' and year = 1999

select name, salary,
	case
		when salary > 100000 then 1
		when salary between 70000 and 100000 then 2
		else 3
	end as salary_rank
from instructor
order by salary_rank, salary desc


select instructor_id, name,
	coalesce (dept_name, 'No Department') as department 
from instructor


select course_id, title,
	nullif (credits, 1) as adjusted_credits
from course
where dept_name = 'AI studies'

select * from course
where dept_name = 'AI studies'


select dept_name, budget,
	case
		when budget > 70000 then 'high'
		when budget between 50000 and 70000 then 'medium'
		when budget < 50000 then 'low'
		else 'unknown'
	end as budget_catagory
from department


select student_id, name, tot_cred,
	case
		when tot_cred >= 90 then 'senior' 
		when tot_cred >= 60 then 'junior' 
		when tot_cred >= 30 then 'sophomore' 
		when tot_cred > 0 then 'freshman' 
		else 'no credits'
	end as academic_level
from student
order by tot_cred desc


select c.building, c.room_number, c.capacity, 
	coalesce(
		case
			when count(s.course_id) >  0 then 'in use'
			when nullif(c.capacity, 0) is null then 'unavailable' 
			else 'Available'
		end,
		'no data'
	)as usage_status
from classroom c
left join section s on c.building = s.building and c.room_number = s.room_number and s.semester = 'Fall' and s. year=1999 
group by c.building, c.room_number, c.capacity

---------------------------------------------------------------------------------------------------------
--DATE: YYYY-MM-DD 2025-05-10 
--TIME HH:MM:SS: TTT 14:30:00:123 
---DATETIME: 2025-05-10 14:30:00:123
-- DATETIME2: 2025-05-10 14:30:00:1234567 
--SMALLDATETIME: 2025-05-10 14:30:00 
--DATETIMEOFFSET: 2025-05-10 14:30:00 +05:30

select getdate() as current_datetime, sysdatetime() as current_datetime2

select CURRENT_TIMESTAMP as [current_timestamp]

select dateadd(day, 7, '2025-05-10') as one_week_later

select dateadd(month, -2, '2025-05-10') as two_month_earlier


select datediff(year, '2023-01-15', '2025-05-10') as years_diff

select	datepart (year, '2025-05-10 14:30:00') as year,
		datepart (month, '2025-05-10 14:30:00') as month, 
		datepart (day, '2025-05-10 14:30:00') as day;

select year ('2025-05-10') as year, month('2025-05-10') as month, day('2025-05-10') as day

select format (cast ('2025-05-10 14:30:00' as datetime), 'MMMM dd, yyyy hh:mm tt') as formated_date

select EOMONTH('2025-05-10') as last_day_of_month
	
select DATEFROMPARTS (2025, 5, 10) as constructed_date

select datename (month, '2025-05-10') as month_name, 
	datename (weekday, '2025-05-10') as weekday_name


create table employee( 
	id int primary key, name varchar(50), 
	hire_date date, 
	last_login datetime2
)

insert into employee (id, name, hire_date, last_login) 
values
(1, 'Heion', '2023-01-15', '2025-05-10 08:45:00'),
(2, 'Jack', '2024-06-20', '2025-05-10 18:15:00'), 
(3, 'Hamed', '2022-03-10', '2025-05-10 12:45:00')


select name, hire_date
from employee
where hire_date between '2023-01-01' and '2024-12-31'

select name, datediff(year, hire_date, '2025-05-10') as years_employed 
from employee

select name, dateadd(month, 6, hire_date) as six_month_later
from employee

select name, format(last_login, 'MMMM dd, yyyy hh:mm tt') as formated_login 
from employee

select name, hire_date
from employee
where month(hire_date) = 3
---------------------------------------------------------------------------------------------------------
--Index--
create table student2(
	student_id varchar(10) primary key,
	name varchar(50),
	dept_name varchar(50),
	tot_cred int
)


begin transaction; 
begin try
	with Numbers as (
		select top 50000 ROW_NUMBER() over (order by (select null)) as n 
		from sys.objects a
		cross join sys.objects b
		cross join sys.objects c
	)
	insert into student2 (student_id, name, dept_name, tot_cred) 
	select
		'S' + right('eeeee' + cast(n as varchar(5)), 6), 
		'Student '+cast (n as varchar(10)),
		case
			when n%10 = 0 then 'Computer Science 1'
			when n%10 = 1 then 'Biology'
			when n%10 = 2 then 'Electrical Engineering'
			when n%10 = 3 then 'Mechanical Engineering'
			when n%10 = 4 then 'Physics'
			when n%10 = 5 then 'Chemistry'
			when n%10 = 6 then 'Mathematics'
			when n%10 = 7 then 'History'
			when n%10 = 8 then 'Econmis'
			else 'English'
		end,
			(n%121) + 30
from Numbers

	commit transaction;
	print 'succesffully inserted 50,000 records into studenti table' 
end try

begin catch
	rollback transaction
	print 'error inserting record'+Error_Message();
end catch
Go

select count(*) from student2

declare @StartTime Datetime, @Endtime datetime, @duration int

print 'Running Query without index...'
set @StartTime = GETDATE()


select *
from student2
where dept_name = 'Physics'

set @Endtime = GETDATE()
set @duration = DATEDIFF(millisecond, @starttime, @endtime)
print 'Query without index completed in ' + cast(@duration as varchar(10)) + 'ms'
go


dbcc freeproccache;
dbcc dropcleanbuffers
go

create index ix_student_dept_name1 on student2 (dept_name)
declare @starttime datetime, @endtime datetime, @duration int; 
print 'running with index...'
set @starttime = getdate()

select *
from student2
where dept_name = 'Physics'

set @Endtime = GETDATE()
set @duration = DATEDIFF(millisecond, @starttime, @endtime)
print 'Query index completed in ' + cast(@duration as varchar(10)) + 'ms'
go

if exists (select name from sys.indexes where name = 'idx_course_dept_name' and object_id=object_id('course')) 
	drop index idx_course_dept_name on course;
create index idx_course_dept_name on course (dept_name)

select * 
from course 
where dept_name = 'Comp. Sci.'

if exists (select name from sys.indexes where name = 'idx_department_name' and object_id=object_id('course')) 
	drop index idx_department_name on course;
create index idx_department_name on course (dept_name)

if exists (select name from sys.indexes where name = 'idx_department_name' and object_id=object_id('department')) 
	drop index idx_department_name on department;
create index idx_department_name on department (dept_name)

if exists (select name from sys.indexes where name = 'idx_section_course_semester' and object_id=object_id('section')) 
	drop index idx_section_course_semester on section;
create index idx_section_course_semester on section (course_id, semester)

select * 
from section
where course_id = 'CS-101' and semester = 'Fall'

drop index idx_section_course_semester on section;

---------------------------------------------------------------------------------------------------------
--Views-

create view CourseDetails
as
select
	c.course_id, c.title,
	c.dept_name,
	c. credits 
from course c
where c.credits >= 2

select *
from CourseDetails
where dept_name = 'Comp. Sci.'


create view InstructorAssignments
as
select
	i.instructor_id,
	i.name as instructor_name,
	i.dept_name,
	t.course_id,
	t.sec_id,
	t.semester,
	t.year
from instructor i
join teaches t on i.instructor_id = t.instructor_id
join section s on t.course_id = s.course_id and t.sec_id = s.sec_id and t.semester = s.semester and t.year = s. year


select * from instructor
select * from teaches
select * from section

select instructor_name, course_id, semester, year
from InstructorAssignments
where dept_name = 'Biology'


alter view CourseDetails
as
select
	c.course_id, c.title, c.dept_name, c.credits, d.budget as dept_budget 
from course c
join department d on c.dept_name = d.dept_name
where c.credits >= 2

select * from course
select * from department


select course_id, title, dept_budget 
from CourseDetails
where credits >= 3

drop view if exists CourseDetails


drop view DepartmentCourseCount 
create view DepartmentCourseCount 
with schemabinding
as
select
	d.dept_name,
	COUNT_BIG(*) as course_count
from dbo.department d
join dbo.course c on d.dept_name = c.dept_name 
group by d.dept_name

create unique clustered index idx_DeptCourseCount 
on DepartmentCourseCount (dept_name)

select dept_name, course_count
from DepartmentCourseCount


create view HighCreditCourse
as
select
	course_id, title, dept_name, credits
from course
where credits >= 3
with check option

insert into HighCreditCourse (course_id, title, dept_name, credits) 
values ('CS9999', 'Test Course', 'Comp. Sci.', 2)

update HighCreditCourse
set credits = 4
where course_id = 'CS101'

create view StudentGrade
as
select
	s.student_id, s.name, t.course_id, t.grade 
from student s
join takes t on s.student_id = t.student_id where t.semester = 'Fall' and t.year = 2024

select * from student 
select * from takes

grant select on StudentGrade to public

create view classroomuse
as
select s.building, s.room_number, s.time_slot_id, c.capacity
from section s
join classroom c on s.building = c.building and s.room_number=c.room_number where s.semester='Fall' and s. year = 2009

select * from section

select building, room_number, time_slot_id from classroomuse
where capacity > 30
---------------------------------------------------------------------------------------------------------
--Window Functions--

select i.name, i.dept_name, i.salary,
	ROW_NUMBER() over (partition by dept_name order by salary desc) as row_num, 
	rank() over (partition by dept_name order by salary desc) as rank,
	dense_rank() over (partition by dept_name order by salary desc) as dense_rank from instructor i
order by dept_name, salary desc

select c.title, c.dept_name, c.credits,
	ROW_NUMBER() over (partition by dept_name order by credits desc) as row_num, 
	rank() over (partition by dept_name order by credits desc) as rank,
	dense_rank() over (partition by dept_name order by credits desc) as dense_rank from course c
where dept_name is not null
order by dept_name, credits desc


select s.name, s.tot_cred,
	ROW_NUMBER() over (order by tot_cred desc) as row_num, 
	rank() over (order by tot_cred desc) as rank,
	DENSE_RANK() over (order by tot_cred desc) as dense_rank from student s
order by tot_cred desc;


select course_id, sec_id, semester, year,
	row_number() over (partition by course_id, semester, year order by sec_id) as section_number 
from section
order by course_id, semester, year, sec_id;


select name, dept_name, salary,
	DENSE_RANK() over (partition by dept_name order by salary desc) as salary_rank
from instructor
where dept_name is not null
order by dept_name, salary desc;


select c.dept_name, c.title, c.credits,
	count(*) over (partition by dept_name) as course_count,
	rank() over (partition by dept_name order by credits desc) as credit_rank
from course c
where dept_name is not null
order by dept_name, credits;

select dept_name, budget,
	sum(budget) over (order by budget desc rows between unbounded preceding and current row) as running_total from department
order by budget desc;


select
	s.name, s.dept_name, s.tot_cred,
	sum(tot_cred) over (partition by dept_name order by tot_cred desc rows between unbounded preceding and current row) as running_sum
from student s
where dept_name is not null
order by dept_name, tot_cred desc;

select c.dept_name, c.title, c.credits,
	sum(c.credits) over (partition by dept_name order by credits desc rows between unbounded preceding and current row) as running_sum
from course c
where dept_name is not null
order by dept_name, credits desc;


select name, dept_name, salary,
	cast(round(avg(cast (salary as decimal(10,2)))
	over( partition by dept_name order by salary desc rows between 1 preceding and 1 following 
	), 2) as decimal (10, 2)) as moving_avg_salary
from instructor
where dept_name is not null
order by dept_name, salary desc;

select name, dept_name, tot_cred,
	avg(tot_cred) over(partition by dept_name order by tot_cred desc 
	rows between 1 preceding and 1 following) as moving_avg_credits
from student
where dept_name is not null
order by dept_name, tot_cred desc;

select title, dept_name, credits,
	avg(credits) over(partition by dept_name order by credits desc 
	rows between 1 preceding and 1 following) as moving_avg_credits
from course
where dept_name is not null
order by dept_name, credits desc;

select name, dept_name, salary,
	lag (salary) over (partition by dept_name order by salary desc) as pre_salary,
	lead (salary) over (partition by dept_name order by salary desc) as next_salary 
from instructor
where dept_name is not null
order by dept_name, salary desc;

---------------------------------------------------------------------------------------------------------
--CTE--

;with HighCapacityClassroom as(
	select building, room_number, capacity from classroom	
	where capacity> 50
)
select hcc.building, hcc.room_number, hcc.capacity, d.dept_name 
from HighCapacityClassroom hcc
left join department d on hcc.building = d.building
order by hcc.capacity desc


;with InstructorCourses as(
	select i.instructor_id, i.name as instructor_name, 
	c.course_id, c.title as course_title,
	c.dept_name,
	t.semester, t.year
	from instructor i
	join teaches t on i.instructor_id = t.instructor_id 
	join course c on t.course_id = c.course_id
)
select * 
from InstructorCourses
where semester = 'Fall' and year = 2023 and dept_name = 'Comp. Sci.' 
order by instructor_name, course_id


;with HighCreditCourses as( 
	select course_id
	from course
	where credits >= 3
),
StudentCourses as (
	select t.student_id, t.course_id
	from takes t
	join HighCreditCourses hcc on t.course_id = hcc.course_id
)
select s.student_id, s.name as student_name, i.name as advisor_name 
from StudentCourses sc
join student s on sc.student_id = s.student_id
left join advisor a on s.student_id = a.student_id
left join instructor i on a.instructor_id = i.instructor_id
order by s.student_id;

;with CoursePrereqs (course_id, prereq_id, level) as(
	select course_id, prereq_id, 1 as level
	from prereq
	where course_id = 'BIO-101'

	union all

	select p.course_id, p.prereq_id, cp.level +1 
	from prereq p
	join CoursePrereqs cp on p.course_id = cp.prereq_id
)
select c.course_id, c.title as course_title, cp.prereq_id, pc.title as prereq_title, cp.level
from CoursePrereqs cp
join course c on cp.course_id = c.course_id
join course pc on cp.prereq_id = pc.course_id 
order by cp.level, cp.prereq_id

select * from prereq

---------------------------------------------------------------------------------------------------------
--Stored Procedures--
create procedure GetClassroomDetails
as
begin
	select building, room_number, capacity 
	from classroom
	order by building, room_number
end

exec GetClassroomDetails

select *
from classroom
order by building, room_number

create procedure CountCoursesDepartment
as
begin
	select dept_name, count(*) as course_count
	from course
	where dept_name is not null
	group by dept_name
	order by dept_name
end

exec CountCoursesDepartment

create procedure GetCoursesDepartment 
	@dept varchar(20)
as
begin
	select course_id, title, credits
	from course
	where dept_name =@dept
	order by course_id
end

exec GetCoursesDepartment @dept ='Comp. Sci.'

create procedure GetInstCountDept 
	@dept varchar(20),
	@inst_count int output
as
begin
	select @inst_count = count(*) 
	from instructor
	where dept_name = @dept
end

declare @count int;
exec GetInstCountDept @dept = 'Comp. Sci.', @inst_count = @count output;

select @count as instructor_count

create procedure AdjustDeptBudget
	@budget_value decimal (12,2) output, 
	@adjucement_percentage decimal(5,2)
as
begin
	set @budget_value = @budget_value *(1+@adjucement_percentage / 100)
end

declare @budget decimal(12, 2) = 10000.00;
exec AdjustDeptBudget @budget_value = @budget output, @adjucement_percentage = 5.00;
select @budget as adjusted_budget

create procedure AddnewInstructor 
	@inst_id varchar(5), 
	@inst_name varchar(20), 
	@dept varchar(20),
	@inst_salary decimal(8,2),
	@error_message nvarchar(100) output
as
begin
	set nocount on;
	set @error_message = '';

	begin try
		insert into instructor (instructor_id, name, dept_name, salary) 
		values(@inst_id, @inst_name, @dept, @inst_salary);
		set @error_message = 'Instructor added successfully.';
	end try
	begin catch
		set @error_message = 'Error: Failed to insert instructor.' + ERROR_MESSAGE();
	end catch
end


declare @error_msg nvarchar(100); 
exec AddnewInstructor
	@inst_id = '88888',
	@inst_name = 'Roy', 
	@dept = 'Comp. Sci.',
	@inst_salary = 50000,
	@error_message = @error_msg output;
select @error_msg as result;

select * from instructor

create procedure UpdateStudentCreds 
	@stud_id varchar(5),
	@additional_credits smallint, 
	@error_message nvarchar(100) output
as
begin
	set nocount on;
	set @error_message= '';

	declare @current_creidts smallint; 
	declare @student_exists int;
	
	begin try
		select @student_exists = count(*) 
		from student
		where student_id = @stud_id

		if @student_exists = 0
		begin
			set @error_message = 'Error: student ID does not exit.';
			return
		end;

		if @additional_credits < 0
		begin
			set @error_message = 'Error: additional credits cannot be negative'
			return
		end;

		select @current_creidts = tot_cred
		from student
		where student_id = @stud_id
			
		update student
		set tot_cred = @current_creidts + @additional_credits
		where student_id = @stud_id
			
		set @error_message = 'Student credits updated successfully';
	end try
	begin catch
		set @error_message = 'Error: failed to update student credits.'+ERROR_MESSAGE();
	end catch
end

declare @error_msg nvarchar(100); 
exec UpdateStudentCreds
	@stud_id='00128',
	@additional_credits= -3,
	@error_message=@error_msg output	
select @error_msg as result

create procedure AssignInst2Section
	@inst_id varchar(5),
	@c_id varchar(8),
	@s_id varchar(8), 
	@sem char(6), 
	@yr smallint,
	@error_message nvarchar(100) output
as
begin
	set nocount on;
	set @error_message ='';

	declare @instructor_exits int; 
	declare @section_exits int;

	begin try
		select @instructor_exits = count(*) 
		from instructor
		where instructor_id = @inst_id
		
		select @section_exits = count(*)
		from section
		where course_id=@c_id and sec_id = @s_id and semester=@sem and year=@yr

		if @instructor_exits = 0
		begin
			set @error_message = 'Error: Instructor ID does not exist'; 
			return
		end

		if @section_exits = 0
		begin
			set @error_message = 'Error: Section does not exist'; 
			return
		end

		if @sem not in ('Fall', 'Winter', 'Spring', 'Summer') 
		begin
			set @error_message = 'Error: Invalid Semster'; 
			return
		end

		if @yr < 1702 or @yr > 2099
		begin
			set @error_message = 'Error: Invalid Year';
			return
		end

		insert into teaches (instructor_id, course_id, sec_id, semester, year) 
		values(@inst_id, @c_id, @s_id,@sem, @yr)
		
		set @error_message='Instructor assiged to section successfully';
	
	end try
	
	begin catch
		set @error_message='Error: Failed to assign instructor to section'+ERROR_MESSAGE(); 
	end catch
end

declare @error_msg nvarchar(100); 
exec AssignInst2Section 
	@inst_id='112345', 
	@c_id='CS101', 
	@s_id = '001',
	@sem = 'Fall', 
	@yr = 2025,
	@error_message = @error_msg output 
select @error_msg as result

drop procedure AssignInst2Section

select * from sys.procedures

CREATE FUNCTION fn_salary (
    @salary DECIMAL(10, 2)
)
RETURNS VARCHAR(20)
AS
BEGIN
    RETURN (
        CASE
            WHEN @salary >= 100000 THEN 'high'
            WHEN @salary >= 50000  THEN 'medium'
            WHEN @salary < 50000   THEN 'low'
        END
    );
END;
GO

create procedure AddNewDepartment
    @dept_name varchar(20),
    @building varchar(15),
    @budget decimal(12,2),
    @error_message nvarchar(100) output
as
begin
    set nocount on;
    set @error_message = '';

    begin try
        if exists (select 1 from department where dept_name = @dept_name)
        begin
            set @error_message = 'Error: Department already exists.';
            return;
        end

        if @budget <= 0
        begin
            set @error_message = 'Error: Budget must be greater than 0.';
            return;
        end

        insert into department (dept_name, building, budget)
        values (@dept_name, @building, @budget);

        set @error_message = 'Department added successfully.';
    end try
    begin catch
        set @error_message = 'Error: Failed to insert department. ' + ERROR_MESSAGE();
    end catch
end


declare @error_msg nvarchar(100);
exec AddNewDepartment
    @dept_name = 'Chemistry',
    @building  = 'Watson',
    @budget    = 75000.00,
    @error_message = @error_msg output;
select @error_msg as result;

select * from department

create procedure GetInstructorsByDepartment
    @dept varchar(20),
    @error_message nvarchar(100) output
as
begin
    set nocount on;
    set @error_message = '';

    begin try
        if not exists (select 1 from department where dept_name = @dept)
        begin
            set @error_message = 'Error: Department does not exist.';
            return;
        end

        if not exists (select 1 from instructor where dept_name = @dept)
        begin
            set @error_message = 'Error: No instructors found in this department.';
            return;
        end

        select instructor_id, name, dept_name, salary
        from instructor
        where dept_name = @dept
        order by name;

        set @error_message = 'Instructors retrieved successfully.';
    end try
    begin catch
        set @error_message = 'Error: Failed to retrieve instructors. ' + ERROR_MESSAGE();
    end catch
end

declare @error_msg nvarchar(100);
exec GetInstructorsByDepartment
    @dept = 'Comp. Sci.',
    @error_message = @error_msg output;
select @error_msg as result;

--Increase Salary--
create procedure IncreaseSalary
    @inst_id varchar(5),
    @increase_amount decimal(8,2),
    @error_message nvarchar(100) output
as
begin
    set nocount on;
    set @error_message = '';

    begin try
        if not exists (select 1 from instructor where instructor_id = @inst_id)
        begin
            set @error_message = 'Error: Instructor does not exist.';
            return;
        end

        if @increase_amount <= 0
        begin
            set @error_message = 'Error: Increase amount must be greater than 0.';
            return;
        end

        declare @current_salary decimal(8,2);
        select @current_salary = salary from instructor where instructor_id = @inst_id;

        if (@current_salary + @increase_amount) <= 3000
        begin
            set @error_message = 'Error: New salary must be greater than 3000.';
            return;
        end

        update instructor
        set salary = salary + @increase_amount
        where instructor_id = @inst_id;

        set @error_message = 'Salary updated successfully. Previous: '
            + cast(@current_salary as varchar(20))
            + ' -> New: '
            + cast((@current_salary + @increase_amount) as varchar(20));
    end try
    begin catch
        set @error_message = 'Error: Failed to update salary. ' + ERROR_MESSAGE();
    end catch
end

declare @error_msg nvarchar(100);
exec IncreaseSalary
    @inst_id = '10101',
    @increase_amount = 5000.00,
    @error_message = @error_msg output;
select @error_msg as result;

select * from instructor

--Student with Advisor--
create procedure GetStudentAdvisors
as
begin
    set nocount on;

    select 
        s.student_id,
        s.name              as student_name,
        s.dept_name         as student_department,
        i.instructor_id     as advisor_id,
        i.name              as advisor_name
    from student s
    left join advisor a     on s.student_id     = a.student_id
    left join instructor i  on a.instructor_id  = i.instructor_id
    order by s.name;
end

exec GetStudentAdvisors;

-- Count of student from each course --
create procedure GetStudentCountPerCourse
as
begin
    set nocount on;

    select
        c.course_id,
        c.title as course_title,
        c.dept_name,
        count(t.student_id) as student_count
    from course c
    left join section s on c.course_id  = s.course_id
    left join takes t on s.course_id  = t.course_id and s.sec_id = t.sec_id and s.semester = t.semester and s.year = t.year
    group by c.course_id, c.title, c.dept_name
    order by student_count desc;
end

exec GetStudentCountPerCourse;

---------------------------------------------------------------------------------------------------------
--Triggers--

alter table student
add
	DoB date null,
	age smallint null

create trigger trg_update_age
on student
after insert, update
as
begin
	set nocount on;
	update s
	set age = datediff(year, i.DoB, getdate())
	from student s
	inner join inserted i on s.student_id = i.student_id 
	where i.DOB is not null
end

update student
set DoB = case student_id
	when 1 then '1998-05-15'
	when 2 then '1998-06-12'
	when 3 then '1998-05-15'
	when 4 then '1998-06-12'
	when 5 then '1998-05-15'
	when 6 then '1998-06-12'
	when 7 then '1998-05-15'
	when 8 then '1998-06-12'
	when 9 then '1998-05-15'
	else '1998-06-12'
end
where student_id in(
00128,
12345,
19991,
23121,
44553,
45678,
54321,
55739,
70557,
98765
)

select * from student

drop trigger if exists check_classroom_capacity

create trigger check_classroom_capacity
on classroom
instead of insert
as
begin
	set nocount on;
	if exists (select 1 from inserted where capacity >200) 
	begin
		raiserror('classroom capacity cannot be more than 200', 16, 1)
		rollback transaction;
		return
	end
	insert into classroom(building, room_number, capacity)
	select building, room_number, capacity
	from inserted
	where capacity <= 200
end

insert into classroom values('Watson', '122', '250')

create table department_log(
	log_id int identity (1, 1) primary key, 
	dept_name varchar(20),
	budget decimal(12,2),
	action varchar(10),
	log_time datetime default getdate()
)

create trigger log_dept_insert
on department 
after insert
as
begin
	set nocount on
	insert into department_log(dept_name, budget, action) 
	select dept_name, budget, 'insert'
from inserted
end

insert into department(dept_name, building, budget)
values('New AI1', 'Science Hall', 210000)

select * from department_log

select * from sys.triggers where name = 'log_dept_insert'

select * from department

create trigger log_dept_delete
on department 
after delete
as
begin
	set nocount on
	insert into department_log(dept_name, budget, action) 
	select dept_name, budget, 'delete'
from deleted
end

delete from department
where dept_name = 'New AI1'

insert into instructor (instructor_id, name, dept_name, salary) 
values('18008', 'Jack', 'New AI1', 70000.00)

create trigger salary_nodecrease
on instructor
after update
as
begin
	set nocount on
	if exists(
	select 1
	from inserted i
	inner join deleted d on i.instructor_id= d. instructor_id
	where i.salary < d.salary
	)
	begin
		declare @instructor_id varchar(5);
		select top 1 @instructor_id = i.instructor_id
		from inserted i
		inner join deleted d on i.instructor_id = d.instructor_id
		where i.salary < d.salary;
		raiserror('Salary decrease not allowed for instructors %s', 16, 1, @instructor_id)
		rollback transaction
		return
	end
end

update instructor
set salary=95000.00, name = 'Wu'
where instructor_id='12121'

update instructor
set salary=85000.00, name = 'Wu'
where instructor_id='12121'

select * from instructor