import React, { useState, useEffect } from "react";
import axios from "axios";

const Attendance = ({ user }) => {
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({}); // { studentId: true/false }

  const fetchStudents = async () => {
    try {
      const res = await axios.get("/api/students");
      const allStudents = Array.isArray(res.data) ? res.data : res.data.students || [];

      if (user.role.toLowerCase() === "teacher") {
        setStudents(allStudents);
      } else if (user.role.toLowerCase() === "student" || user.role.toLowerCase() === "parent") {
        const studentId = parseInt(localStorage.getItem("studentId"));
        setStudents(allStudents.filter((s) => s.id === studentId));
      }
    } catch (err) {
      console.error("Failed to fetch students:", err);
      setStudents([]);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleToggle = (studentId) => {
    setAttendance((prev) => ({ ...prev, [studentId]: !prev[studentId] }));
  };

  const handleSubmit = async () => {
    try {
      await axios.post("/api/attendance", attendance);
      alert("Attendance submitted!");
      setAttendance({});
    } catch (err) {
      console.error("Failed to submit attendance:", err);
    }
  };

  return (
    <div>
      <h2>Attendance</h2>
      {students.length === 0 ? (
        <p>No students found</p>
      ) : (
        <ul>
          {students.map((s) => (
            <li key={s.id}>
              <label>
                <input
                  type="checkbox"
                  checked={!!attendance[s.id]}
                  onChange={() => handleToggle(s.id)}
                />
                {s.name} - {s.className}
              </label>
            </li>
          ))}
        </ul>
      )}
      {user.role.toLowerCase() === "teacher" && (
        <button className="btn-primary" onClick={handleSubmit}>
          Submit Attendance
        </button>
      )}
    </div>
  );
};

export default Attendance;
