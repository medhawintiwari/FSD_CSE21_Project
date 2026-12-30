import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateAttendanceStats,
  buildAttendanceTrend,
} from '../src/utils/attendanceCalc.js';

describe('calculateAttendanceStats', () => {
  it('handles zero conducted classes and ignores cancelled classes', () => {
    const res = calculateAttendanceStats({
      attended: 0,
      missed: 0,
      cancelled: 5,
      requiredPercentage: 75,
    });
    assert.equal(res.conducted, 0);
    assert.equal(res.cancelled, 5);
    assert.equal(res.percentage, 0);
    assert.equal(res.hasData, false);
    assert.equal(res.safeBunks, 0);
    assert.equal(res.classesRequired, 0);
    assert.equal(res.status, 'no_data');
  });

  it('computes exact 75% boundary correctly (3/4)', () => {
    const res = calculateAttendanceStats({
      attended: 3,
      missed: 1,
      cancelled: 2,
      requiredPercentage: 75,
    });
    assert.equal(res.conducted, 4);
    assert.equal(res.percentage, 75);
    assert.equal(res.safeBunks, 0);
    assert.equal(res.classesRequired, 0);
    assert.equal(res.isBelowRequired, false);
    assert.equal(res.status, 'warning');
  });

  it('computes safe bunks accurately above threshold (18/20 @ 75% -> 4 bunks)', () => {
    const res = calculateAttendanceStats({
      attended: 18,
      missed: 2,
      requiredPercentage: 75,
    });
    // floor(18/0.75 - 20) = floor(24 - 20) = 4
    assert.equal(res.percentage, 90);
    assert.equal(res.safeBunks, 4);
    assert.equal(res.classesRequired, 0);
    assert.equal(res.status, 'safe');
  });

  it('computes floating-point sensitive safe bunks accurately (9/10 @ 60% -> 5 bunks)', () => {
    const res = calculateAttendanceStats({
      attended: 9,
      missed: 1,
      requiredPercentage: 60,
    });
    assert.equal(res.safeBunks, 5);
  });

  it('computes classes required accurately below threshold (10/20 @ 75% -> 20 classes)', () => {
    const res = calculateAttendanceStats({
      attended: 10,
      missed: 10,
      requiredPercentage: 75,
    });
    // ceil((0.75*20 - 10) / 0.25) = ceil(5 / 0.25) = 20
    assert.equal(res.percentage, 50);
    assert.equal(res.safeBunks, 0);
    assert.equal(res.classesRequired, 20);
    assert.equal(res.isBelowRequired, true);
    assert.equal(res.status, 'critical');
  });

  it('handles custom required percentage (80%)', () => {
    const res = calculateAttendanceStats({
      attended: 7,
      missed: 3,
      requiredPercentage: 80,
    });
    // ceil((0.8*10 - 7) / 0.2) = ceil(1 / 0.2) = 5 -> (7+5)/(10+5) = 12/15 = 80%
    assert.equal(res.classesRequired, 5);
    assert.equal(res.isBelowRequired, true);
    assert.equal(res.isBelow75, true);
  });

  it('never counts negative safe bunks', () => {
    const res = calculateAttendanceStats({
      attended: 1,
      missed: 9,
      requiredPercentage: 75,
    });
    assert.equal(res.safeBunks, 0);
    // ceil((7.5 - 1)/0.25) = 26 -> 27/36 = 75%
    assert.equal(res.classesRequired, 26);
  });

  it('handles unreachable 100% requirement cleanly', () => {
    const res = calculateAttendanceStats({
      attended: 9,
      missed: 1,
      requiredPercentage: 100,
    });
    assert.equal(res.unreachable, true);
    assert.equal(res.classesRequired, null);
    assert.equal(res.safeBunks, 0);
    assert.equal(res.status, 'critical');
  });

  it('builds chronological trend excluding cancelled records', () => {
    const trend = buildAttendanceTrend([
      {
        attendanceRecords: [
          { status: 'attended', date: '2026-01-02T10:00:00Z' },
          { status: 'cancelled', date: '2026-01-02T12:00:00Z' },
          { status: 'missed', date: '2026-01-01T10:00:00Z' },
        ],
      },
    ]);
    assert.equal(trend.length, 2);
    assert.equal(trend[0].date, '2026-01-01');
    assert.equal(trend[0].cumulativePercentage, 0);
    assert.equal(trend[1].date, '2026-01-02');
    assert.equal(trend[1].conducted, 1);
    assert.equal(trend[1].cumulativePercentage, 50);
  });
});
