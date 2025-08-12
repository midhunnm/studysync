const express = require('express');
const router = express.Router();
const Task = require('../models/Task');

// GET all tasks
router.get('/', async (req, res) => {
  const tasks = await Task.find();
  res.json(tasks);
});

// POST new task
router.post('/', async (req, res) => {
  const { text, dueDate } = req.body;
  const newTask = new Task({ text, dueDate });
  await newTask.save();
  res.json(newTask);
});

// PATCH to toggle done
router.patch('/:id', async (req, res) => {
  const task = await Task.findById(req.params.id);
  task.done = !task.done;
  await task.save();
  res.json(task);
});

module.exports = router;
