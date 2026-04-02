import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  activityType: { 
    type: String, 
    enum: ['Missed Medication', 'Missed Meal', 'Missed Reminder', 'Panic Alert', 'Slow Response', 'High Repetition'], 
    required: true 
  },
  description: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  acknowledgedByCaregiver: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model('ActivityLog', activityLogSchema);
