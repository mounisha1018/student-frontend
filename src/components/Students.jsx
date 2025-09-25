import React, { useState, useEffect } from "react";
import axios from "axios";
import Modal from "./Modal.jsx";

const Students = ({ user }) => {
  const [students, setStudents] = useState([]); // always initialize as an array
  const [modalVisible, setModalVisible] = useState(false);
  const [currentStudent, setCurrentStudent] = useState({ id: null, name: "", rollNo: "", className: "" });

  const fetchStudents = async () => {
    try {
      const res = await axios.get("/api/students");

      // Ensure res.data is an array
      const allStudents = Array.isArray(res.data) ? res.data : res.data.students || [];

      if (user.role.toLowerCase() === "teacher") {
        setStudents(allStudents);
      } else if (user.role.toLowerCase() === "student" || user.role.toLowerCase() === "parent") {
        const studentId = parseInt(localStorage.getItem("studentId"));
        setStudents(allStudents.filter((s) => s.id === studentId));
      }
    } catch (err) {
      console.error("Failed to fetch students:", err);
      setStudents([]); // fallback to empty array
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleSubmit = async () => {
    try {
      if (currentStudent.id) {
        await axios.put(`/api/students/${currentStudent.id}`, currentStudent);
      } else {
        await axios.post("/api/students", currentStudent);
      }
      setModalVisible(false);
      setCurrentStudent({ id: null, name: "", rollNo: "", className: "" });
      fetchStudents();
    } catch (err) {
      console.error("Failed to save student:", err);
    }
  };

  const handleEdit = (student) => {
    setCurrentStudent(student);
    setModalVisible(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure?")) {
      try {
        await axios.delete(`/api/students/${id}`);
        fetchStudents();
      } catch (err) {
        console.error("Failed to delete student:", err);
      }
    }
  };

  return (
    <div>
      <h2>Students</h2>
      {user.role.toLowerCase() === "teacher" && (
        <button className="btn-primary" onClick={() => setModalVisible(true)}>
          Add Student
        </button>
      )}

      {students.length === 0 ? (
        <p>No students found</p>
      ) : (
        <ul>
          {students.map((s) => (
            <li key={s.id}>
              {s.name} - {s.className}
              {user.role.toLowerCase() === "teacher" && (
                <>
                  <button className="btn-edit" onClick={() => handleEdit(s)}>
                    Edit
                  </button>
                  <button className="btn-delete" onClick={() => handleDelete(s.id)}>
                    Delete
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}

      <Modal
        visible={modalVisible}
        title={currentStudent.id ? "Edit Student" : "Add Student"}
        onClose={() => setModalVisible(false)}
      >
        <input
          placeholder="Name"
          value={currentStudent.name}
          onChange={(e) => setCurrentStudent({ ...currentStudent, name: e.target.value })}
        />
        <input
          placeholder="Roll No"
          value={currentStudent.rollNo}
          onChange={(e) => setCurrentStudent({ ...currentStudent, rollNo: e.target.value })}
        />
        <input
          placeholder="Class Name"
          value={currentStudent.className}
          onChange={(e) => setCurrentStudent({ ...currentStudent, className: e.target.value })}
        />
        <button className="btn-primary" onClick={handleSubmit}>
          {currentStudent.id ? "Update" : "Add"}
        </button>
      </Modal>
    </div>
  );
};

export default Students;
