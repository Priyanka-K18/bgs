import Location from '../models/Location.js';
import { io } from '../server.js'; // We will export 'io' from server.js shortly

export const updateLocation = async (req, res) => {
  try {
    const { latitude, longitude } = req.body;

    const newLocation = await Location.create({
      userId: req.user._id,
      latitude,
      longitude
    });

    // Emit real-time location update to caregivers listening
    io.emit('location-update', {
      userId: req.user._id,
      latitude,
      longitude,
      timestamp: newLocation.timestamp
    });

    res.status(201).json(newLocation);
  } catch (error) {
    res.status(500).json({ message: 'Server Error: ' + error.message });
  }
};
