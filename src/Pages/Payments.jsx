import React, {
  useState,
  useEffect,
  useRef,
  useMemo
} from "react";

import axios from "axios";

const STUDENTS_URL =
  "https://6aff15ac3a0e70bc8d549231.mockapi.io/api/F1/students";

const PAYMENTS_URL =
  "https://6b126708346a7b14ea74eedc.mockapi.io/api/v2/Payments";

const Payments = () => {

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);

  const [name, setName] = useState("");
  const [course, setCourse] = useState("");
  const [duration, setDuration] = useState("");
  const [paymentGiven, setPaymentGiven] = useState("");
  const [paymentRemaining, setPaymentRemaining] = useState("");
  const [editingId, setEditingId] = useState(null);

  // Filter States

  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("");
  const [durationFilter, setDurationFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortBy, setSortBy] = useState("");

  const containerRef = useRef(null);

  const normalizeText = (value) =>
    String(value ?? "").trim().toLowerCase();

  const getComputedStatus = (given, remaining) =>
    Number(given) > 0 && Number(remaining) === 0
      ? "Done"
      : "Pending";

  // Match Student with Payment Record

  function matchesStudent(payment, student) {

    if (payment.studentId) {
      return String(payment.studentId) === String(student.id);
    }

    return (
      normalizeText(payment.name) ===
        normalizeText(student.name) &&
      normalizeText(payment.course) ===
        normalizeText(student.course)
    );
  }

  // Fetch and Synchronize Students and Payments

  async function getData() {

    try {

      setLoading(true);

      const [studentRes, paymentRes] = await Promise.all([
        axios.get(STUDENTS_URL),
        axios.get(PAYMENTS_URL)
      ]);

      const students = Array.isArray(studentRes.data)
        ? studentRes.data
        : [];

      const existingPayments = Array.isArray(paymentRes.data)
        ? paymentRes.data
        : [];

      const usedPaymentIds = new Set();

      const finalPayments = [];

      for (const student of students) {

        const durationVal = student.duration || "Not Set";

        const matchingPayments = existingPayments.filter(
          (payment) =>
            !usedPaymentIds.has(String(payment.id)) &&
            matchesStudent(payment, student)
        );

        const primary =
          matchingPayments.find(
            (p) =>
              String(p.studentId) === String(student.id) &&
              Number(p.paymentGiven ?? 0) > 0
          ) ||
          matchingPayments.find(
            (p) => String(p.studentId) === String(student.id)
          ) ||
          matchingPayments.find(
            (p) => Number(p.paymentGiven ?? 0) > 0
          ) ||
          matchingPayments[0];

        // Create Payment Record for New Student

        if (!primary) {

          const newPayment = await axios.post(PAYMENTS_URL, {
            studentId: String(student.id),
            name: student.name,
            course: student.course,
            duration: durationVal,
            paymentGiven: 0,
            paymentRemaining: 0,
            status: "Pending",
            updatedAt: new Date().toISOString()
          });

          finalPayments.push(newPayment.data);

          continue;
        }

        usedPaymentIds.add(String(primary.id));

        const given = Number(primary.paymentGiven ?? 0);
        const remaining = Number(primary.paymentRemaining ?? 0);

        const status = getComputedStatus(given, remaining);

        const needsUpdate =
          String(primary.studentId || "") !== String(student.id) ||
          primary.name !== student.name ||
          primary.course !== student.course ||
          (primary.duration || "Not Set") !== durationVal ||
          primary.status !== status;

        const paymentData = {
          ...primary,
          studentId: String(student.id),
          name: student.name,
          course: student.course,
          duration: durationVal,
          paymentGiven: given,
          paymentRemaining: remaining,
          status: status
        };

        if (needsUpdate) {

          const updatedPayment = await axios.put(
            `${PAYMENTS_URL}/${primary.id}`,
            paymentData
          );

          finalPayments.push(updatedPayment.data);

        } else {

          finalPayments.push(paymentData);

        }
      }

      // Preserve unmatched payment records in the API.

      setPayments(finalPayments);

    } catch (error) {

      console.error("Error loading payments:", error);

      alert("Failed to load payment records");

    } finally {

      setLoading(false);

    }
  }

  useEffect(() => {
    getData();
  }, []);

  // Reset Payment Form

  function resetForm() {

    setName("");
    setCourse("");
    setDuration("");
    setPaymentGiven("");
    setPaymentRemaining("");
    setEditingId(null);

  }

  // Select Payment for Editing

  function startEdit(payment) {

    setEditingId(String(payment.id));
    setName(payment.name || "");
    setCourse(payment.course || "");
    setDuration(payment.duration || "Not Set");

    setPaymentGiven(Number(payment.paymentGiven ?? 0));

    setPaymentRemaining(
      Number(payment.paymentRemaining ?? 0)
    );

    containerRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

  }

  // Update Payment

  async function updatePayment(e) {

    e.preventDefault();

    if (!editingId || updating) return;

    const given = Number(paymentGiven);
    const remaining = Number(paymentRemaining);

    if (
      paymentGiven === "" ||
      paymentRemaining === "" ||
      !Number.isFinite(given) ||
      !Number.isFinite(remaining) ||
      given < 0 ||
      remaining < 0
    ) {

      alert("Enter valid payment amounts");

      return;
    }

    const currentRecord = payments.find(
      (p) => String(p.id) === String(editingId)
    );

    if (!currentRecord) {

      alert("Selected payment record not found");

      return;
    }

    const computedStatus = getComputedStatus(
      given,
      remaining
    );

    const payload = {
      studentId: String(currentRecord.studentId || ""),
      name: currentRecord.name,
      course: currentRecord.course,
      duration: currentRecord.duration || "Not Set",
      paymentGiven: given,
      paymentRemaining: remaining,
      status: computedStatus,
      updatedAt: new Date().toISOString()
    };

    try {

      setUpdating(true);

      const res = await axios.put(
        `${PAYMENTS_URL}/${editingId}`,
        payload
      );

      const updatedItem = {
        ...currentRecord,
        ...res.data,
        paymentGiven: Number(
          res.data?.paymentGiven ?? given
        ),
        paymentRemaining: Number(
          res.data?.paymentRemaining ?? remaining
        ),
        status: computedStatus
      };

      setPayments((prev) =>
        prev.map((payment) =>
          String(payment.id) === String(editingId)
            ? updatedItem
            : payment
        )
      );

      alert("Payment Updated Successfully");

      resetForm();

    } catch (error) {

      console.error("Error updating payment:", error);

      alert("Failed to update payment");

    } finally {

      setUpdating(false);

    }
  }

  // Get Unique Courses

  const courses = useMemo(() => {

    return [
      ...new Set(
        payments.map((p) => p.course).filter(Boolean)
      )
    ].sort();

  }, [payments]);

  // Get Unique Durations

  const durations = useMemo(() => {

    return [
      ...new Set(
        payments.map((p) => p.duration).filter(Boolean)
      )
    ].sort();

  }, [payments]);

  // Search, Filter and Sort Payments

  const filteredPayments = useMemo(() => {

    const result = payments.filter((payment) => {

      const matchesSearch = normalizeText(payment.name)
        .includes(normalizeText(search));

      const matchesCourse =
        courseFilter === "" ||
        payment.course === courseFilter;

      const matchesDuration =
        durationFilter === "" ||
        payment.duration === durationFilter;

      const matchesStatus =
        statusFilter === "" ||
        payment.status === statusFilter;

      return (
        matchesSearch &&
        matchesCourse &&
        matchesDuration &&
        matchesStatus
      );

    });

    switch (sortBy) {

      case "highest":

        result.sort(
          (a, b) =>
            Number(b.paymentGiven) -
            Number(a.paymentGiven)
        );

        break;

      case "lowest":

        result.sort(
          (a, b) =>
            Number(a.paymentGiven) -
            Number(b.paymentGiven)
        );

        break;

      case "remaining":

        result.sort(
          (a, b) =>
            Number(b.paymentRemaining) -
            Number(a.paymentRemaining)
        );

        break;

      case "latest":

        result.sort(
          (a, b) =>
            (Date.parse(b.updatedAt) || 0) -
            (Date.parse(a.updatedAt) || 0)
        );

        break;

      case "name":

        result.sort(
          (a, b) =>
            (a.name || "").localeCompare(b.name || "")
        );

        break;

      default:
        break;

    }

    return result;

  }, [
    payments,
    search,
    courseFilter,
    durationFilter,
    statusFilter,
    sortBy
  ]);

  // Calculate Payment Statistics

  const {
    paymentDone,
    paymentPending,
    totalCollected,
    totalRemaining
  } = useMemo(() => {

    return payments.reduce(
      (acc, payment) => {

        if (payment.status === "Done") {

          acc.paymentDone++;

        } else {

          acc.paymentPending++;

        }

        acc.totalCollected +=
          Number(payment.paymentGiven) || 0;

        acc.totalRemaining +=
          Number(payment.paymentRemaining) || 0;

        return acc;

      },
      {
        paymentDone: 0,
        paymentPending: 0,
        totalCollected: 0,
        totalRemaining: 0
      }
    );

  }, [payments]);

  // Reset Filters

  function resetFilters() {

    setSearch("");
    setCourseFilter("");
    setDurationFilter("");
    setStatusFilter("");
    setSortBy("");

  }

  // Format Indian Currency

  const formatCurrency = (amount) => {

    return Number(amount || 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2
    });

  };

  return (

    <div
      ref={containerRef}
      style={{
        margin: "0",
        paddingTop: "0",
        minHeight: "100%",
        width: "100%",
          background: "var(--portal-bg)"
      }}
    >

      <div className="container-fluid p-4">

        <h3 className="text-white fw-bold mb-4">
          Payment Management
        </h3>

        {/* Payment Update Form */}

        <div className="card border-0 shadow-sm p-3 mb-4">

          <h6 className="fw-bold mb-3">
            Update Student Payment
          </h6>

          <form
            onSubmit={updatePayment}
            className="row g-2 align-items-end"
          >

            <div className="col-md">

              <label className="form-label">
                Student Name
              </label>

              <input
                type="text"
                className="form-control"
                placeholder="Student Name"
                value={name}
                readOnly
              />

            </div>

            <div className="col-md">

              <label className="form-label">
                Course
              </label>

              <input
                type="text"
                className="form-control"
                placeholder="Course"
                value={course}
                readOnly
              />

            </div>

            <div className="col-md">

              <label className="form-label">
                Duration
              </label>

              <input
                type="text"
                className="form-control"
                placeholder="Duration"
                value={duration}
                readOnly
              />

            </div>

            <div className="col-md">

              <label className="form-label">
                Payment Given
              </label>

              <input
                type="number"
                className="form-control"
                placeholder="Amount Paid"
                value={paymentGiven}
                onChange={(e) =>
                  setPaymentGiven(e.target.value)
                }
                min="0"
                step="0.01"
                disabled={!editingId || updating}
                required
              />

            </div>

            <div className="col-md">

              <label className="form-label">
                Payment Remaining
              </label>

              <input
                type="number"
                className="form-control"
                placeholder="Remaining Amount"
                value={paymentRemaining}
                onChange={(e) =>
                  setPaymentRemaining(e.target.value)
                }
                min="0"
                step="0.01"
                disabled={!editingId || updating}
                required
              />

            </div>

            <div className="col-md-auto">

              <button
                type="submit"
                className="btn btn-warning fw-semibold px-3"
                disabled={!editingId || updating || loading}
              >

                {updating ? "Updating..." : "Update"}

              </button>

            </div>

          </form>

          {editingId && (

            <button
              type="button"
              className="btn btn-secondary btn-sm mt-3"
              style={{ width: "100px" }}
              onClick={resetForm}
              disabled={updating}
            >
              Cancel
            </button>

          )}

        </div>

        {/* Payment Summary Cards */}

        <div className="row g-3 mb-4">

          {/* Payment Done */}

          <div className="col-sm-6 col-xl-3">

            <div className="card border-0 shadow-sm p-3">

              <span className="text-muted">
                Payment Done
              </span>

              <h2 className="fw-bold text-success mt-2 mb-0">

                {loading ? "..." : paymentDone}

              </h2>

            </div>

          </div>

          {/* Payment Pending */}

          <div className="col-sm-6 col-xl-3">

            <div className="card border-0 shadow-sm p-3">

              <span className="text-muted">
                Payment Pending
              </span>

              <h2 className="fw-bold text-danger mt-2 mb-0">

                {loading ? "..." : paymentPending}

              </h2>

            </div>

          </div>

          {/* Total Collected Fees */}

          <div className="col-sm-6 col-xl-3">

            <div className="card border-0 shadow-sm p-3">

              <span className="text-muted">
                Total Collected
              </span>

              <h4 className="fw-bold text-success mt-2 mb-0">

                {loading
                  ? "..."
                  : formatCurrency(totalCollected)}

              </h4>

            </div>

          </div>

          {/* Total Remaining Fees */}

          <div className="col-sm-6 col-xl-3">

            <div className="card border-0 shadow-sm p-3">

              <span className="text-muted">
                Total Remaining
              </span>

              <h4 className="fw-bold text-danger mt-2 mb-0">

                {loading
                  ? "..."
                  : formatCurrency(totalRemaining)}

              </h4>

            </div>

          </div>

        </div>

        {/* Search and Filters */}

        <div className="card border-0 shadow-sm p-3 mb-4">

          <h6 className="fw-bold mb-3">
            Search & Filters
          </h6>

          <div className="row g-3">

            {/* Student Search */}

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

                {courses.map((course) => (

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

                {durations.map((duration) => (

                  <option key={duration} value={duration}>
                    {duration}
                  </option>

                ))}

              </select>

            </div>

            {/* Payment Status Filter */}

            <div className="col-md-4">

              <label className="form-label">
                Payment Status
              </label>

              <select
                className="form-select"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value)
                }
              >

                <option value="">
                  All Statuses
                </option>

                <option value="Done">
                  Payment Done
                </option>

                <option value="Pending">
                  Payment Pending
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

                <option value="name">
                  Student Name (A-Z)
                </option>

                <option value="highest">
                  Highest Payment
                </option>

                <option value="lowest">
                  Lowest Payment
                </option>

                <option value="remaining">
                  Highest Remaining Amount
                </option>

                <option value="latest">
                  Recently Updated
                </option>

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

        {/* Payment Records Table */}

        <div className="card border-0 shadow-sm p-3">

          <div className="d-flex justify-content-between align-items-center mb-3">

            <div>

              <h5 className="fw-bold mb-1">
                Payment Records
              </h5>

              <small className="text-muted">

                Showing {filteredPayments.length} of{" "}
                {payments.length} records

              </small>

            </div>

            <button
              className="btn btn-sm btn-outline-primary"
              onClick={getData}
              disabled={loading || updating}
            >

              {loading ? "Refreshing..." : "Refresh"}

            </button>

          </div>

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
                  Loading payment records...
                </p>

              </div>

            ) : (

              <table className="table table-hover align-middle mb-0">

                <thead className="table-light">

                  <tr>

                    <th>Sr. No.</th>
                    <th>Student Name</th>
                    <th>Course</th>
                    <th>Duration / Batch</th>
                    <th>Payment Given</th>
                    <th>Payment Remaining</th>
                    <th>Status</th>
                    <th>Action</th>

                  </tr>

                </thead>

                <tbody>

                  {filteredPayments.length === 0 ? (

                    <tr>

                      <td
                        colSpan="8"
                        className="text-center text-muted py-4"
                      >

                        {payments.length === 0
                          ? "No payment records found!"
                          : "No matching payment records found!"}

                      </td>

                    </tr>

                  ) : (

                    filteredPayments.map((payment, index) => (

                      <tr key={payment.id}>

                        <td>{index + 1}</td>

                        <td className="fw-semibold">
                          {payment.name}
                        </td>

                        <td>{payment.course}</td>

                        <td>{payment.duration}</td>

                        <td className="text-success fw-semibold">

                          {formatCurrency(payment.paymentGiven)}

                        </td>

                        <td className="text-danger fw-semibold">

                          {formatCurrency(payment.paymentRemaining)}

                        </td>

                        <td>

                          <span
                            className={`badge ${
                              payment.status === "Done"
                                ? "bg-success"
                                : "bg-danger"
                            }`}
                          >

                            {payment.status === "Done"
                              ? "Payment Done"
                              : "Payment Pending"}

                          </span>

                        </td>

                        <td>

                          <button
                            className="btn btn-sm btn-primary"
                            onClick={() => startEdit(payment)}
                            disabled={updating}
                          >
                            Update
                          </button>

                        </td>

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

  );

};

export default Payments;