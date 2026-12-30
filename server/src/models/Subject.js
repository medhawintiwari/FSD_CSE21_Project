import mongoose from 'mongoose';

const attendanceRecordSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['attended', 'missed', 'cancelled'],
      required: true,
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
    },
    note: {
      type: String,
      trim: true,
      maxlength: 160,
      default: '',
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: false },
  }
);

const subjectSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    subjectName: {
      type: String,
      required: [true, 'Subject name is required'],
      trim: true,
      minlength: 1,
      maxlength: 100,
    },
    subjectCode: {
      type: String,
      required: [true, 'Subject code is required'],
      trim: true,
      uppercase: true,
      minlength: 1,
      maxlength: 24,
    },
    requiredPercentage: {
      type: Number,
      default: 75,
      min: 1,
      max: 100,
    },
    attendanceRecords: {
      type: [attendanceRecordSchema],
      default: [],
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' },
  }
);

subjectSchema.index({ userId: 1, subjectCode: 1 });

export const Subject = mongoose.model('Subject', subjectSchema);
