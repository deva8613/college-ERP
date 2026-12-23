
import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  useNavigate,
} from "react-router-dom";
import "./App.css";

const API = `${(import.meta.env.VITE_API_URL || "https://college-erp-m8vj.onrender.com").replace(/\/+$/, "")}/api`;

const menu = [
  { name: "Dashboard", path: "/", icon: "▦" },
  { name: "Students", path: "/students", icon: "🎓" },
  { name: "Parents", path: "/parents", icon: "👨‍👩‍👧" },
  { name: "Staff", path: "/staff", icon: "👩‍🏫" },
  { name: "Departments", path: "/departments", icon: "🏢" },
];

const resources = {
  students: {
    title: "Students",
    endpoint: "students",
    fields: [
      { name: "name", label: "Student Name", type: "text" },
      { name: "age", label: "Age", type: "number" },
      { name: "department", label: "Department", type: "text" },
      { name: "email", label: "Email", type: "email" },
    ],
  },

  parents: {
    title: "Parents",
    endpoint: "parents",
    fields: [
      { name: "name", label: "Parent Name", type: "text" },
      { name: "age", label: "Age", type: "number" },
      { name: "student", label: "Student", type: "select", source: "students" },
      { name: "Occupation", label: "Occupation", type: "text" },
    ],
  },

  staff: {
    title: "Staff",
    endpoint: "staff",
    fields: [
      { name: "name", label: "Staff Name", type: "text" },
      { name: "department", label: "Department", type: "text" },
      { name: "qualification", label: "Qualification", type: "text" },
      { name: "experience", label: "Experience", type: "number" },
    ],
  },

  departments: {
    title: "Departments",
    endpoint: "departments",
    fields: [
      { name: "name", label: "Department Name", type: "text" },
      { name: "code", label: "Department Code", type: "text" },
      { name: "student", label: "Student", type: "select", source: "students" },
      { name: "staff", label: "Staff", type: "select", source: "staff" },
    ],
  },
};

function getRecords(data) {
  if (Array.isArray(data)) return data;

  if (data && typeof data === "object") {
    if (data.data && Array.isArray(data.data)) return data.data;
    const array = Object.values(data).find(Array.isArray);
    return array || [];
  }

  return [];
}

function getId(value) {
  if (!value) return "";
  if (typeof value === "object") return value._id || "";
  return value;
}

function displayValue(value) {
  if (value === null || value === undefined || value === "") return "-";

  if (typeof value === "object") {
    return value.name || value._id || JSON.stringify(value);
  }

  return String(value);
}

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || data.message || `Error ${response.status}`);
  }

  return data;
}

function Layout({ children }) {
  return (
    <div className="erp-layout">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">🎓</span>
          <div>
            <h2>College ERP</h2>
            <small>Management System</small>
          </div>
        </div>

        <p className="menu-heading">MAIN MENU</p>

        <nav className="navigation">
          {menu.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              <span>{item.icon}</span>
              {item.name}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <span>●</span> System Online
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h3>College Administration</h3>
            <p>Manage your college activities</p>
          </div>

          <div className="admin-profile">
            <span>👤</span>
            <div>
              <strong>Administrator</strong>
              <small>Admin</small>
            </div>
          </div>
        </header>

        {children}
      </main>
    </div>
  );
}

function Dashboard() {
  const [counts, setCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        const results = await Promise.all(
          Object.keys(resources).map(async (key) => {
            const data = await request(`${API}/${key}`);
            return [key, getRecords(data).length];
          })
        );

        setCounts(Object.fromEntries(results));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  return (
    <Layout>
      <section className="page-heading">
        <div>
          <h1>Dashboard Overview</h1>
          <p>Welcome back! Here's what's happening in your college.</p>
        </div>
        <span className="date-label">Academic Administration</span>
      </section>

      <section className="stats-grid">
        {Object.keys(resources).map((key) => (
          <div className={`stat-card ${key}`} key={key}>
            <div className="stat-top">
              <span>{resources[key].title}</span>
              <span className="stat-icon">
                {menu.find((item) => item.path === `/${key}`)?.icon}
              </span>
            </div>

            <h2>{loading ? "..." : counts[key] ?? 0}</h2>
            <p>Total {resources[key].title.toLowerCase()}</p>
          </div>
        ))}
      </section>

      {error && <p className="error-message">{error}</p>}

      <section className="welcome-panel">
        <span className="welcome-icon">🎓</span>
        <h2>Welcome to College ERP</h2>
        <p>
          Manage students, parents, staff and departments
          from one centralized dashboard.
        </p>
      </section>
    </Layout>
  );
}

function ManagementPage({ type }) {
  const resource = resources[type];
  const navigate = useNavigate();

  const [records, setRecords] = useState([]);
  const [options, setOptions] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({});

  async function loadRecords() {
    try {
      setLoading(true);
      setError("");

      const data = await request(`${API}/${resource.endpoint}`);
      setRecords(getRecords(data));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadOptions() {
    const sources = [
      ...new Set(
        resource.fields
          .filter((field) => field.type === "select")
          .map((field) => field.source)
      ),
    ];

    try {
      const results = await Promise.all(
        sources.map(async (source) => {
          const data = await request(`${API}/${source}`);
          return [source, getRecords(data)];
        })
      );

      setOptions(Object.fromEntries(results));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadRecords();
    loadOptions();
  }, [type]);

  function openAddForm() {
    const emptyForm = {};

    resource.fields.forEach((field) => {
      emptyForm[field.name] = "";
    });

    setForm(emptyForm);
    setEditId(null);
    setMessage("");
    setShowForm(true);
  }

  function openEditForm(record) {
    const editForm = {};

    resource.fields.forEach((field) => {
      editForm[field.name] =
        field.type === "select"
          ? getId(record[field.name])
          : record[field.name] ?? "";
    });

    setForm(editForm);
    setEditId(record._id);
    setMessage("");
    setShowForm(true);
  }

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      const body = {};

      resource.fields.forEach((field) => {
        body[field.name] =
          field.type === "number"
            ? Number(form[field.name])
            : form[field.name];
      });

      const url = editId
        ? `${API}/${resource.endpoint}/${editId}`
        : `${API}/${resource.endpoint}/add`;

      await request(url, {
        method: editId ? "PUT" : "POST",
        body: JSON.stringify(body),
      });

      setShowForm(false);
      setMessage(
        editId ? "Record updated successfully!" : "Record added successfully!"
      );

      await loadRecords();
      await loadOptions();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this record?")) {
      return;
    }

    try {
      await request(`${API}/${resource.endpoint}/${id}`, {
        method: "DELETE",
      });

      setMessage("Record deleted successfully!");
      setError("");
      await loadRecords();
    } catch (err) {
      setError(err.message);
    }
  }

  const columns = resource.fields.map((field) => field.name);

  return (
    <Layout>
      <section className="page-heading">
        <div>
          <h1>{resource.title} Management</h1>
          <p>View and manage your college {type} information.</p>
        </div>

        <button className="add-button" onClick={openAddForm}>
          + Add {resource.title}
        </button>
      </section>

      {message && <p className="success-message">{message}</p>}
      {error && <p className="error-message">{error}</p>}

      <section className="table-panel">
        <div className="table-heading">
          <h2>All {resource.title}</h2>
          <span>{records.length} Records</span>
        </div>

        {loading ? (
          <p className="empty-message">Loading records...</p>
        ) : records.length === 0 ? (
          <div className="empty-message">
            <span>📂</span>
            <h3>No {type} records found</h3>
            <p>Click Add {resource.title} to create a new record.</p>
          </div>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>S.No</th>
                  {columns.map((column) => (
                    <th key={column}>{column}</th>
                  ))}
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {records.map((record, index) => (
                  <tr key={record._id || index}>
                    <td>{index + 1}</td>

                    {columns.map((column) => (
                      <td key={column}>
                        {displayValue(record[column])}
                      </td>
                    ))}

                    <td>
                      <div className="action-buttons">
                        <button
                          className="edit-button"
                          onClick={() => openEditForm(record)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-button"
                          onClick={() => handleDelete(record._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {showForm && (
        <div className="modal-overlay">
          <div className="form-modal">
            <div className="modal-heading">
              <h2>
                {editId ? "Update" : "Add"} {resource.title}
              </h2>

              <button
                className="close-button"
                onClick={() => setShowForm(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {resource.fields.map((field) => (
                <div className="form-group" key={field.name}>
                  <label>{field.label}</label>

                  {field.type === "select" ? (
                    <select
                      name={field.name}
                      value={form[field.name] || ""}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select {field.label}</option>

                      {(options[field.source] || []).map((item) => (
                        <option key={item._id} value={item._id}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={field.type}
                      name={field.name}
                      value={form[field.name] ?? ""}
                      onChange={handleChange}
                      min={field.type === "number" ? 0 : undefined}
                      required
                    />
                  )}
                </div>
              ))}

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="save-button">
                  {editId ? "Update" : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />

        {Object.keys(resources).map((key) => (
          <Route
            key={key}
            path={`/${key}`}
            element={<ManagementPage type={key} />}
          />
        ))}
      </Routes>
    </BrowserRouter>
  );
}

export default App;
