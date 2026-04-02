import mongoose from 'mongoose';

const assessmentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  score: { type: Number, required: true },
  maxScore: { type: Number, required: true },
  questions: [{
    questionText: String,
    providedAnswer: String,
    isCorrect: Boolean,
    responseTimeMs: Number
  }],
  repetitionCount: { type: Number, default: 0 },
  riskLevel: { type: String, enum: ['Low Risk', 'Medium Risk', 'High Risk'], default: 'Low Risk' },
}, { timestamps: true });

export default mongoose.model('Assessment', assessmentSchema);
