import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client.js";
import Sidebar from "../components/Sidebar.jsx";
import "./Dashboard.css";

const Dashboard = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadProjects = async () => {
    const { data } = await api.get("/projects");
    setProjects(data);
  };

  useEffect(() => {
    loadProjects().finally(() => setLoading(false));
  }, []);

  const handleCreateProject = async (payload) => {
    const { data } = await api.post("/projects", payload);
    setProjects((prev) => [data, ...prev]);
    return data;
  };

  return (
    <div className="app-shell">
      <Sidebar projects={projects} onCreateProject={handleCreateProject} />
      <main className="main-area">
        {loading ? (
          <div className="dashboard-content">Loading…</div>
        ) : projects.length === 0 ? (
          <div className="dashboard-content">
            <div className="dashboard-empty">
              <div className="pin-illustration">📌</div>
              <h2>No boards pinned yet</h2>
              <p>
                Create a project from the sidebar to set up your first board — invite teammates,
                add columns, and start dragging tasks across.
              </p>
            </div>
          </div>
        ) : (
          <div className="dashboard-content" style={{ alignItems: "flex-start" }}>
            <div className="project-grid">
              {projects.map((p) => (
                <Link key={p._id} to={`/projects/${p._id}`} className="project-tile">
                  <h3>{p.name}</h3>
                  <p>{p.description || "No description yet."}</p>
                  <div className="project-tile-meta">
                    <span>{p.members?.length || 1} member{(p.members?.length || 1) !== 1 ? "s" : ""}</span>
                    <span>{p.columns?.length || 3} columns</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
