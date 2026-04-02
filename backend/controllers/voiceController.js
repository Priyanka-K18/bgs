import VoiceMessage from '../models/VoiceMessage.js';
import { io } from '../server.js';

export const saveVoiceMessage = async (req, res) => {
  try {
    const { text } = req.body;

    const newMessage = await VoiceMessage.create({
      userId: req.user._id,
      messageText: text
    });

    // Notify Caregiver dashboard in real-time
    io.emit('voice-message', {
      userId: req.user._id,
      messageText: text,
      timestamp: newMessage.timestamp
    });

    res.status(201).json(newMessage);
  } catch (error) {
    res.status(500).json({ message: 'Server Error: ' + error.message });
  }
};
