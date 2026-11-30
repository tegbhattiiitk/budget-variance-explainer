// Signed variance = actual - budget for an expense line: spending more
// than planned (positive) is adverse, spending less (negative) is
// favorable. The percentage is undefined when budget is zero, since
// dividing by zero has no meaningful answer - reported as null, never
// Infinity or NaN. The observed number and the explanation are kept as
// two separate fields: an explanation only appears if an owner actually
// supplied one.
export function computeVariance(row) {
  const variance = Number((row.actual - row.budget).toFixed(4));
  const percentVariance = row.budget !== 0 ? Number((variance / row.budget).toFixed(4)) : null;
  const direction = variance > 0 ? 'adverse' : variance < 0 ? 'favorable' : 'on_budget';
  const hasExplanation = Boolean(row.ownerNote && row.ownerNote.trim() !== '');

  return {
    costCenter: row.costCenter,
    month: row.month,
    budget: row.budget,
    actual: row.actual,
    variance,
    percentVariance,
    direction,
    explanation: hasExplanation ? row.ownerNote : null,
    openQuestion: !hasExplanation && direction !== 'on_budget'
      ? 'Cause not yet established - ask the cost-center owner before briefing this further.'
      : null,
  };
}

export function computeAll(rows) {
  return rows.map(computeVariance);
}
