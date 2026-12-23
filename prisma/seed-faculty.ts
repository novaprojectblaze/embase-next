import { seedFacultyForAllCourses } from "../src/lib/course-faculty-seed";

async function main() {
  const list = await seedFacultyForAllCourses();
  console.log(`Seeded ${list.length} faculty accounts across all courses and departments.`);
  console.table(
    list.map((item) => ({
      Dept: item.department,
      Term: item.term,
      Course: `${item.courseCode} - ${item.courseTitle}`,
      Faculty: item.facultyName,
      Email: item.email,
      Password: item.password,
      Phone: item.phone,
      DOB: item.dateOfBirth,
      Address: item.address,
    }))
  );
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });