import { Router } from 'express';
import { z } from 'zod';
import { Subject } from '../models/Subject.js';
import { requireAuth } from '../middleware/auth.js';
import { enrichSubject } from '../utils/attendanceCalc.js';

const router = Router();

const createSubjectSchema = z.object({
  subjectName: z.string().trim().min(1, 'Subject name is required.').max(100),
  subjectCode: z.string().trim().min(1, 'Subject code is required.').max(24),
  requiredPercentage: z.coerce.number().min(1).max(100).default(75),
  initialAttended: z.coerce.number().int().min(0).max(500).default(0),
  initialMissed: z.coerce.number().int().min(0).max(500).default(0),
  initialCancelled: z.coerce.number().int().min(0).max(500).default(0),
});

const updateSubjectSchema = z.object({
  subjectName: z.string().trim().min(1, 'Subject name cannot be empty.').max(100).optional(),
  subjectCode: z.string().trim().min(1, 'Subject code cannot be empty.').max(24).optional(),
  requiredPercentage: z.coerce.number().min(1).max(100).optional(),
});

const attendanceSchema = z.object({
  status: z.enum(['attended', 'missed', 'cancelled']),
  date: z
    .string()
    .optional()
    .refine((v) => !v || !Number.isNaN(new Date(v).getTime()), 'Invalid date.'),
  note: z.string().trim().max(160).optional(),
});

router.use(requireAuth);

// GET /api/subjects
router.get('/', async (req, res) => {
  const subjects = await Subject.find({ userId: req.user._id }).sort({ createdAt: -1 });
  res.json({
    subjects: subjects.map((s) => enrichSubject(s, { includeRecords: false })),
  });
});

// POST /api/subjects
router.post('/', async (req, res) => {
  const data = createSubjectSchema.parse(req.body);
  const now = new Date();
  const seedRecords = [];

  for (let i = 0; i < data.initialAttended; i += 1) {
    seedRecords.push({ status: 'attended', date: now, note: 'Initial count' });
  }
  for (let i = 0; i < data.initialMissed; i += 1) {
    seedRecords.push({ status: 'missed', date: now, note: 'Initial count' });
  }
  for (let i = 0; i < data.initialCancelled; i += 1) {
    seedRecords.push({ status: 'cancelled', date: now, note: 'Initial count' });
  }

  const subject = await Subject.create({
    userId: req.user._id,
    subjectName: data.subjectName,
    subjectCode: data.subjectCode.toUpperCase(),
    requiredPercentage: data.requiredPercentage,
    attendanceRecords: seedRecords,
  });

  res.status(201).json({
    subject: enrichSubject(subject, { includeRecords: true }),
  });
});

// GET /api/subjects/:id
router.get('/:id', async (req, res) => {
  const subject = await Subject.findOne({ _id: req.params.id, userId: req.user._id });
  if (!subject) {
    return res.status(404).json({ message: 'Subject not found.' });
  }
  res.json({
    subject: enrichSubject(subject, { includeRecords: true }),
  });
});

// PUT /api/subjects/:id
router.put('/:id', async (req, res) => {
  const data = updateSubjectSchema.parse(req.body);
  const subject = await Subject.findOne({ _id: req.params.id, userId: req.user._id });
  if (!subject) {
    return res.status(404).json({ message: 'Subject not found.' });
  }

  if (data.subjectName !== undefined) subject.subjectName = data.subjectName;
  if (data.subjectCode !== undefined) subject.subjectCode = data.subjectCode.toUpperCase();
  if (data.requiredPercentage !== undefined) subject.requiredPercentage = data.requiredPercentage;

  await subject.save();
  res.json({
    subject: enrichSubject(subject, { includeRecords: true }),
  });
});

// DELETE /api/subjects/:id
router.delete('/:id', async (req, res) => {
  const deleted = await Subject.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!deleted) {
    return res.status(404).json({ message: 'Subject not found.' });
  }
  res.json({ message: 'Subject deleted.', id: deleted._id });
});

// POST /api/subjects/:id/attendance
router.post('/:id/attendance', async (req, res) => {
  const data = attendanceSchema.parse(req.body);
  const subject = await Subject.findOne({ _id: req.params.id, userId: req.user._id });
  if (!subject) {
    return res.status(404).json({ message: 'Subject not found.' });
  }

  const record = {
    status: data.status,
    date: data.date ? new Date(data.date) : new Date(),
    note: data.note || '',
  };

  subject.attendanceRecords.push(record);
  await subject.save();

  const createdRecord = subject.attendanceRecords[subject.attendanceRecords.length - 1];
  res.status(201).json({
    record: createdRecord,
    subject: enrichSubject(subject, { includeRecords: true }),
  });
});

// GET /api/subjects/:id/attendance
router.get('/:id/attendance', async (req, res) => {
  const subject = await Subject.findOne({ _id: req.params.id, userId: req.user._id });
  if (!subject) {
    return res.status(404).json({ message: 'Subject not found.' });
  }
  const records = [...subject.attendanceRecords].sort(
    (a, b) => new Date(b.date) - new Date(a.date) || new Date(b.createdAt) - new Date(a.createdAt)
  );
  res.json({ records });
});

// DELETE /api/subjects/:id/attendance/:recordId
router.delete('/:id/attendance/:recordId', async (req, res) => {
  const subject = await Subject.findOne({ _id: req.params.id, userId: req.user._id });
  if (!subject) {
    return res.status(404).json({ message: 'Subject not found.' });
  }

  const record = subject.attendanceRecords.id(req.params.recordId);
  if (!record) {
    return res.status(404).json({ message: 'Attendance record not found.' });
  }

  record.deleteOne();
  await subject.save();

  res.json({
    message: 'Attendance entry removed.',
    subject: enrichSubject(subject, { includeRecords: true }),
  });
});

export default router;
