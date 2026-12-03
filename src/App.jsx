import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [tasks, setTasks] = useState(() => {
    try {
      const savedTasks = localStorage.getItem("myTasks");
      return savedTasks ? JSON.parse(savedTasks) : [];
    } catch (error) {
      console.error("Failed to parse tasks from localStorage:", error);
      return [];
    }
  });

  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);

  // Save tasks to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("myTasks", JSON.stringify(tasks));
    } catch (e) {
      console.error("Failed to save tasks to localStorage:", e);
    }
  }, [tasks]);

  // Add or update task
  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedInput = input.trim();

    if (!trimmedInput) {
      setError("Please enter a task!");
      return;
    }

    if (trimmedInput.length > 80) {
      setError("Task cannot exceed 80 characters.");
      return;
    }

    if (editingId) {
      setTasks((prevTasks) =>
        prevTasks.map((task) =>
          task.id === editingId ? { ...task, text: trimmedInput } : task
        )
      );
      setEditingId(null);
    } else {
      const newTask = {
        id: crypto.randomUUID ? crypto.randomUUID() : Date.now(),
        text: trimmedInput,
        completed: false,
        createdAt: new Date().toLocaleDateString(),
      };

      setTasks((prevTasks) => [...prevTasks, newTask]);
      
      // Switch to "All" if user is on "Completed" so they see their newly added task
      if (filter === "Completed") {
        setFilter("All");
      }
    }

    setInput("");
    setError("");
  };

  // Toggle task completion
  const toggleTask = (id) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  // Delete task
  const deleteTask = (id) => {
    setTasks((prevTasks) => prevTasks.filter((task) => task.id !== id));

    if (editingId === id) {
      cancelEdit();
    }
  };

  // Start editing task
  const editTask = (task) => {
    setInput(task.text);
    setEditingId(task.id);
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingId(null);
    setInput("");
    setError("");
  };

  // Clear completed tasks
  const clearCompleted = () => {
    setTasks((prevTasks) => {
      // If the currently edited task is completed and gets cleared, reset edit state
      const editingTask = prevTasks.find((t) => t.id === editingId);
      if (editingTask?.completed) {
        cancelEdit();
      }
      return prevTasks.filter((task) => !task.completed);
    });
  };

  // Filter & search tasks
  const filteredTasks = tasks.filter((task) => {
    const matchesFilter =
      filter === "All" ||
      (filter === "Active" && !task.completed) ||
      (filter === "Completed" && task.completed);

    const matchesSearch = task.text
      .toLowerCase()
      .includes(search.trim().toLowerCase());

    return matchesFilter && matchesSearch;
  });

  // Task statistics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((task) => task.completed).length;
  const activeTasks = totalTasks - completedTasks;
  const progress =
    totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  return (
    <div className="app">
      <div className="dashboard">
        {/* Header */}
        <header className="header">
          <div className="logo">
            <span className="logo-icon">✓</span>
            <h2>TaskFlow</h2>
          </div>
          <span className="header-label">YOUR PRODUCTIVITY SPACE</span>
        </header>

        {/* Welcome Section */}
        <section className="welcome">
          <div>
            <p className="welcome-label">STAY ORGANIZED</p>
            <h1>
              Manage your day,
              <span> your way.</span>
            </h1>
            <p className="welcome-text">
              Plan your tasks, track your progress and get things done.
            </p>
          </div>
          <div className="welcome-icon">✨</div>
        </section>

        {/* Statistics */}
        <section className="stats">
          <div className="stat-card">
            <div className="stat-icon purple">📋</div>
            <div>
              <p>Total Tasks</p>
              <h2>{totalTasks}</h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">⏳</div>
            <div>
              <p>Remaining</p>
              <h2>{activeTasks}</h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">✓</div>
            <div>
              <p>Completed</p>
              <h2>{completedTasks}</h2>
            </div>
          </div>
        </section>

        {/* Progress Section */}
        <section className="progress-section">
          <div className="progress-heading">
            <div>
              <h3>Your Progress</h3>
              <p>Keep going, you're doing great!</p>
            </div>
            <strong>{progress}%</strong>
          </div>

          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </section>

        {/* Add / Edit Task Section */}
        <section className="task-form-section">
          <h3>{editingId ? "Edit Your Task" : "Add a New Task"}</h3>

          <form onSubmit={handleSubmit} className="task-form">
            <input
              type="text"
              placeholder="What needs to be done today?"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                if (error) setError("");
              }}
              maxLength={80}
            />

            <button type="submit">
              {editingId ? "Update Task" : "+ Add Task"}
            </button>

            {editingId && (
              <button
                type="button"
                className="cancel-btn"
                onClick={cancelEdit}
              >
                Cancel
              </button>
            )}
          </form>

          {error && <p className="error-text" style={{ color: "#e53e3e", marginTop: "6px" }}>{error}</p>}
          <small>{input.length}/80 characters</small>
        </section>

        {/* Task List */}
        <section className="tasks-section">
          <div className="tasks-header">
            <div>
              <h3>My Tasks</h3>
              <p>
                You have {activeTasks} {activeTasks === 1 ? "task" : "tasks"} to complete
              </p>
            </div>

            <button
              type="button"
              className="clear-btn"
              onClick={clearCompleted}
              disabled={completedTasks === 0}
            >
              Clear Completed
            </button>
          </div>

          {/* Search */}
          <div className="search-box">
            <span>🔍</span>
            <input
              type="text"
              placeholder="Search your tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Filters */}
          <div className="filter-buttons">
            {[
              { label: "All", count: totalTasks },
              { label: "Active", count: activeTasks },
              { label: "Completed", count: completedTasks },
            ].map(({ label, count }) => (
              <button
                type="button"
                key={label}
                className={filter === label ? "active-filter" : ""}
                onClick={() => setFilter(label)}
              >
                {label} ({count})
              </button>
            ))}
          </div>

          {/* Task Items */}
          <div className="task-list">
            {filteredTasks.length === 0 ? (
              <div className="empty-state">
                <div>📝</div>
                <h3>
                  {search.trim()
                    ? "No matching tasks found"
                    : filter === "Completed"
                    ? "No completed tasks yet"
                    : filter === "Active"
                    ? "No active tasks"
                    : "No tasks yet"}
                </h3>
                <p>
                  {search.trim()
                    ? "Try searching for something else."
                    : "Add a new task above to get started!"}
                </p>
              </div>
            ) : (
              filteredTasks.map((task) => (
                <div
                  className={`task-item ${
                    task.completed ? "completed-task" : ""
                  }`}
                  key={task.id}
                >
                  <button
                    type="button"
                    className={`checkbox ${task.completed ? "checked" : ""}`}
                    onClick={() => toggleTask(task.id)}
                    aria-label={
                      task.completed
                        ? "Mark task as active"
                        : "Mark task as completed"
                    }
                  >
                    {task.completed ? "✓" : ""}
                  </button>

                  <div className="task-content">
                    <h4>{task.text}</h4>
                    <span>Added {task.createdAt}</span>
                  </div>

                  <div className="task-actions">
                    <button
                      type="button"
                      className="edit-btn"
                      onClick={() => editTask(task)}
                      aria-label="Edit task"
                    >
                      ✏️
                    </button>

                    <button
                      type="button"
                      className="delete-btn"
                      onClick={() => deleteTask(task.id)}
                      aria-label="Delete task"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Footer */}
        <footer className="footer">
          <p>Made with ❤️ | TaskFlow</p>
          <span>Stay focused. Get things done.</span>
        </footer>
      </div>
    </div>
  );
}

export default App;