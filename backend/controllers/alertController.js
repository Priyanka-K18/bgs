import ActivityLog from '../models/ActivityLog.js';
import twilio from 'twilio';
import { io } from '../server.js';
import User from '../models/User.js';

// @desc    Trigger panic or routine missing alert
// @route   POST /api/alerts
// @access  Private
export const triggerAlert = async (req, res) => {
  try {
    const { activityType, description, latitude, longitude } = req.body;

    let fullDescription = description;
    if (latitude && longitude) {
      fullDescription += ` (Location: Lat ${latitude}, Lng ${longitude})`;
    }

    const log = await ActivityLog.create({
      userId: req.user._id,
      activityType: activityType || 'Panic Alert',
      description: fullDescription
    });

    // Mock Twilio / Email Send here
    console.log(`[ALERT DISPATCHED] Type: ${log.activityType}, Desc: ${log.description}`);

    res.status(201).json(log);
  } catch (error) {
    res.status(500).json({ message: 'Server Error: ' + error.message });
  }
};

// @desc    Get recent alerts
// @route   GET /api/alerts
// @access  Private
export const getAlerts = async (req, res) => {
  try {
    let targetUserId = req.user._id;
    if (req.user.role === 'Caregiver' && req.query.elderId) {
      targetUserId = req.query.elderId;
    }

    const alerts = await ActivityLog.find({ userId: targetUserId }).sort({ createdAt: -1 });
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ message: 'Server Error: ' + error.message });
  }
};

// @desc    Trigger emergency alert (SOS & Fall Detection)
// @route   POST /api/alerts/emergency
// @access  Private
export const triggerEmergency = async (req, res) => {
  try {
    const { message, latitude, longitude } = req.body;

    const log = await ActivityLog.create({
      userId: req.user._id,
      activityType: 'Panic Alert',
      description: `EMERGENCY SOS: ${message || 'User requires immediate help.'} ${latitude ? `(Loc: ${latitude}, ${longitude})` : ''}`
    });

    // Notify Caregiver via Socket.io
    io.emit('new-alert', {
      userId: req.user._id,
      activityType: 'Panic Alert',
      description: log.description,
      timestamp: log.createdAt
    });

    // Notify Caregiver via Twilio SMS
    if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_PHONE_NUMBER) {
      if (req.user.caregiverEmail) {
        // Fetch caregiver document to see if they have a saved phone number (for this demo, we'll just send to a verified number in env or mock)
        const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
        await client.messages.create({
           body: `NEUROCARE ALERT: ${req.user.name} triggered an SOS! ${message}`,
           from: process.env.TWILIO_PHONE_NUMBER,
           to: process.env.CAREGIVER_PHONE_NUMBER || '+1234567890' // Sandbox testing
        });
        console.log("Twilio SMS sent successfully.");
      }
    } else {
      console.log("Twilio credentials not found, skipping real SMS.");
    }

    res.status(201).json(log);

    // Simulate Ambulance Dispatch Status (Phase 3 Requirement)
    setTimeout(() => {
        io.emit('dispatch-status', { status: 'Dispatched', message: 'Ambulance is en route.' });
    }, 5000);
    setTimeout(() => {
        io.emit('dispatch-status', { status: 'Arrived', message: 'Ambulance has arrived at patient location.' });
    }, 15000);

  } catch (error) {
    res.status(500).json({ message: 'Server Error: ' + error.message });
  }
};
