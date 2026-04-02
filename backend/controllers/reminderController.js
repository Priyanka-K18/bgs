import Reminder from '../models/Reminder.js';
import ActivityLog from '../models/ActivityLog.js';
import { io } from '../server.js';

export const getReminders = async (req, res) => {
  try {
    let targetUserId = req.user._id;
    if (req.user.role === 'Caregiver' && req.query.elderId) {
      targetUserId = req.query.elderId;
    }

    const reminders = await Reminder.find({ userId: targetUserId }).sort({ scheduledTime: 1 });
    res.json(reminders);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error });
  }
};

export const createReminder = async (req, res) => {
  try {
    const { title, type, scheduledTime, elderId } = req.body;
    let targetUserId = req.user.role === 'Caregiver' ? elderId : req.user._id;

    if (!targetUserId) return res.status(400).json({ message: 'Elder ID required' });

    const reminder = await Reminder.create({
      userId: targetUserId,
      title,
      type,
      scheduledTime
    });

    // Notify elder dashboard real-time that a new alarm was added
    io.emit('new-reminder', reminder);

    res.status(201).json(reminder);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error });
  }
};

export const markTaken = async (req, res) => {
  try {
    const reminder = await Reminder.findById(req.params.id);
    if (!reminder) return res.status(404).json({ message: 'Not found' });

    reminder.isTaken = true;
    await reminder.save();

    await ActivityLog.create({
      userId: req.user._id,
      activityType: 'Reminder Completed',
      description: `User completed: ${reminder.title}`
    });

    io.emit('reminder-completed', reminder);

    res.json(reminder);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error });
  }
};
