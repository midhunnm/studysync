const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 5000;

// ---------------- DATABASE CONNECTION ----------------
mongoose.connect('mongodb+srv://admin:admin123@cluster0.4oefpaj.mongodb.net/studysync?retryWrites=true&w=majority&appName=Cluster0')
  .then(() => console.log('✅ MongoDB connected to Atlas'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// ---------------- SCHEMAS ----------------
const taskSchema = new mongoose.Schema({
  userId: String,
  text: String,
  dueDate: Date,
  done: { type: Boolean, default: false },
});
const Task = mongoose.model('Task', taskSchema);

const timetableSchema = new mongoose.Schema({
  day: {
    type: String,
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    unique: true,
    required: true
  },
  periods: {
    type: [String],
    default: Array(7).fill('')
  }
});
const Timetable = mongoose.model('Timetable', timetableSchema);

const quoteSchema = new mongoose.Schema({
  text: String
});
const Quote = mongoose.model('Quote', quoteSchema);

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String
});
const User = mongoose.model('User', userSchema);

// ---------------- AUTH ROUTES ----------------
const ADMIN_EMAIL = 'admin@studysync.com';
const ADMIN_PASSWORD = 'admin123';

app.post('/api/auth/signup', async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: 'User already exists' });

    const user = new User({ name, email, password });
    await user.save();

    res.status(201).json({ message: 'Signup successful' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
    return res.json({ role: 'admin' });
  }

  try {
    const user = await User.findOne({ email, password });
    if (!user) return res.status(400).json({ error: 'Invalid credentials' });

    res.json({ role: 'user', userId: user._id, name: user.name });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------------- USERS ROUTES (Admin) ----------------
app.get('/api/users', async (req, res) => {
  try {
    const users = await User.find({}, { password: 0 }); // exclude passwords
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------------- TASK ROUTES ----------------

// Get all tasks (admin only)
app.get('/api/tasks', async (req, res) => {
  try {
    const tasks = await Task.find();
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get tasks for a specific user
app.get('/api/tasks/:userId', async (req, res) => {
  try {
    const tasks = await Task.find({ userId: req.params.userId });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add a task to a specific user
app.post('/api/tasks', async (req, res) => {
  const { userId, text, dueDate } = req.body;
  try {
    const newTask = new Task({ userId, text, dueDate });
    await newTask.save();
    res.status(201).json(newTask);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add task to all users
app.post('/api/tasks/all', async (req, res) => {
  const { text, dueDate } = req.body;
  try {
    const users = await User.find();
    const tasks = users.map(user => ({
      userId: user._id,
      text,
      dueDate,
    }));
    const inserted = await Task.insertMany(tasks);
    res.status(201).json(inserted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Toggle done status
app.patch('/api/tasks/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    task.done = !task.done;
    await task.save();
    res.json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Edit task
app.put('/api/tasks/:id', async (req, res) => {
  const { text, dueDate } = req.body;
  try {
    const updated = await Task.findByIdAndUpdate(
      req.params.id,
      { text, dueDate },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete task
app.delete('/api/tasks/:id', async (req, res) => {
  try {
    await Task.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete all completed tasks for a specific user
app.delete('/api/tasks/completed/:userId', async (req, res) => {
  try {
    const result = await Task.deleteMany({ userId: req.params.userId, done: true });
    res.json({ message: 'Completed tasks removed', count: result.deletedCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------------- TIMETABLE ROUTES ----------------
app.get('/api/timetable', async (req, res) => {
  try {
    const data = await Timetable.find();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/timetable/:day', async (req, res) => {
  const { day } = req.params;
  const { periods } = req.body;
  try {
    const updated = await Timetable.findOneAndUpdate(
      { day },
      { periods },
      { new: true, upsert: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------------- QUOTES ROUTES ----------------
app.post('/api/quotes', async (req, res) => {
  try {
    const { text } = req.body;
    const quote = new Quote({ text });
    await quote.save();
    res.status(201).json(quote);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/quotes', async (req, res) => {
  try {
    const quotes = await Quote.find();
    res.json(quotes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/quotes/:id', async (req, res) => {
  try {
    const updated = await Quote.findByIdAndUpdate(
      req.params.id,
      { text: req.body.text },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/quotes/:id', async (req, res) => {
  try {
    await Quote.findByIdAndDelete(req.params.id);
    res.json({ message: 'Quote deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------------- START SERVER ----------------
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
