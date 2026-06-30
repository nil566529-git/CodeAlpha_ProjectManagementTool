import React from "react";

const initials = (name = "") =>
  name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

const formatDate = (d) =>
  new Date(d).toLocaleDateString(undefined, { month: "short", day: "numeric" });

const TaskCard = ({ task, onClick, onDragStart, dragging }) => {
  return (
    <div
      className={`kanban-card priority-${task.priority} ${dragging ? "dragging" : ""}`}
      draggable
      onDragStart={(e) => onDragStart(e, task)}
      onClick={() => onClick(task)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onClick(task)}
    >
      <p className="kanban-card-title">{task.title}</p>
      <div className="kanban-card-meta">
        <span className={`priority-chip priority-${task.priority}`}>{task.priority}</span>
        {task.assignees?.length > 0 && (
          <div className="kanban-card-avatars">
            {task.assignees.slice(0, 3).map((a) => (
              <div key={a._id} className="avatar" style={{ background: a.avatarColor }} title={a.name}>
                {initials(a.name)}
              </div>
            ))}
          </div>
        )}
      </div>
      {task.dueDate && <p className="kanban-card-due">Due {formatDate(task.dueDate)}</p>}
    </div>
  );
};

export default TaskCard;
