import React, { useState, useEffect } from 'react';
import './AdminDashboard.css';
import axios from 'axios';

const AdminDashboard = () => {
  const weekDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  const [timetable, setTimetable] = useState({});
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [taskInput, setTaskInput] = useState('');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [assignToAll, setAssignToAll] = useState(false);
  const [taskUserId, setTaskUserId] = useState('');
  const [editId, setEditId] = useState(null);
  const [editText, setEditText] = useState('');
  const [editDueDate, setEditDueDate] = useState('');
 const [selectedDay, setSelectedDay] = useState(weekDays[0]); // Default: Monday

  
  const [quotes, setQuotes] = useState([]);
  const [quoteInput, setQuoteInput] = useState('');
  const [editQuoteId, setEditQuoteId] = useState(null);
  const [editQuoteText, setEditQuoteText] = useState('');

  useEffect(() => {
    fetchTimetable();
    fetchTasks();
    fetchQuotes();
    fetchUsers();
  }, []);

  const fetchTimetable = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/timetable');
      const structured = {};
      res.data.forEach(entry => {
        structured[entry.day] = entry.periods;
      });
      setTimetable(structured);
    } catch (err) {
      console.error('Error fetching timetable:', err);
    }
  };

  const fetchTasks = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/tasks');
      setTasks(res.data);
    } catch (err) {
      console.error('Error fetching tasks:', err);
    }
  };

  const fetchQuotes = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/quotes');
      setQuotes(res.data);
    } catch (err) {
      console.error('Error fetching quotes:', err);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/users');
      setUsers(res.data);
    } catch (err) {
      console.error('Error fetching users:', err);
    }
  };

  const handlePeriodChange = (day, index, value) => {
    const updated = [...(timetable[day] || Array(7).fill(''))];
    updated[index] = value;
    setTimetable({ ...timetable, [day]: updated });
  };

  const saveTimetableDay = async (day) => {
    try {
      await axios.put(`http://localhost:5000/api/timetable/${day}`, {
        periods: timetable[day],
      });
      alert(`✅ Timetable saved for ${day}`);
    } catch (err) {
      console.error(`Error saving timetable for ${day}:`, err);
    }
  };

  const addTask = async () => {
    if (!taskInput || !taskDueDate) return;
    try {
      if (assignToAll) {
        await Promise.all(
          users.map(user =>
            axios.post('http://localhost:5000/api/tasks', {
              userId: user._id,
              text: taskInput,
              dueDate: taskDueDate,
            })
          )
        );
        alert('✅ Task assigned to all users');
      } else if (taskUserId) {
        const res = await axios.post('http://localhost:5000/api/tasks', {
          userId: taskUserId,
          text: taskInput,
          dueDate: taskDueDate,
        });
        setTasks([...tasks, res.data]);
      }
      setTaskInput('');
      setTaskDueDate('');
      setTaskUserId('');
      setAssignToAll(false);
      fetchTasks();
    } catch (err) {
      console.error('Error adding task:', err);
    }
  };

  const startEdit = (task) => {
    setEditId(task._id);
    setEditText(task.text);
    setEditDueDate(task.dueDate.split('T')[0]);
  };

  const saveEdit = async () => {
    try {
      await axios.put(`http://localhost:5000/api/tasks/${editId}`, {
        text: editText,
        dueDate: editDueDate,
      });
      setEditId(null);
      setEditText('');
      setEditDueDate('');
      fetchTasks();
    } catch (err) {
      console.error('Error editing task:', err);
    }
  };

  const deleteTask = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/tasks/${id}`);
      setTasks(tasks.filter(t => t._id !== id));
    } catch (err) {
      console.error('Error deleting task:', err);
    }
  };

  const addQuote = async () => {
    if (quoteInput.trim()) {
      try {
        const res = await axios.post('http://localhost:5000/api/quotes', { text: quoteInput });
        setQuotes([...quotes, res.data]);
        setQuoteInput('');
      } catch (err) {
        console.error('Error adding quote:', err);
      }
    }
  };

  const saveQuoteEdit = async () => {
    try {
      const res = await axios.put(`http://localhost:5000/api/quotes/${editQuoteId}`, {
        text: editQuoteText,
      });
      setQuotes(quotes.map(q => (q._id === editQuoteId ? res.data : q)));
      setEditQuoteId(null);
      setEditQuoteText('');
    } catch (err) {
      console.error('Error editing quote:', err);
    }
  };

  const deleteQuote = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/quotes/${id}`);
      setQuotes(quotes.filter(q => q._id !== id));
    } catch (err) {
      console.error('Error deleting quote:', err);
    }
  };

  // ✅ FIX: Use task.done instead of task.completed
  const removeCompletedTasksByUser = async (userId) => {
    const userCompleted = tasks.filter(task => task.userId === userId && task.done);
    await Promise.all(userCompleted.map(task => axios.delete(`http://localhost:5000/api/tasks/${task._id}`)));
    fetchTasks();
  };

  return (
    <div className="admin-dashboard">
      <h1>🛠️ Admin Dashboard</h1>

      // Inside your AdminDashboard component

     

      {/* Timetable Section */}
      <div className="admin-card">
        <h2>📅 Weekly Timetable Editor</h2>

        {/* Day selector buttons */}
        <div className="day-selector">
          {weekDays.map(day => (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              className={selectedDay === day ? "active-day" : ""}
            >
              {day}
            </button>
          ))}
        </div>

        {/* Selected day's timetable */}
        <div className="day-box">
          <h3>{selectedDay}</h3>
          {(timetable[selectedDay] || Array(7).fill('')).map((subject, index) => (
            <div key={index} className="period-row">
              <label>Period {index + 1}:</label>
              <input
                type="text"
                value={subject}
                onChange={e => handlePeriodChange(selectedDay, index, e.target.value)}
              />
            </div>
          ))}
          <button onClick={() => saveTimetableDay(selectedDay)}>💾 Save {selectedDay}</button>
        </div>
      </div>


      {/* Task Manager */}
      <div className="admin-card">
        <h2>✅ Add Tasks</h2>
        <div className="task-input-row">
          {!assignToAll && (
            <input type="text" placeholder="User ID" value={taskUserId} onChange={e => setTaskUserId(e.target.value)} />
          )}
          <input type="text" placeholder="Task Description" value={taskInput} onChange={e => setTaskInput(e.target.value)} />
          <input type="date" value={taskDueDate} onChange={e => setTaskDueDate(e.target.value)} />
          <label>
            <input type="checkbox" checked={assignToAll} onChange={e => setAssignToAll(e.target.checked)} />
            Assign to All
          </label>
          <button onClick={addTask}>Add Task</button>
        </div>
        <ul>
          {tasks.map(task =>
            editId === task._id ? (
              <li key={task._id}>
                <input type="text" value={editText} onChange={e => setEditText(e.target.value)} />
                <input type="date" value={editDueDate} onChange={e => setEditDueDate(e.target.value)} />
                <button onClick={saveEdit}>💾 Save</button>
                <button onClick={() => setEditId(null)}>Cancel</button>
              </li>
            ) : (
              <li key={task._id}>
                <span>{task.text} (User: {task.userId}) — 📅 {new Date(task.dueDate).toLocaleDateString()}</span>
                <button onClick={() => startEdit(task)}>✏️</button>
                <button onClick={() => deleteTask(task._id)}>🗑️</button>
              </li>
            )
          )}
        </ul>
      </div>

      {/* ✅ FIXED: User Progress Section */}
      <div className="admin-card">
        <h2>👥 Users & Progress</h2>
        <ul>
          {users.map(user => {
            const userTasks = tasks.filter(task => task.userId === user._id);
            const completed = userTasks.filter(task => task.done).length;
            return (
              <li key={user._id}>
                <strong>{user.name || user.email || user._id}</strong> — {completed} / {userTasks.length} completed
                <button onClick={() => removeCompletedTasksByUser(user._id)} style={{ marginLeft: '10px' }}>
                  🗑️ Remove Completed
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Quotes */}
      <div className="admin-card">
        <h2>💡 Manage Quotes</h2>
        <input
          type="text"
          value={quoteInput}
          onChange={e => setQuoteInput(e.target.value)}
          placeholder="New quote"
        />
        <button onClick={addQuote}>Add Quote</button>
        <ul>
          {quotes.map(q =>
            editQuoteId === q._id ? (
              <li key={q._id}>
                <input value={editQuoteText} onChange={e => setEditQuoteText(e.target.value)} />
                <button onClick={saveQuoteEdit}>💾 Save</button>
                <button onClick={() => setEditQuoteId(null)}>Cancel</button>
              </li>
            ) : (
              <li key={q._id}>
                \"{q.text}\"
                <button onClick={() => {
                  setEditQuoteId(q._id);
                  setEditQuoteText(q.text);
                }}>✏️</button>
                <button onClick={() => deleteQuote(q._id)}>🗑️</button>
              </li>
            )
          )}
        </ul>
      </div>
    </div>
  );
};

export default AdminDashboard;
