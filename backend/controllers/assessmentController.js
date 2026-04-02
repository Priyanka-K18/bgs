import Assessment from '../models/Assessment.js';
import ActivityLog from '../models/ActivityLog.js';

// @desc    Submit new assessment
// @route   POST /api/assessments
// @access  Private (Elder)
export const submitAssessment = async (req, res) => {
  try {
    const { questions, repetitionCount } = req.body;
    
    let score = 0;
    const maxScore = questions.length;
    let slowResponses = 0;

    questions.forEach(q => {
      if (q.isCorrect) score += 1;
      if (q.responseTimeMs > 10000) slowResponses += 1; // Mark slow if > 10 seconds per question
    });

    let riskLevel = 'Low Risk';
    if (score < maxScore * 0.5 || repetitionCount > 3 || slowResponses > 2) {
      riskLevel = 'High Risk';
    } else if (score < maxScore * 0.8 || repetitionCount > 0 || slowResponses > 0) {
      riskLevel = 'Medium Risk';
    }

    const assessment = await Assessment.create({
      userId: req.user._id,
      score,
      maxScore,
      questions,
      repetitionCount,
      riskLevel
    });

    // If High Repetition or Slow response, log it
    if (repetitionCount > 3) {
      await ActivityLog.create({
        userId: req.user._id,
        activityType: 'High Repetition',
        description: `User exhibited high repetition count (${repetitionCount}) during daily assessment.`
      });
    }

    if (slowResponses > 2) {
      await ActivityLog.create({
        userId: req.user._id,
        activityType: 'Slow Response',
        description: `User had ${slowResponses} slow responses during daily assessment.`
      });
    }

    res.status(201).json(assessment);
  } catch (error) {
    res.status(500).json({ message: 'Server Error: ' + error.message });
  }
};

// @desc    Get user's past assessments
// @route   GET /api/assessments
// @access  Private (Elder or Caregiver)
export const getAssessments = async (req, res) => {
  try {
    // If request is from Elder, fetch theirs.
    // If from Caregiver, fetch based on requested elder ID.
    let targetUserId = req.user._id;

    if (req.user.role === 'Caregiver' && req.query.elderId) {
      targetUserId = req.query.elderId;
    }

    const assessments = await Assessment.find({ userId: targetUserId }).sort({ createdAt: 1 });
    res.json(assessments);
  } catch (error) {
    res.status(500).json({ message: 'Server Error: ' + error.message });
  }
};
