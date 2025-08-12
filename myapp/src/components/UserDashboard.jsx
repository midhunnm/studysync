import React, { useState, useEffect } from 'react';
import './UserDashboard.css';
import axios from 'axios';

const UserDashboard = () => {
  const [selectedDay, setSelectedDay] = useState('Monday');
  const [timetable, setTimetable] = useState({});
  const [tasks, setTasks] = useState([]);
  const [quotes, setQuotes] = useState([]);
  const [currentQuoteIndex, setCurrentQuoteIndex] = useState(0);
  const [time, setTime] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);

  const userId = localStorage.getItem('userId');
  const userName = localStorage.getItem('userName');

  // ---------- Fetch Data ----------
  useEffect(() => {
    fetchTimetable();
    fetchTasks();
    fetchQuotes();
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
      const res = await axios.get(`http://localhost:5000/api/tasks/${userId}`);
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

  // ---------- Toggle Task ----------
  const toggleTask = async (taskId) => {
    try {
      await axios.patch(`http://localhost:5000/api/tasks/${taskId}`);
      fetchTasks();
    } catch (err) {
      console.error('Error updating task:', err);
    }
  };

  // ---------- Pomodoro Timer ----------
  useEffect(() => {
    let interval;
    if (isRunning && time > 0) {
      interval = setInterval(() => setTime(prev => prev - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning, time]);

  const formatTime = (t) => {
    const m = Math.floor(t / 60).toString().padStart(2, '0');
    const s = (t % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const startTimer = () => setIsRunning(true);
  const resetTimer = () => {
    setIsRunning(false);
    setTime(25 * 60);
  };

  // ---------- Quote Rotator ----------
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentQuoteIndex(prev => (prev + 1) % (quotes.length || 1));
    }, 7000);
    return () => clearInterval(interval);
  }, [quotes]);

  const currentQuote = quotes.length > 0 ? quotes[currentQuoteIndex].text : "Keep going, you're doing great!";
  const completedCount = tasks.filter(t => t.done).length;

  // ---------- UI ----------
  return (
    <div className="dashboard-container">
      <h1 className="dashboard-heading">📚 Welcome, {userName || 'Student'}!</h1>

      <div className="dashboard-grid-row">
        {/* Timetable */}
        <div className="dashboard-card">
          <h2>📅 Timetable</h2>
          <div className="toggle-bar">
            {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map(day => (
              <button
                key={day}
                onClick={() => setSelectedDay(day)}
                className={selectedDay === day ? 'active' : ''}
              >
                {day.slice(0, 3)}
              </button>
            ))}
          </div>
          <ul>
            {(timetable[selectedDay] || []).map((subject, index) => (
              <li key={index}>
                <strong>Period {index + 1}:</strong> {subject || '—'}
              </li>
            ))}
          </ul>
        </div>

        {/* Task Manager */}
        <div className="dashboard-card">
          <h2>✅ Task Manager</h2>
          <ul>
            {tasks.map(task => {
              const isOverdue = !task.done && new Date(task.dueDate) < new Date();
              return (
                <li
                  key={task._id}
                  className={`task-item ${isOverdue ? 'overdue' : ''}`}
                  style={{ textDecoration: task.done ? 'line-through' : 'none' }}
                >
                  <input
                    type="checkbox"
                    checked={task.done}
                    onChange={() => toggleTask(task._id)}
                  />
                  <div className="task-details">
                    <span className="task-text">{task.text}</span>
                    <span className="due-date">📅 {new Date(task.dueDate).toLocaleDateString()}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Pomodoro Timer */}
        <div className="dashboard-card">
          <h2>⏱️ Pomodoro Timer</h2>
          <div className="timer-display">{formatTime(time)}</div>
          <button onClick={startTimer} disabled={isRunning}>Start</button>
          <button onClick={resetTimer}>Reset</button>
        </div>
      </div>

      <div className="dashboard-grid-row">
        {/* Quote */}
        <div className="dashboard-card">
          <h2>💡 Motivational Quote</h2>
          <blockquote>{currentQuote}</blockquote>
        </div>

        {/* Progress Tracker */}
        <div className="dashboard-card">
          <h2>📊 Progress Tracker</h2>
          <p>
            You have completed <strong>{completedCount}</strong> of{' '}
            <strong>{tasks.length}</strong> tasks.
          </p>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
