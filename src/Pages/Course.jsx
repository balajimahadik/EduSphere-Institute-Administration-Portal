import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { Modal, Button } from "react-bootstrap";

const API_URL =
  "https://6aff15ac3a0e70bc8d549231.mockapi.io/api/F1/students";

const durations = [
  "1.5 Months Internship",
  "3 Months",
  "6 Months"
];

const Course = () => {

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);

  const [editCourse, setEditCourse] = useState("");
  const [duration, setDuration] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [selectedCourseName, setSelectedCourseName] = useState("");

  // Filter States

  const [search, setSearch] = useState("");
  const [durationFilter, setDurationFilter] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [studentSearch, setStudentSearch] = useState("");

  // Fetch Students

  async function getCourses() {

    try {

      setLoading(true);

      const res = await axios.get(API_URL);

      setStudents(
        Array.isArray(res.data) ? res.data : []
      );

    } catch (error) {

      console.error("Error fetching courses:", error);

    } finally {

      setLoading(false);

    }
  }

  useEffect(() => {

    getCourses();

  }, []);

  // Calculate Course-wise Enrolled Students

  const courseData = useMemo(() => {

    const courses = new Map();

    students.forEach((student) => {

      if (!student.course) return;

      if (!courses.has(student.course)) {

        courses.set(student.course, {

          name: student.course,
          durations: new Set(),
          count: 0

        });

      }

      const current = courses.get(student.course);

      current.count++;

      current.durations.add(
        student.duration || "Not Set"
      );

    });

    return Array.from(courses.values()).map((course) => ({

      ...course,

      duration: Array.from(course.durations).join(", ")

    }));

  }, [students]);

  // Search, Filter and Sort Courses

  const filteredCourses = useMemo(() => {

    const result = courseData.filter((course) => {

      const matchesSearch = course.name
        .toLowerCase()
        .includes(search.trim().toLowerCase());

      const matchesDuration =
        durationFilter === "" ||
        course.durations.has(durationFilter);

      return matchesSearch && matchesDuration;

    });

    switch (sortBy) {

      case "nameAsc":

        result.sort((a, b) =>
          a.name.localeCompare(b.name)
        );

        break;

      case "nameDesc":

        result.sort((a, b) =>
          b.name.localeCompare(a.name)
        );

        break;

      case "highest":

        result.sort((a, b) => b.count - a.count);

        break;

      case "lowest":

        result.sort((a, b) => a.count - b.count);

        break;

      default:

        break;

    }

    return result;

  }, [courseData, search, durationFilter, sortBy]);

  // Get Students Enrolled in Selected Course

  const selectedStudents = useMemo(() => {

    return students.filter(
      (student) => student.course === selectedCourseName
    );

  }, [students, selectedCourseName]);

  // Search Students Inside Modal

  const filteredStudents = useMemo(() => {

    return selectedStudents.filter((student) =>

      (student.name || "")
        .toLowerCase()
        .includes(studentSearch.trim().toLowerCase())

    );

  }, [selectedStudents, studentSearch]);

  // Reset Filters

  function resetFilters() {

    setSearch("");
    setDurationFilter("");
    setSortBy("");

  }

  // Update Course Duration

  async function updateCourse(e) {

    e.preventDefault();

    if (!editCourse || !duration || updating) return;

    const confirmed = window.confirm(
      `Update the duration of all students enrolled in ${editCourse} to ${duration}?`
    );

    if (!confirmed) return;

    try {

      setUpdating(true);

      const selected = students.filter(
        (student) => student.course === editCourse
      );

      const results = await Promise.allSettled(

        selected.map((student) =>

          axios.put(`${API_URL}/${student.id}`, {

            ...student,
            duration: duration

          })

        )

      );

      const failed = results.some(
        (result) => result.status === "rejected"
      );

      await getCourses();

      if (failed) {

        alert(
          "Some updates failed. Please check the course durations."
        );

      } else {

        setEditCourse("");
        setDuration("");

        alert("Course duration updated successfully!");

      }

    } catch (error) {

      console.error("Error updating course:", error);

      alert("Failed to update course duration.");

    } finally {

      setUpdating(false);

    }

  }

  // View Enrolled Students

  function viewStudents(courseName) {

    setSelectedCourseName(courseName);
    setStudentSearch("");
    setShowModal(true);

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
          Courses
        </h3>

        {/* Update Course Duration */}

        <div className="card border-0 shadow-sm p-3 mb-4">

          <h6 className="fw-bold mb-3">
            Update Course Duration
          </h6>

          <form
            onSubmit={updateCourse}
            className="row g-2"
          >

            <div className="col-md-5">

              <select
                className="form-select"
                value={editCourse}
                onChange={(e) =>
                  setEditCourse(e.target.value)
                }
                required
              >

                <option value="">
                  Select Course
                </option>

                {courseData.map((course) => (

                  <option
                    key={course.name}
                    value={course.name}
                  >
                    {course.name}
                  </option>

                ))}

              </select>

            </div>

            <div className="col-md-4">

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

                {durations.map((d) => (

                  <option key={d} value={d}>
                    {d}
                  </option>

                ))}

              </select>

            </div>

            <div className="col-md-3">

              <button
                type="submit"
                className="btn btn-warning fw-semibold w-100"
                disabled={
                  !editCourse ||
                  !duration ||
                  updating ||
                  loading
                }
              >

                {updating
                  ? "Updating..."
                  : "Update Course"}

              </button>

            </div>

          </form>

        </div>

        {/* Search and Filters */}

        <div className="card border-0 shadow-sm p-3 mb-4">

          <h6 className="fw-bold mb-3">
            Search & Filters
          </h6>

          <div className="row g-3">

            {/* Search Course */}

            <div className="col-md-4">

              <label className="form-label">
                Search Course
              </label>

              <input
                type="search"
                className="form-control"
                placeholder="Enter course name..."
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
              />

            </div>

            {/* Duration Filter */}

            <div className="col-md-3">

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

                {durations.map((d) => (

                  <option key={d} value={d}>
                    {d}
                  </option>

                ))}

                <option value="Not Set">
                  Not Set
                </option>

              </select>

            </div>

            {/* Sort Courses */}

            <div className="col-md-3">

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
                  Course Name (A-Z)
                </option>

                <option value="nameDesc">
                  Course Name (Z-A)
                </option>

                <option value="highest">
                  Highest Enrollment
                </option>

                <option value="lowest">
                  Lowest Enrollment
                </option>

              </select>

            </div>

            {/* Reset Filters */}

            <div className="col-md-2 d-flex align-items-end">

              <button
                type="button"
                className="btn btn-outline-secondary w-100"
                onClick={resetFilters}
              >
                Reset
              </button>

            </div>

          </div>

        </div>

        {/* Courses Table */}

        <div className="card border-0 shadow-sm p-3">

          <div className="d-flex justify-content-between align-items-center mb-3">

            <h6 className="fw-bold mb-0">
              Course List
            </h6>

            <small className="text-muted">

              Showing {filteredCourses.length} of{" "}
              {courseData.length} courses

            </small>

          </div>

          {loading ? (

            <div className="text-center p-4">

              <div
                className="spinner-border text-warning"
                role="status"
              >

                <span className="visually-hidden">
                  Loading...
                </span>

              </div>

              <p className="mt-2 mb-0">
                Loading courses...
              </p>

            </div>

          ) : (

            <div className="table-responsive">

              <table className="table table-hover align-middle mb-0">

                <thead>

                  <tr>

                    <th>Sr. No.</th>
                    <th>Course</th>
                    <th>Duration</th>
                    <th>Enrolled Students</th>

                  </tr>

                </thead>

                <tbody>

                  {filteredCourses.length === 0 ? (

                    <tr>

                      <td
                        colSpan="4"
                        className="text-center text-muted py-4"
                      >
                        No matching courses found
                      </td>

                    </tr>

                  ) : (

                    filteredCourses.map((course, index) => (

                      <tr key={course.name}>

                        <td>{index + 1}</td>

                        <td className="fw-semibold">
                          {course.name}
                        </td>

                        {/* Display Actual Durations */}

                        <td>
                          {course.duration}
                        </td>

                        <td>

                          <span className="badge bg-success me-2">
                            {course.count}
                          </span>

                          <button
                            className="btn btn-sm btn-primary"
                            onClick={() =>
                              viewStudents(course.name)
                            }
                          >
                            View Students
                          </button>

                        </td>

                      </tr>

                    ))

                  )}

                </tbody>

              </table>

            </div>

          )}

        </div>

        {/* View Students Modal */}

        <Modal
          show={showModal}
          onHide={() => setShowModal(false)}
          centered
          size="lg"
        >

          <Modal.Header closeButton>

            <Modal.Title>

              {selectedCourseName} - Students

            </Modal.Title>

          </Modal.Header>

          <Modal.Body>

            <div className="d-flex justify-content-between align-items-center mb-3">

              <h6 className="mb-0">

                Total Students: {selectedStudents.length}

              </h6>

              <span className="badge bg-secondary">

                Showing: {filteredStudents.length}

              </span>

            </div>

            {/* Search Enrolled Students */}

            <input
              type="search"
              className="form-control mb-3"
              placeholder="Search student by name..."
              value={studentSearch}
              onChange={(e) =>
                setStudentSearch(e.target.value)
              }
            />

            <div className="table-responsive">

              <table className="table table-bordered table-hover">

                <thead>

                  <tr>

                    <th>Sr. No.</th>
                    <th>Student Name</th>
                    <th>Duration</th>

                  </tr>

                </thead>

                <tbody>

                  {filteredStudents.length === 0 ? (

                    <tr>

                      <td
                        colSpan="3"
                        className="text-center text-muted"
                      >
                        No matching students found
                      </td>

                    </tr>

                  ) : (

                    filteredStudents.map((student, index) => (

                      <tr key={student.id}>

                        <td>{index + 1}</td>

                        <td>{student.name}</td>

                        <td>
                          {student.duration || "Not Set"}
                        </td>

                      </tr>

                    ))

                  )}

                </tbody>

              </table>

            </div>

          </Modal.Body>

          <Modal.Footer>

            <Button
              variant="secondary"
              onClick={() => setShowModal(false)}
            >
              Close
            </Button>

          </Modal.Footer>

        </Modal>

      </div>

    </div>

  );

};

export default Course;