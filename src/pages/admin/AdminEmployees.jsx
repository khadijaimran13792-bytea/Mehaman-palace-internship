// AdminEmployees.jsx
import React, { useEffect, useState } from "react";
import ApiService from "../../services/api";
import "./AdminEmployees.css";

const AdminEmployees = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newEmployee, setNewEmployee] = useState({
    name: "",
    cnic: "",
    contact: "",
    email: "",
    salary: "",
    position: "",
    department: "",
    hire_date: ""
  });

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const data = await ApiService.getEmployees();
      setEmployees(Array.isArray(data) ? data : []);
      setError("");
    } catch (err) {
      console.error("Error fetching employees:", err);
      setError("Failed to load employees.");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewEmployee({ ...newEmployee, [name]: value });
  };

  const handleAddEmployee = async (e) => {
    e.preventDefault();
    try {
      const createdEmployee = await ApiService.createEmployee(newEmployee);
      setEmployees([...employees, createdEmployee]);
      setNewEmployee({
        name: "",
        cnic: "",
        contact: "",
        email: "",
        salary: "",
        position: "",
        department: "",
        hire_date: ""
      });
    } catch (err) {
      console.error("Error adding employee:", err);
      setError("Failed to add employee.");
    }
  };

  const handleDeleteEmployee = async (id) => {
    if (window.confirm("Are you sure you want to delete this employee?")) {
      try {
        await ApiService.deleteEmployee(id);
        setEmployees(employees.filter((emp) => emp.id !== id));
      } catch (err) {
        console.error("Error deleting employee:", err);
        setError("Failed to delete employee.");
      }
    }
  };

  if (loading) return <div className="loading-container"><p>Loading employees...</p></div>;
  if (error) return <div className="error-container"><p>{error}</p></div>;

  return (
    <div className="admin-employees">
      <h1>Manage Employees</h1>

      {/* Add Employee Form */}
      <form className="add-employee-form" onSubmit={handleAddEmployee}>
        <h3>Add New Employee</h3>
        <input
          type="text"
          name="name"
          placeholder="Employee Name"
          value={newEmployee.name}
          onChange={handleInputChange}
          required
        />
        <input
          type="text"
          name="cnic"
          placeholder="CNIC"
          value={newEmployee.cnic}
          onChange={handleInputChange}
          required
        />
        <input
          type="text"
          name="contact"
          placeholder="Contact Number"
          value={newEmployee.contact}
          onChange={handleInputChange}
          required
        />
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={newEmployee.email}
          onChange={handleInputChange}
          required
        />
        <input
          type="number"
          name="salary"
          placeholder="Salary"
          value={newEmployee.salary}
          onChange={handleInputChange}
          required
        />
        <input
          type="text"
          name="position"
          placeholder="Position"
          value={newEmployee.position}
          onChange={handleInputChange}
          required
        />
        <input
          type="text"
          name="department"
          placeholder="Department"
          value={newEmployee.department}
          onChange={handleInputChange}
          required
        />
        <input
          type="date"
          name="hire_date"
          value={newEmployee.hire_date}
          onChange={handleInputChange}
        />
        <button type="submit" className="btn">
          Add Employee
        </button>
      </form>

      {/* Employee List */}
      <h2>All Employees</h2>
      {employees.length === 0 ? (
        <p>No employees found.</p>
      ) : (
        <table className="employees-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>CNIC</th>
              <th>Contact</th>
              <th>Email</th>
              <th>Salary</th>
              <th>Position</th>
              <th>Department</th>
              <th>Hire Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((emp) => (
              <tr key={emp.id}>
                <td>{emp.name}</td>
                <td>{emp.cnic}</td>
                <td>{emp.contact}</td>
                <td>{emp.email}</td>
                <td>{emp.salary}</td>
                <td>{emp.position}</td>
                <td>{emp.department}</td>
                <td>{emp.hire_date ? new Date(emp.hire_date).toLocaleDateString() : "-"}</td>
                <td>
                  <button
                    className="btn delete"
                    onClick={() => handleDeleteEmployee(emp.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default AdminEmployees;
