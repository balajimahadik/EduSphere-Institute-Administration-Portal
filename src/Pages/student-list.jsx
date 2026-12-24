import React, {
  useState,
  useEffect,
  useMemo,
  useRef
} from "react";

import axios from "axios";

const API =
  "https://6aff15ac3a0e70bc8d549231.mockapi.io/api/F1/students";

const courses = [
  "Full Stack Java With Gen AI",
  "Full Stack Python With Gen AI",
  "MERN Stack Developer",
  "Data Analyst"
];

const durations = [
  "1.5 Months Internship",
  "3 Months",
  "6 Months"
];

// Convert DD/MM/YYYY date for sorting
function parseDate(value) {

  if (!value) return 0;

  const parts = String(value).split("/");

  if (parts.length === 3) {

    const [day, month, year] = parts.map(Number);

    return new Date(year, month - 1, day).getTime() || 0;

  }

  return Date.parse(value) || 0;
}

const StudentList = () => {

  const [students, setStudents] = useState([]);
  const [name, setName] = useState("");

  const [selectedCourse, setSelectedCourse] =
    useState(courses[0]);

  const [duration, setDuration] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editId, setEditId] = useState(null);

  // Filter States

  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("");
  const [durationFilter, setDurationFilter] = useState("");
  const [sortBy, setSortBy] = useState("");

  // Pagination States

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const formRef = useRef(null);

  // Fetch Students

  async function getData() {

    try {

      setLoading(true);

      const res = await axios.get(API);

      setStudents(
        Array.isArray(res.data) ? res.data : []
      );

    } catch (error) {

      console.error("Error fetching students:", error);

      alert("Failed to load students");

    } finally {

      setLoading(false);

    }
  }

  useEffect(() => {

    getData();

  }, []);

  // Add Student

  async function addStudent(e) {

    e.preventDefault();

    if (!name.trim() || !duration || saving) return;

    try {

      setSaving(true);

      const res = await axios.post(API, {

        name: name.trim(),
        course: selectedCourse,
        duration,
        date: new Date().toLocaleDateString("en-GB")

      });

      setStudents((prev) => [...prev, res.data]);

      resetForm();

      alert("Student added successfully!");

    } catch (error) {

      console.error("Error adding student:", error);

      alert("Failed to add student");

    } finally {

      setSaving(false);

    }
  }

  // Load Student Data for Editing

  function editStudent(student) {

    setEditId(student.id);
    setName(student.name || "");
    setSelectedCourse(student.course || courses[0]);
    setDuration(student.duration || "");

    formRef.current?.scrollIntoView({

      behavior: "smooth",
      block: "start"

    });

  }

  // Update Student

  async function updateStudent(e) {

    e.preventDefault();

    if (!name.trim() || !duration || saving) return;

    const existingStudent = students.find(
      (student) => String(student.id) === String(editId)
    );

    if (!existingStudent) {

      alert("Student not found");

      return;
    }

    try {

      setSaving(true);

      const res = await axios.put(`${API}/${editId}`, {

        ...existingStudent,
        name: name.trim(),
        course: selectedCourse,
        duration

      });

      setStudents((prev) =>
        prev.map((student) =>
          String(student.id) === String(editId)
            ? res.data
            : student
        )
      );

      resetForm();

      alert("Student updated successfully!");

    } catch (error) {

      console.error("Error updating student:", error);

      alert("Failed to update student");

    } finally {

      setSaving(false);

    }
  }

  // Reset Form

  function resetForm() {

    setName("");
    setSelectedCourse(courses[0]);
    setDuration("");
    setEditId(null);

  }

  // Delete Student

  async function deleteStudent(id) {

    const confirmed = window.confirm(
      "Are you sure you want to delete this student?"
    );

    if (!confirmed || saving) return;

    try {

      setSaving(true);

      await axios.delete(`${API}/${id}`);

      setStudents((prev) =>
        prev.filter(
          (student) => String(student.id) !== String(id)
        )
      );

      if (String(editId) === String(id)) {

        resetForm();

      }

      alert("Student deleted successfully!");

    } catch (error) {

      console.error("Error deleting student:", error);

      alert("Failed to delete student");

    } finally {

      setSaving(false);

    }
  }

  // Dynamic Course Options

  const availableCourses = useMemo(() => {

    return [
      ...new Set([
        ...courses,
        ...students.map((student) => student.course)
          .filter(Boolean)
      ])
    ];

  }, [students]);

  // Dynamic Duration Options

  const availableDurations = useMemo(() => {

    return [
      ...new Set([
        ...durations,
        ...students.map((student) => student.duration)
          .filter(Boolean)
      ])
    ];

  }, [students]);

  // Search, Filter and Sort Students

  const filteredStudents = useMemo(() => {

    const result = students.filter((student) => {

      const matchesSearch = (student.name || "")
        .toLowerCase()
        .includes(search.trim().toLowerCase());

      const matchesCourse =
        courseFilter === "" ||
        student.course === courseFilter;

      const matchesDuration =
        durationFilter === "" ||
        (student.duration || "Not Set") === durationFilter;

      return (
        matchesSearch &&
        matchesCourse &&
        matchesDuration
      );

    });

    switch (sortBy) {

      case "nameAsc":

        result.sort((a, b) =>
          (a.name || "").localeCompare(b.name || "")
        );

        break;

      case "nameDesc":

        result.sort((a, b) =>
          (b.name || "").localeCompare(a.name || "")
        );

        break;

      case "latest":

        result.sort((a, b) =>
          parseDate(b.date) - parseDate(a.date)
        );

        break;

      case "oldest":

        result.sort((a, b) =>
          parseDate(a.date) - parseDate(b.date)
        );

        break;

      default:

        break;

    }

    return result;

  }, [
    students,
    search,
    courseFilter,
    durationFilter,
    sortBy
  ]);

  // Pagination

  const totalPages = Math.max(
    1,
    Math.ceil(filteredStudents.length / rowsPerPage)
  );

  const activePage = Math.min(currentPage, totalPages);

  const paginatedStudents = useMemo(() => {

    const startIndex = (activePage - 1) * rowsPerPage;

    return filteredStudents.slice(
      startIndex,
      startIndex + rowsPerPage
    );

  }, [filteredStudents, activePage, rowsPerPage]);

  // Reset Page When Filters Change

  useEffect(() => {

    setCurrentPage(1);

  }, [
    search,
    courseFilter,
    durationFilter,
    sortBy,
    rowsPerPage
  ]);

  // Adjust Page After Deletion

  useEffect(() => {

    setCurrentPage((prev) => Math.min(prev, totalPages));

  }, [totalPages]);

  // Reset Filters

  function resetFilters() {

    setSearch("");
    setCourseFilter("");
    setDurationFilter("");
    setSortBy("");
    setCurrentPage(1);

  }

  return (

    <div
      style={{
        minHeight: "100%",
        width: "100%",
         background: "var(--portal-bg)"
      }}
    >

      <div className="container-fluid p-4">

        <h3 className="text-white fw-bold mb-4">
          Students List
        </h3>

        {/* Add / Update Student Form */}

        <div
          ref={formRef}
          className="card border-0 shadow-sm p-3 mb-4"
        >

          <h6 className="fw-bold mb-3">

            {editId ? "Update Student" : "Add New Student"}

          </h6>

          <form
            onSubmit={editId ? updateStudent : addStudent}
            className="row g-2 align-items-end"
          >

            {/* Student Name */}

            <div className="col-md-3">

              <label className="form-label">
                Student Name
              </label>

              <input
                type="text"
                className="form-control"
                placeholder="Student Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

            </div>

            {/* Course Selection */}

            <div className="col-md-4">

              <label className="form-label">
                Course
              </label>

              <select
                className="form-select"
                value={selectedCourse}
                onChange={(e) =>
                  setSelectedCourse(e.target.value)
                }
                required
              >

                {availableCourses.map((course) => (

                  <option key={course} value={course}>
                    {course}
                  </option>

                ))}

              </select>

            </div>

            {/* Duration Selection */}

            <div className="col-md-3">

              <label className="form-label">
                Duration
              </label>

              <select
                className="form-select"
                value={duration}
                onChange={(e) =>
                  setDuration(e.target.value)
                }
                required
              >

                <option value="">
                  Select Duration
                </option>

                {availableDurations.map((d) => (

                  <option key={d} value={d}>
                    {d}
                  </option>

                ))}

              </select>

            </div>

            {/* Submit Button */}

            <div className="col-md-2">

              <button
                type="submit"
                className="btn text-dark fw-semibold w-100"
                style={{
                  backgroundColor: "#F8B90C",
                  border: "none"
                }}
                disabled={saving || loading}
              >

                {saving
                  ? "Saving..."
                  : editId
                    ? "Update Student"
                    : "+ Add Student"}

              </button>

            </div>

          </form>

          {editId && (

            <button
              type="button"
              className="btn btn-secondary btn-sm mt-3"
              style={{ width: "120px" }}
              onClick={resetForm}
              disabled={saving}
            >
              Cancel Edit
            </button>

          )}

        </div>

        {/* Search and Filters */}

        <div className="card border-0 shadow-sm p-3 mb-4">

          <h6 className="fw-bold mb-3">
            Search & Filters
          </h6>

          <div className="row g-3">

            {/* Search Student */}

            <div className="col-md-4">

              <label className="form-label">
                Search Student
              </label>

              <input
                type="search"
                className="form-control"
                placeholder="Enter student name..."
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
              />

            </div>

            {/* Course Filter */}

            <div className="col-md-4">

              <label className="form-label">
                Course
              </label>

              <select
                className="form-select"
                value={courseFilter}
                onChange={(e) =>
                  setCourseFilter(e.target.value)
                }
              >

                <option value="">
                  All Courses
                </option>

                {availableCourses.map((course) => (

                  <option key={course} value={course}>
                    {course}
                  </option>

                ))}

              </select>

            </div>

            {/* Duration Filter */}

            <div className="col-md-4">

              <label className="form-label">
                Duration
              </label>

              <select
                className="form-select"
                value={durationFilter}
                onChange={(e) =>
                  setDurationFilter(e.target.value)
                }
              >

                <option value="">
                  All Durations
                </option>

                {availableDurations.map((d) => (

                  <option key={d} value={d}>
                    {d}
                  </option>

                ))}

                <option value="Not Set">
                  Not Set
                </option>

              </select>

            </div>

            {/* Sorting */}

            <div className="col-md-4">

              <label className="form-label">
                Sort By
              </label>

              <select
                className="form-select"
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value)
                }
              >

                <option value="">
                  Default
                </option>

                <option value="nameAsc">
                  Student Name (A-Z)
                </option>

                <option value="nameDesc">
                  Student Name (Z-A)
                </option>

                <option value="latest">
                  Latest Joined
                </option>

                <option value="oldest">
                  Oldest Joined
                </option>

              </select>

            </div>

            {/* Records Per Page */}

            <div className="col-md-4">

              <label className="form-label">
                Records Per Page
              </label>

              <select
                className="form-select"
                value={rowsPerPage}
                onChange={(e) =>
                  setRowsPerPage(Number(e.target.value))
                }
              >

                <option value={5}>5 Records</option>
                <option value={10}>10 Records</option>
                <option value={20}>20 Records</option>
                <option value={50}>50 Records</option>

              </select>

            </div>

            {/* Reset Filters */}

            <div className="col-md-4 d-flex align-items-end">

              <button
                type="button"
                className="btn btn-outline-secondary w-100"
                onClick={resetFilters}
              >
                Reset Filters
              </button>

            </div>

          </div>

        </div>

        {/* Students Table */}

        <div className="card border-0 shadow-sm p-3">

          <div className="d-flex justify-content-between align-items-center mb-3">

            <div>

              <h5 className="fw-bold mb-1">
                Student Records
              </h5>

              <small className="text-muted">

                Showing {filteredStudents.length} of{" "}
                {students.length} students

              </small>

            </div>

            <button
              type="button"
              className="btn btn-sm btn-outline-primary"
              onClick={getData}
              disabled={loading || saving}
            >

              {loading ? "Refreshing..." : "Refresh"}

            </button>

          </div>

          {loading ? (

            <div className="text-center py-4">

              <div
                className="spinner-border text-warning"
                role="status"
              >

                <span className="visually-hidden">
                  Loading...
                </span>

              </div>

              <p className="mt-2 mb-0">
                Loading students...
              </p>

            </div>

          ) : (

            <div className="table-responsive">

              <table className="table table-hover align-middle mb-0">

                <thead className="table-light">

                  <tr>

                    <th>Sr. No.</th>
                    <th>Name</th>
                    <th>Course</th>
                    <th>Duration</th>
                    <th>Joined Date</th>
                    <th>Action</th>

                  </tr>

                </thead>

                <tbody>

                  {paginatedStudents.length === 0 ? (

                    <tr>

                      <td
                        colSpan="6"
                        className="text-center text-muted py-4"
                      >

                        {students.length === 0
                          ? "No students added yet!"
                          : "No matching students found!"}

                      </td>

                    </tr>

                  ) : (

                    paginatedStudents.map((student, index) => (

                      <tr key={student.id}>

                        <td>

                          {(activePage - 1) * rowsPerPage +
                            index + 1}

                        </td>

                        <td className="fw-semibold">
                          {student.name}
                        </td>

                        <td>{student.course}</td>

                        <td>
                          {student.duration || "Not Set"}
                        </td>

                        <td>{student.date}</td>

                        <td>

                          <div className="d-flex gap-2">

                            <button
                              type="button"
                              className="btn btn-sm btn-primary"
                              onClick={() =>
                                editStudent(student)
                              }
                              disabled={saving}
                            >
                              Update
                            </button>

                            <button
                              type="button"
                              className="btn btn-sm btn-danger"
                              onClick={() =>
                                deleteStudent(student.id)
                              }
                              disabled={saving}
                            >
                              Delete
                            </button>

                          </div>

                        </td>

                      </tr>

                    ))

                  )}

                </tbody>

              </table>

            </div>

          )}

          {/* Pagination */}

          {!loading && filteredStudents.length > 0 && (

            <div className="d-flex flex-wrap justify-content-between align-items-center mt-4 gap-2">

              <small className="text-muted">

                Showing{" "}

                {(activePage - 1) * rowsPerPage + 1}

                {" "}to{" "}

                {Math.min(
                  activePage * rowsPerPage,
                  filteredStudents.length
                )}

                {" "}of {filteredStudents.length} records

              </small>

              <div className="d-flex align-items-center gap-2">

                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  disabled={activePage === 1}
                  onClick={() => setCurrentPage(1)}
                >
                  First
                </button>

                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  disabled={activePage === 1}
                  onClick={() =>
                    setCurrentPage((prev) =>
                      Math.max(1, prev - 1)
                    )
                  }
                >
                  Previous
                </button>

                <span className="fw-semibold">

                  {activePage} / {totalPages}

                </span>

                <button
                  type="button"
                  className="btn btn-sm btn-warning"
                  disabled={activePage >= totalPages}
                  onClick={() =>
                    setCurrentPage((prev) =>
                      Math.min(totalPages, prev + 1)
                    )
                  }
                >
                  Next
                </button>

                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  disabled={activePage >= totalPages}
                  onClick={() =>
                    setCurrentPage(totalPages)
                  }
                >
                  Last
                </button>

              </div>

            </div>

          )}

        </div>

      </div>

    </div>

  );

};

export default StudentList;