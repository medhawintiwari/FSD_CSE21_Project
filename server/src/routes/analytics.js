import { Router } from 'express';
import { Subject } from '../models/Subject.js';
import { requireAuth } from '../middleware/auth.js';
import {
  buildAttendanceTrend,
  calculateAttendanceStats,
  enrichSubject,
} from '../utils/attendanceCalc.js';

const router = Router();

router.use(requireAuth);

// GET /api/analytics/overview
router.get('/overview', async (req, res) => {
  const subjects = await Subject.find({ userId: req.user._id }).sort({ createdAt: -1 });
  const enriched = subjects.map((s) => enrichSubject(s, { includeRecords: false }));

  let totalAttended = 0;
  let totalMissed = 0;
  let totalCancelled = 0;
  let totalSafeBunks = 0;
  let below75Count = 0;
  let belowRequiredCount = 0;

  for (const s of enriched) {
    totalAttended += s.attended;
    totalMissed += s.missed;
    totalCancelled += s.cancelled;
    totalSafeBunks += s.safeBunks;
    if (s.isBelow75) below75Count += 1;
    if (s.isBelowRequired) belowRequiredCount += 1;
  }

  const overall = calculateAttendanceStats({
    attended: totalAttended,
    missed: totalMissed,
    cancelled: totalCancelled,
    requiredPercentage: req.user.defaultRequiredPercentage || 75,
  });

  const trend = buildAttendanceTrend(subjects);

  // Recent activity across all subjects (last 10)
  const recentActivity = [];
  for (const s of subjects) {
    for (const r of s.attendanceRecords || []) {
      recentActivity.push({
        _id: r._id,
        subjectId: s._id,
        subjectName: s.subjectName,
        subjectCode: s.subjectCode,
        status: r.status,
        date: r.date,
        note: r.note || '',
        createdAt: r.createdAt,
      });
    }
  }
  recentActivity.sort(
    (a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date)
  );

  res.json({
    overview: {
      overallPercentage: overall.percentage,
      hasData: overall.hasData,
      totalSubjects: enriched.length,
      totalConducted: overall.conducted,
      totalAttended,
      totalMissed,
      totalCancelled,
      below75Count,
      belowRequiredCount,
      totalSafeBunks,
      overallStatus: overall.status,
      requiredPercentage: overall.requiredPercentage,
    },
    subjects: enriched,
    trend,
    recentActivity: recentActivity.slice(0, 10),
  });
});

// GET /api/analytics/subjects
router.get('/subjects', async (req, res) => {
  const subjects = await Subject.find({ userId: req.user._id }).sort({ subjectName: 1 });
  const enriched = subjects.map((s) => enrichSubject(s, { includeRecords: false }));

  const comparison = enriched.map((s) => ({
    _id: s._id,
    subjectName: s.subjectName,
    subjectCode: s.subjectCode,
    percentage: s.percentage,
    requiredPercentage: s.requiredPercentage,
    attended: s.attended,
    missed: s.missed,
    cancelled: s.cancelled,
    conducted: s.conducted,
    safeBunks: s.safeBunks,
    classesRequired: s.classesRequired,
    unreachable: s.unreachable,
    status: s.status,
    isBelow75: s.isBelow75,
    isBelowRequired: s.isBelowRequired,
  }));

  const atRisk = enriched
    .filter((s) => s.hasData && (s.isBelowRequired || s.isBelow75 || s.status === 'warning'))
    .sort((a, b) => a.percentage - b.percentage);

  const trend = buildAttendanceTrend(subjects);

  const totals = enriched.reduce(
    (acc, s) => ({
      attended: acc.attended + s.attended,
      missed: acc.missed + s.missed,
      cancelled: acc.cancelled + s.cancelled,
      conducted: acc.conducted + s.conducted,
    }),
    { attended: 0, missed: 0, cancelled: 0, conducted: 0 }
  );

  res.json({
    comparison,
    atRisk,
    trend,
    totals,
  });
});

export default router;
