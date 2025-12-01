"use client";
import React, { useState, useEffect } from "react";

export default function StudentPage() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({ name: "", roll: "", grade: "" });
  const [editIndex, setEditIndex] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showDetails, setShowDetails] = useState(false);

 
  useEffect(() => {
    fetchStudents();
  }, []);

  async function fetchStudents() {
    try {
      console.log("📡 Fetching students from /api/students...");
      const response = await fetch("/api/students");
      const data = await response.json();
      console.log("✅ Students loaded:", data);
      setStudents(data);
      setError("");
    } catch (err) {
      console.error("❌ Error fetching students:", err);
      setError("Failed to load students");
      setStudents([]);
    }
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function addStudent() {
    if (!form.name || !form.roll || !form.grade) {
      alert("Please fill all fields");
      return;
    }

    try {
      setLoading(true);
      setError("");

      if (editIndex !== null) {
       
        const oldRoll = students[editIndex].roll;
        console.log("🗑️  Deleting old student with roll:", oldRoll);
        await fetch(`/api/students/${oldRoll}`, { method: "DELETE" });
      }

      
      console.log("📝 Adding student:", form);
      const response = await fetch("/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          roll: parseInt(form.roll),
          grade: form.grade,
        }),
      });

      if (response.ok) {
        const updated = await response.json();
        console.log("✅ Student saved! Updated list:", updated);
        setStudents(updated);
        setForm({ name: "", roll: "", grade: "" });
        setEditIndex(null);
      } else {
        throw new Error("Failed to save student");
      }
    } catch (err) {
      console.error("❌ Error:", err);
      setError("Failed to save student");
    } finally {
      setLoading(false);
    }
  }

  async function deleteStudent(index) {
    try {
      setError("");
      setLoading(true);
      const student = students[index];
      const roll = student.roll;

      console.log("🗑️ Deleting student:", student);
      console.log("Roll number:", roll);
      
      const response = await fetch(`/api/students/${roll}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
      });

      console.log("Response status:", response.status);
      console.log("Response ok:", response.ok);
      
      const data = await response.json();
      console.log("Response data:", data);
      
      if (response.ok && Array.isArray(data)) {
        console.log("✅ Student deleted! Updated list:", data);
        setStudents(data);
        setError("");
      } else {
        const errorMsg = data?.error || `Delete failed with status ${response.status}`;
        console.error("Delete failed:", errorMsg);
        throw new Error(errorMsg);
      }
    } catch (err) {
      console.error("❌ Error deleting:", err.message);
      setError(`Failed to delete: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  function editStudent(index) {
    setForm(students[index]);
    setEditIndex(index);
    setError("");
  }

  
  const totalStudents = students.length;

  

  const lastStudent = students.length ? students[students.length - 1] : null;

  return (
    <div className="bg-amber-400 min-h-screen flex items-center justify-center">
      <div   img="https://img.freepik.com/free-vector/blue-background-back-school_1053-591.jpg?w=360 ">
       
      </div>
    <div className="w-11/12 md:w-2/3 mx-auto mt-10 p-6 bg-amber-500 shadow-2xl rounded-2xl drop-shadow-emerald-700">
      {error && (
        <div className="mb-4 p-3 bg-yellow-300 border-l-4 border-yellow-600 text-sm text-gray-800 rounded">
          ⚠️ {error}
        </div>
      )}

      <h1 className="text-3xl font-bold text-center text-black">
        Student Information Dashboard
      </h1>

      
      <h2 className="text-xl font-semibold mt-8 mb-3 text-gray-700">
        Dashboard
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="p-5 bg-blue-300 shadow-white rounded-xl shadow  ">
          <p className="text-gray-500">Total Students</p>
          <h3 className="text-2xl font-bold">{totalStudents}</h3>
        </div>

        <div className="p-5 bg-blue-300 shadow-white rounded-xl shadow  hover:cursor-pointer ">
           
            <button 
              onClick={() => setShowDetails(!showDetails)}
              className="w-full hover:opacity-80 transition cursor-pointer"
            >
              <p className="text-black " >
              Students details</p>
            </button>
            

          
        </div>

        <div className="p-5 bg-blue-300 shadow-white rounded-xl shadow ">
          <p className="text-gray-500">Last Added</p>
          <h3 className="text-lg font-semibold">
            {lastStudent ? lastStudent.name : "No entries"}
          </h3>
        </div>
      </div>

      
      

      
      <h2 className="text-xl font-semibold text-gray-700 mb-2">
        Add / Update Student
      </h2>

      <div className="flex flex-wrap gap-3 justify-center">
        <input
          type="text"
          name="name"
          placeholder="Student Name"
          value={form.name}
          onChange={handleChange}
          className="w-full md:w-1/4 p-3 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
        />

        <input
          type="text"
          name="roll"
          placeholder="Roll Number"
          value={form.roll}
          onChange={handleChange}
          className="w-full md:w-1/4 p-3 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
        />

        <input
          type="text"
          name="grade"
          placeholder="Grade"
          value={form.grade}
          onChange={handleChange}
          className="w-full md:w-1/4 p-3 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
        />

        <button
          onClick={addStudent}
          disabled={loading}
          className="px-6 py-3 text-white rounded-lg bg-green-600 hover:bg-green-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {loading ? "Processing..." : editIndex !== null ? "Update Student" : "Add Student"}
        </button>
      </div>

     
      <h2 className="text-xl font-semibold mt-8 text-gray-700">Student List</h2>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full border-collapse bg-white rounded-xl shadow">
          <thead>
            <tr className="bg-blue-200 text-left">
              <th className="p-3 font-semibold">Name</th>
              <th className="p-3 font-semibold">Roll No</th>
              <th className="p-3 font-semibold">Grade</th>
              <th className="p-3 font-semibold">Actions</th>
            </tr>
          </thead>

          <tbody>
            {students.map((s, i) => (
              <tr key={i} className="border-b hover:bg-gray-100 transition">
                <td className="p-3">{s.name}</td>
                <td className="p-3">{s.roll}</td>
                <td className="p-3">{s.grade}</td>
                <td className="p-3 flex gap-2">
                  <button
                    onClick={() => editStudent(i)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deleteStudent(i)}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}

            {students.length === 0 && (
              <tr>
                <td colSpan="4" className="text-center p-4 text-gray-500">
                  No students added yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

     
      {showDetails && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-96 overflow-y-auto">
            <div className="sticky top-0 bg-blue-600 text-white p-6 flex justify-between items-center">
              <h2 className="text-2xl font-bold">All Students Details</h2>
              <button
                onClick={() => setShowDetails(false)}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-xl font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-6">
              {students.length === 0 ? (
                <p className="text-center text-gray-500 text-lg">No students added yet</p>
              ) : (
                <div className="space-y-4">
                  {students.map((student, i) => (
                    <div
                      key={i}
                      className="p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg border-l-4 border-blue-600 shadow"
                    >
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <p className="text-gray-600 text-sm font-semibold">Name</p>
                          <p className="text-xl font-bold text-gray-800">{student.name}</p>
                        </div>
                        <div>
                          <p className="text-gray-600 text-sm font-semibold">Roll Number</p>
                          <p className="text-xl font-bold text-gray-800">{student.roll}</p>
                        </div>
                        <div>
                          <p className="text-gray-600 text-sm font-semibold">Grade</p>
                          <p className="text-xl font-bold text-green-600">{student.grade}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
    </div>
  );
}
