import React, { useState, useEffect } from "react";
import axios from "axios";

const Reports = ({ user }) => {
  const [reports, setReports] = useState([]);

  const fetchReports = async () => {
    try {
      const res = await axios.get("/api/reports");
      const allReports = Array.isArray(res.data) ? res.data : res.data.reports || [];

      if (user.role.toLowerCase() === "teacher") {
        setReports(allReports);
      } else if (user.role.toLowerCase() === "student" || user.role.toLowerCase() === "parent") {
        const studentId = parseInt(localStorage.getItem("studentId"));
        setReports(allReports.filter((r) => r.studentId === studentId));
      }
    } catch (err) {
      console.error("Failed to fetch reports:", err);
      setReports([]);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  return (
    <div>
      <h2>Reports</h2>
      {reports.length === 0 ? (
        <p>No reports found</p>
      ) : (
        <ul>
          {reports.map((r) => (
            <li key={r.id}>
              <strong>Student ID:</strong> {r.studentId} <br />
              <strong>Term:</strong> {r.term} <br />
              <strong>Grades:</strong>{" "}
              {r.grades
                ? Object.entries(r.grades)
                    .map(([subject, grade]) => `${subject}: ${grade}`)
                    .join(", ")
                : "N/A"}{" "}
              <br />
              <strong>Remarks:</strong> {r.remarks || "None"}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Reports;
