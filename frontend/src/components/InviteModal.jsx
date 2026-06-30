import React, { useState } from "react";
import api from "../api/client.js";

const InviteModal = ({ project, onClose, onUpdated }) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  const handleSearch = async (e) => {
    const q = e.target.value;
    setQuery(q);
    if (q.trim().length < 2) {
      setResults([]);
      return;
    }
    setSearching(true);
    try {
      const { data } = await api.get(`/auth/users/search?q=${encodeURIComponent(q)}`);
      setResults(data.filter((u) => !project.members.some((m) => m._id === u._id)));
    } finally {
      setSearching(false);
    }
  };

  const handleAdd = async (userId) => {
    const { data } = await api.post(`/projects/${project._id}/members`, { userId });
    onUpdated(data);
    setResults((prev) => prev.filter((u) => u._id !== userId));
  };

  const handleRemove = async (userId) => {
    const { data } = await api.delete(`/projects/${project._id}/members/${userId}`);
    onUpdated(data);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal-title">Invite teammates</h2>

        <div className="field">
          <label htmlFor="invite-search">Search by name or email</label>
          <input id="invite-search" value={query} onChange={handleSearch} placeholder="e.g. priya@company.com" />
        </div>

        {searching && <p style={{ fontSize: "0.8rem", color: "var(--color-ink-soft)" }}>Searching…</p>}

        {results.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem", marginBottom: "1rem" }}>
            {results.map((u) => (
              <div
                key={u._id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "0.4rem 0.6rem",
                  borderRadius: "8px",
                  background: "var(--color-bg-soft)",
                }}
              >
                <span style={{ fontSize: "0.85rem" }}>{u.name} · {u.email}</span>
                <button className="btn btn-ghost" style={{ padding: "0.3rem 0.7rem" }} onClick={() => handleAdd(u._id)}>
                  Add
                </button>
              </div>
            ))}
          </div>
        )}

        <p className="task-modal-section-label">Current members</p>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
          {project.members.map((m) => (
            <div
              key={m._id}
              style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "0.85rem" }}
            >
              <span>
                {m.name} {m._id === project.owner._id && <em style={{ color: "var(--color-ink-soft)" }}>(owner)</em>}
              </span>
              {m._id !== project.owner._id && (
                <button className="danger-link" onClick={() => handleRemove(m._id)}>
                  Remove
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="modal-actions">
          <button className="btn btn-primary" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

export default InviteModal;
