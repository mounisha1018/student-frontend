import React, { useState, useEffect } from "react";
import axios from "axios";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const Analytics = ({ user }) => {
  const [analytics, setAnalytics] = useState([]);

  useEffect(() => {
    const fetchAnalytics = async () => {
      const res = await axios.get("/api/analytics");

      if (user.role.toLowerCase() === "student" || user.role.toLowerCase() === "parent") {
        const studentId = parseInt(localStorage.getItem("studentId"));
        setAnalytics(res.data.filter(a => a.studentId === studentId));
      } else {
        setAnalytics(res.data);
      }
    };

    fetchAnalytics();
  }, [user]);

  const labels = analytics.map(a => `Student ${a.studentId}`);
  const avgGrades = analytics.map(a => a.averageGrade);

  const data = {
    labels,
    datasets: [
      {
        label: "Average Grade",
        data: avgGrades,
        backgroundColor: "rgba(75, 192, 192, 0.6)"
      }
    ]
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { position: "top" },
      title: { display: true, text: "Student Performance Analytics" }
    },
    scales: {
      y: { beginAtZero: true, max: 100 }
    }
  };

  return (
    <div>
      <h2>Analytics</h2>
      {analytics.length === 0 ? <p>No data available.</p> : <Bar data={data} options={options} />}
    </div>
  );
};

export default Analytics;
