import React, { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import "./Shell.css";

const initials = (name = "") =>
  name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

const Sidebar = ({ projects, onCreateProject }) => {
  const { user, logout } = useAuth();
  const { id: activeId } = useParams();
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    try {
      const project = await onCreateProject({ name, description });
      setShowModal(false);
      setName("");
      setDescription("");
      navigate(`/projects/${project._id}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">Boardroom</div>

      <button className="btn btn-primary sidebar-new-btn" onClick={() => setShowModal(true)}>
        + New project
      </button>

      <div className="sidebar-section-label">Your projects</div>
      <div className="sidebar-list">
        {projects.length === 0 && (
          <p style={{ fontSize: "0.82rem", color: "var(--color-ink-soft)", padding: "0 0.5rem" }}>
            No projects yet. Create your first one above.
          </p>
        )}
        {projects.map((p) => (
          <Link
            key={p._id}
            to={`/projects/${p._id}`}
            className={`sidebar-item ${activeId === p._id ? "active" : ""}`}
          >
            {p.name}
          </Link>
        ))}
      </div>

      <div className="sidebar-footer">
        <div className="avatar" style={{ background: user?.avatarColor }}>
          {initials(user?.name)}
        </div>
        <span className="sidebar-user-name">{user?.name}</span>
        <button className="sidebar-logout" onClick={handleLogout}>
          Sign out
        </button>
      </div>

      {showModal && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">New project</h2>
            <form onSubmit={handleCreate}>
              <div className="field">
                <label htmlFor="proj-name">Project name</label>
                <input
                  id="proj-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  autoFocus
                />
              </div>
              <div className="field">
                <label htmlFor="proj-desc">Description (optional)</label>
                <textarea
                  id="proj-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? "Creating…" : "Create project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
