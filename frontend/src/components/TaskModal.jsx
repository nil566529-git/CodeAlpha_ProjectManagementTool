import React, { useState } from "react";
import api from "../api/client.js";

const initials = (name = "") =>
  name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

const TaskModal = ({ task, members, onClose, onUpdated, onDeleted }) => {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || "");
  const [priority, setPriority] = useState(task.priority);
  const [dueDate, setDueDate] = useState(task.dueDate ? task.dueDate.slice(0, 10) : "");
  const [assignees, setAssignees] = useState(task.assignees.map((a) => a._id));
  const [commentText, setCommentText] = useState("");
  const [saving, setSaving] = useState(false);

  const toggleAssignee = (id) => {
    setAssignees((prev) => (prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await api.put(`/tasks/${task._id}`, {
        title,
        description,
        priority,
        dueDate: dueDate || null,
        assignees,
      });
      onUpdated(data);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this task? This can't be undone.")) return;
    await api.delete(`/tasks/${task._id}`);
    onDeleted(task._id);
    onClose();
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    const { data } = await api.post(`/tasks/${task._id}/comments`, { text: commentText });
    onUpdated(data);
    setCommentText("");
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card task-modal" onClick={(e) => e.stopPropagation()}>
        <div className="field">
          <label htmlFor="task-title">Title</label>
          <input id="task-title" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>

        <div className="field">
          <label htmlFor="task-desc">Description</label>
          <textarea
            id="task-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add more detail about this task…"
          />
        </div>

        <div className="task-modal-row">
          <div className="field">
            <label htmlFor="task-priority">Priority</label>
            <select id="task-priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="task-due">Due date</label>
            <input
              id="task-due"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>
        </div>

        <p className="task-modal-section-label">Assignees</p>
        <div className="assignee-checklist">
          {members.map((m) => (
            <button
              type="button"
              key={m._id}
              className={`assignee-chip ${assignees.includes(m._id) ? "selected" : ""}`}
              onClick={() => toggleAssignee(m._id)}
            >
              <span className="avatar" style={{ background: m.avatarColor, width: 18, height: 18, fontSize: "0.55rem" }}>
                {initials(m.name)}
              </span>
              {m.name}
            </button>
          ))}
        </div>

        <p className="task-modal-section-label">Comments</p>
        <div className="comment-list">
          {task.comments?.length === 0 && (
            <p style={{ fontSize: "0.8rem", color: "var(--color-ink-soft)" }}>
              No comments yet — start the discussion.
            </p>
          )}
          {task.comments?.map((c) => (
            <div className="comment-item" key={c._id}>
              <span
                className="avatar"
                style={{ background: c.author?.avatarColor, width: 26, height: 26, fontSize: "0.65rem" }}
              >
                {initials(c.author?.name)}
              </span>
              <div className="comment-body">
                <div className="comment-author">{c.author?.name}</div>
                {c.text}
              </div>
            </div>
          ))}
        </div>
        <form className="comment-form" onSubmit={handleComment}>
          <input
            placeholder="Write a comment…"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
          />
          <button type="submit" className="btn btn-ghost">
            Send
          </button>
        </form>

        <div className="modal-actions" style={{ justifyContent: "space-between", marginTop: "1.2rem" }}>
          <button type="button" className="danger-link" onClick={handleDelete}>
            Delete task
          </button>
          <div style={{ display: "flex", gap: "0.6rem" }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="button" className="btn btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskModal;
