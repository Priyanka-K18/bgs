import mongoose from 'mongoose';

const reminderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true }, // e.g., "Morning Medicine", "Lunch"
  type: { type: String, enum: ['Medicine', 'Meal', 'Other'], default: 'Medicine' },
  scheduledTime: { type: Date, required: true }, // Exactly when the reminder triggers
  isTaken: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.model('Reminder', reminderSchema);
