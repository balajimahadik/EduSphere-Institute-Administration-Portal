import React, { useState, useEffect, useMemo } from "react"
import { useNavigate } from "react-router-dom"
import axios from "axios"

const STUDENTS_API =
  "https://6aff15ac3a0e70bc8d549231.mockapi.io/api/F1/students"

const PROFILE_API =
  "https://6b126708346a7b14ea74eedc.mockapi.io/api/v2/profile"

const Dashboard = () => {

  const navigate = useNavigate()

  const [students, setStudents] = useState([])
  const [adminName, setAdminName] = useState("")
  const [loading, setLoading] = useState(false)

  // Filter States
  const [search, setSearch] = useState("")
  const [courseFilter, setCourseFilter] = useState("")
  const [sortBy, setSortBy] = useState("latest")

  // Fetch Students
  async function getData() {

    try {

      setLoading(true)

      const res = await axios.get(STUDENTS_API)

      setStudents(res.data)

    } catch (error) {

      console.error("Error loading students:", error)

    } finally {

      setLoading(false)

    }
  }

  // Fetch Admin Profile
  async function getProfile() {

    try {

      const res = await axios.get(PROFILE_API)

      if (Array.isArray(res.data) && res.data.length > 0) {

        setAdminName(res.data[0].name || "Admin")

      }

    } catch (error) {

      console.error("Error loading profile:", error)

    }
  }

  useEffect(() => {

    getData()
    getProfile()

  }, [])

  // Get Unique Courses
  const uniqueCourses = useMemo(() => {

    return [
      ...new Set(
        students.map((student) => student.course)
          .filter(Boolean)
      )
    ].sort()

  }, [students])

  const uniqueCoursesCount = uniqueCourses.length

  // Search, Filter and Sort Students
  const filteredStudents = useMemo(() => {

    const result = students.filter((student) => {

      const matchesSearch = (student.name || "")
        .toLowerCase()
        .includes(search.trim().toLowerCase())

      const matchesCourse =
        courseFilter === "" ||
        student.course === courseFilter

      return matchesSearch && matchesCourse

    })

    result.sort((a, b) => {

      const dateA = Date.parse(a.date) || 0
      const dateB = Date.parse(b.date) || 0

      if (sortBy === "oldest") {
        return dateA - dateB
      }

      if (sortBy === "name") {
        return (a.name || "").localeCompare(b.name || "")
      }

      return dateB - dateA

    })

    return result

  }, [students, search, courseFilter, sortBy])

  // Display Latest Five Students
  const recentStudents = useMemo(() => {

    return filteredStudents.slice(0, 5)

  }, [filteredStudents])

  // Reset Filters
  function resetFilters() {

    setSearch("")
    setCourseFilter("")
    setSortBy("latest")

  }

  return (

    <div
      style={{
        margin: "0",
        paddingTop: "0",
        height: "100vh",
        width: "100%",
         background: "var(--portal-bg)",
        overflowY: "auto",
      }}
    >

      <div className="container-fluid p-4">

        {/* Dashboard Heading */}

        <h3 className="text-white fw-bold mb-1">
          Dashboard
        </h3>

        <p className="text-white mb-4">
          Welcome back, {adminName || "Admin"}!
        </p>

        {/* Dashboard Cards */}

        <div className="row g-3 mb-4">

          {/* Total Students */}

          <div className="col-md-4">

            <div
              className="card border-0 shadow-sm p-3"
              style={{ cursor: "pointer" }}
              onClick={() => navigate("/dashboard/students")}
            >

              <span className="text-muted">
                Total Students
              </span>

              <h2 className="fw-bold mt-2 mb-0">
                {loading ? "..." : students.length}
              </h2>

            </div>

          </div>

          {/* Active Courses */}

          <div className="col-md-4">

            <div
              className="card border-0 shadow-sm p-3"
              style={{ cursor: "pointer" }}
              onClick={() => navigate("/dashboard/course")}
            >

              <span className="text-muted">
                Active Courses
              </span>

              <h2 className="fw-bold mt-2 mb-0">
                {loading ? "..." : uniqueCoursesCount}
              </h2>

            </div>

          </div>

          {/* Admin Profile */}

          <div className="col-md-4">

            <div
              className="card border-0 shadow-sm p-3"
              style={{
                backgroundColor: "#F8B90C",
                cursor: "pointer",
              }}
              onClick={() => navigate("/dashboard/settings")}
            >

              <span className="text-dark fw-semibold">
                Admin Role
              </span>

              <h4 className="fw-bold mt-2 mb-0 text-dark">
                {adminName || "Admin"}
              </h4>

            </div>

          </div>

        </div>

        {/* Recent Students */}

        <div className="card border-0 shadow-sm p-3">

          <div className="d-flex justify-content-between align-items-center mb-3">

            <h5 className="fw-bold mb-0">
              Recent Students
            </h5>

            <button
              className="btn btn-sm btn-warning fw-semibold"
              onClick={() => navigate("/dashboard/students")}
            >
              View All
            </button>

          </div>

          {/* Search and Filters */}

          <div className="row g-2 mb-3">

            {/* Search Student */}

            <div className="col-md-4">

              <input
                type="search"
                className="form-control"
                placeholder="Search student..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search student"
              />

            </div>

            {/* Course Filter */}

            <div className="col-md-3">

              <select
                className="form-select"
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
                aria-label="Filter by course"
              >

                <option value="">
                  All Courses
                </option>

                {uniqueCourses.map((course) => (

                  <option key={course} value={course}>
                    {course}
                  </option>

                ))}

              </select>

            </div>

            {/* Sorting */}

            <div className="col-md-3">

              <select
                className="form-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort students"
              >

                <option value="latest">
                  Latest Joined
                </option>

                <option value="oldest">
                  Oldest Joined
                </option>

                <option value="name">
                  Name (A-Z)
                </option>

              </select>

            </div>

            {/* Reset Filters */}

            <div className="col-md-2">

              <button
                className="btn btn-outline-secondary w-100"
                onClick={resetFilters}
              >
                Reset
              </button>

            </div>

          </div>

          {/* Result Count */}

          <small className="text-muted mb-3">

            Showing {recentStudents.length} of{" "}
            {filteredStudents.length} matching students

          </small>

          {/* Students Table */}

          <div className="table-responsive">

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

              <table className="table table-hover align-middle mb-0">

                <thead className="table-light">

                  <tr>
                    <th>Sr. No.</th>
                    <th>Student Name</th>
                    <th>Course</th>
                    <th>Joined Date</th>
                  </tr>

                </thead>

                <tbody>

                  {recentStudents.length === 0 ? (

                    <tr>

                      <td
                        colSpan="4"
                        className="text-center text-muted py-3"
                      >
                        {students.length === 0
                          ? "No students added yet!"
                          : "No matching students found"}
                      </td>

                    </tr>

                  ) : (

                    recentStudents.map((student, index) => (

                      <tr key={student.id}>

                        <td>{index + 1}</td>

                        <td className="fw-semibold">
                          {student.name}
                        </td>

                        <td>{student.course}</td>

                        <td>{student.date}</td>

                      </tr>

                    ))

                  )}

                </tbody>

              </table>

            )}

          </div>

        </div>

      </div>

    </div>

  )
}

export default Dashboard