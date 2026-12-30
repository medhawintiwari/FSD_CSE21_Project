const EPS = 1e-9;

/**
 * Compute authoritative attendance metrics for a single set of counts.
 * Cancelled classes are strictly excluded from conducted classes.
 */
export function calculateAttendanceStats({
  attended = 0,
  missed = 0,
  cancelled = 0,
  requiredPercentage = 75,
}) {
  const safeAttended = Math.max(0, Math.floor(Number(attended) || 0));
  const safeMissed = Math.max(0, Math.floor(Number(missed) || 0));
  const safeCancelled = Math.max(0, Math.floor(Number(cancelled) || 0));
  const reqPct = Math.min(100, Math.max(1, Number(requiredPercentage) || 75));
  const r = reqPct / 100;

  const conducted = safeAttended + safeMissed;

  if (conducted === 0) {
    return {
      attended: safeAttended,
      missed: safeMissed,
      cancelled: safeCancelled,
      conducted: 0,
      requiredPercentage: reqPct,
      percentage: 0,
      hasData: false,
      safeBunks: 0,
      classesRequired: 0,
      unreachable: false,
      status: 'no_data',
      isBelowRequired: false,
      isBelow75: false,
    };
  }

  const ratio = safeAttended / conducted;
  const percentage = Number((ratio * 100).toFixed(2));
  const isBelowRequired = ratio + EPS < r;
  const isBelow75 = ratio + EPS < 0.75;

  // Maximum Bunks = floor((Attended / r) - Conducted)
  const rawMaxBunks = safeAttended / r - conducted;
  const safeBunks = rawMaxBunks < -EPS ? 0 : Math.max(0, Math.floor(rawMaxBunks + EPS));

  // Required Classes = ceil((r * Conducted - Attended) / (1 - r))
  let classesRequired = 0;
  let unreachable = false;
  if (isBelowRequired) {
    if (r >= 1 - EPS) {
      classesRequired = null;
      unreachable = true;
    } else {
      const numerator = r * conducted - safeAttended;
      const denominator = 1 - r;
      classesRequired = Math.max(0, Math.ceil(numerator / denominator - EPS));
    }
  }

  let status = 'safe';
  if (isBelowRequired) {
    status = 'critical';
  } else if (percentage < reqPct + 5 - EPS) {
    status = 'warning';
  }

  return {
    attended: safeAttended,
    missed: safeMissed,
    cancelled: safeCancelled,
    conducted,
    requiredPercentage: reqPct,
    percentage,
    hasData: true,
    safeBunks,
    classesRequired,
    unreachable,
    status,
    isBelowRequired,
    isBelow75,
  };
}

export function countRecords(records = []) {
  let attended = 0;
  let missed = 0;
  let cancelled = 0;
  for (const rec of records) {
    if (rec.status === 'attended') attended += 1;
    else if (rec.status === 'missed') missed += 1;
    else if (rec.status === 'cancelled') cancelled += 1;
  }
  return { attended, missed, cancelled };
}

export function enrichSubject(subjectDoc, { includeRecords = false } = {}) {
  const obj = typeof subjectDoc.toObject === 'function' ? subjectDoc.toObject() : subjectDoc;
  const records = obj.attendanceRecords || [];
  const counts = countRecords(records);
  const stats = calculateAttendanceStats({
    ...counts,
    requiredPercentage: obj.requiredPercentage,
  });

  const base = {
    _id: obj._id,
    userId: obj.userId,
    subjectName: obj.subjectName,
    subjectCode: obj.subjectCode,
    requiredPercentage: obj.requiredPercentage,
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
    ...stats,
  };

  if (includeRecords) {
    base.attendanceRecords = [...records].sort(
      (a, b) => new Date(b.date) - new Date(a.date) || new Date(b.createdAt) - new Date(a.createdAt)
    );
  } else {
    base.totalRecords = records.length;
  }

  return base;
}

/**
 * Build chronological attendance trend across subjects.
 * Groups records by YYYY-MM-DD and computes daily + cumulative percentage.
 */
export function buildAttendanceTrend(subjects = []) {
  const events = [];
  for (const subject of subjects) {
    for (const rec of subject.attendanceRecords || []) {
      if (rec.status === 'cancelled') continue;
      const d = new Date(rec.date);
      if (Number.isNaN(d.getTime())) continue;
      const dayKey = d.toISOString().slice(0, 10);
      events.push({ dayKey, status: rec.status });
    }
  }

  events.sort((a, b) => a.dayKey.localeCompare(b.dayKey));

  const dailyMap = new Map();
  for (const ev of events) {
    if (!dailyMap.has(ev.dayKey)) {
      dailyMap.set(ev.dayKey, { date: ev.dayKey, attended: 0, missed: 0 });
    }
    const entry = dailyMap.get(ev.dayKey);
    if (ev.status === 'attended') entry.attended += 1;
    else entry.missed += 1;
  }

  let cumAttended = 0;
  let cumConducted = 0;
  const trend = [];
  for (const day of dailyMap.values()) {
    const dayConducted = day.attended + day.missed;
    cumAttended += day.attended;
    cumConducted += dayConducted;
    trend.push({
      date: day.date,
      attended: day.attended,
      missed: day.missed,
      conducted: dayConducted,
      dailyPercentage: Number(((day.attended / dayConducted) * 100).toFixed(2)),
      cumulativePercentage: Number(((cumAttended / cumConducted) * 100).toFixed(2)),
    });
  }

  return trend;
}
