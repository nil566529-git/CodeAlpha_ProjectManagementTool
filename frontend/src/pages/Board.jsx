import React, { useEffect, useState, useRef, useCallback } from "react";
import { useParams } from "react-router-dom";
import { io } from "socket.io-client";
import api from "../api/client.js";
import Sidebar from "../components/Sidebar.jsx";
import TaskCard from "../components/TaskCard.jsx";
import TaskModal from "../components/TaskModal.jsx";
import InviteModal from "../components/InviteModal.jsx";
import "./Board.css";

const SOCKET_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace("/api", "");

const initials = (name = "") =>
  name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

const Board = () => {
  const { id } = useParams();
  const [projects, setProjects] = useState([]);
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTask, setActiveTask] = useState(null);
  const [showInvite, setShowInvite] = useState(false);
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [dragOverColumn, setDragOverColumn] = useState(null);
  const [newCardColumn, setNewCardColumn] = useState(null);
  const [newCardTitle, setNewCardTitle] = useState("");
  const socketRef = useRef(null);

  const loadAll = useCallback(async () => {
    const [projectsRes, projectRes, tasksRes] = await Promise.all([
      api.get("/projects"),
      api.get(`/projects/${id}`),
      api.get(`/tasks/project/${id}`),
    ]);
    setProjects(projectsRes.data);
    setProject(projectRes.data);
    setTasks(tasksRes.data);
  }, [id]);

  useEffect(() => {
    setLoading(true);
    loadAll().finally(() => setLoading(false));
  }, [loadAll]);

  useEffect(() => {
    const socket = io(SOCKET_URL, { transports: ["websocket", "polling"] });
    socketRef.current = socket;
    socket.emit("project:join", id);

    socket.on("task:created", (task) => {
      setTasks((prev) => (prev.some((t) => t._id === task._id) ? prev : [...prev, task]));
    });
    socket.on("task:updated", (task) => {
      setTasks((prev) => prev.map((t) => (t._id === task._id ? task : t)));
    });
    socket.on("task:deleted", ({ taskId }) => {
      setTasks((prev) => prev.filter((t) => t._id !== taskId));
    });

    return () => {
      socket.emit("project:leave", id);
      socket.disconnect();
    };
  }, [id]);

  const handleCreateProject = async (payload) => {
    const { data } = await api.post("/projects", payload);
    setProjects((prev) => [data, ...prev]);
    return data;
  };

  const handleDragStart = (e, task) => {
    setDraggedTaskId(task._id);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDrop = async (column) => {
    setDragOverColumn(null);
    if (!draggedTaskId) return;
    const task = tasks.find((t) => t._id === draggedTaskId);
    if (!task || task.column === column) {
      setDraggedTaskId(null);
      return;
    }

    setTasks((prev) => prev.map((t) => (t._id === draggedTaskId ? { ...t, column } : t)));
    setDraggedTaskId(null);

    try {
      await api.put(`/tasks/${task._id}`, { column });
    } catch {
      loadAll();
    }
  };

  const handleAddCard = async (column) => {
    if (!newCardTitle.trim()) {
      setNewCardColumn(null);
      return;
    }
    const { data } = await api.post(`/tasks/project/${id}`, { title: newCardTitle, column });
    setTasks((prev) => [...prev, data]);
    setNewCardTitle("");
    setNewCardColumn(null);
  };

  const handleTaskUpdated = (updated) => {
    setTasks((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
    setActiveTask(updated);
  };

  const handleTaskDeleted = (taskId) => {
    setTasks((prev) => prev.filter((t) => t._id !== taskId));
  };

  if (loading || !project) {
    return (
      <div className="app-shell">
        <Sidebar projects={projects} onCreateProject={handleCreateProject} />
        <main className="main-area">
          <div style={{ padding: "2rem" }}>Loading board…</div>
        </main>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <Sidebar projects={projects} onCreateProject={handleCreateProject} />
      <main className="main-area">
        <div className="board-topbar">
          <div className="board-title-group">
            <h1>{project.name}</h1>
            <p>{project.description || "No description"}</p>
          </div>
          <div className="board-topbar-actions">
            <div className="member-stack">
              {project.members.slice(0, 5).map((m) => (
                <div key={m._id} className="avatar" style={{ background: m.avatarColor }} title={m.name}>
                  {initials(m.name)}
                </div>
              ))}
            </div>
            <button className="btn btn-ghost" onClick={() => setShowInvite(true)}>
              Invite
            </button>
          </div>
        </div>

        <div className="board-columns">
          {project.columns.map((column) => {
            const columnTasks = tasks
              .filter((t) => t.column === column)
              .sort((a, b) => a.order - b.order);

            return (
              <div
                key={column}
                className={`kanban-column ${dragOverColumn === column ? "drag-over" : ""}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverColumn(column);
                }}
                onDragLeave={() => setDragOverColumn(null)}
                onDrop={() => handleDrop(column)}
              >
                <div className="kanban-column-header">
                  <h3>{column}</h3>
                  <span className="kanban-column-count">{columnTasks.length}</span>
                </div>
                <div className="kanban-card-list">
                  {columnTasks.map((task) => (
                    <TaskCard
                      key={task._id}
                      task={task}
                      onClick={setActiveTask}
                      onDragStart={handleDragStart}
                      dragging={draggedTaskId === task._id}
                    />
                  ))}
                </div>

                {newCardColumn === column ? (
                  <div style={{ padding: "0 0.7rem 0.7rem" }}>
                    <input
                      autoFocus
                      placeholder="Task title…"
                      value={newCardTitle}
                      onChange={(e) => setNewCardTitle(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleAddCard(column)}
                      onBlur={() => handleAddCard(column)}
                      style={{
                        width: "100%",
                        padding: "0.5rem 0.6rem",
                        borderRadius: "8px",
                        border: "1px solid var(--color-border)",
                      }}
                    />
                  </div>
                ) : (
                  <button className="add-card-btn" onClick={() => setNewCardColumn(column)}>
                    + Add a card
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </main>

      {activeTask && (
        <TaskModal
          task={activeTask}
          members={project.members}
          onClose={() => setActiveTask(null)}
          onUpdated={handleTaskUpdated}
          onDeleted={handleTaskDeleted}
        />
      )}

      {showInvite && (
        <InviteModal project={project} onClose={() => setShowInvite(false)} onUpdated={setProject} />
      )}
    </div>
  );
};

export default Board;
