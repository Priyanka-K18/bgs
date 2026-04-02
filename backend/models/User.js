import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phoneNumber: { type: String },
  role: { type: String, enum: ['Elder', 'Caregiver'], default: 'Elder' },
  caregiverEmail: { type: String }, // Used by Elder to link to a Caregiver
  patientEmails: [{ type: String }] // Used by Caregiver to track Elders
}, { timestamps: true });

export default mongoose.model('User', userSchema);
