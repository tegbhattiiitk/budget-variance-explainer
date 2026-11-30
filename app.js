import { computeAll } from './lib/variance.js';

const el = (id) => document.getElementById(id);

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

async function load() {
  const rows = await fetch('sample-data/budget.json').then((r) => r.json());
  const results = computeAll(rows);

  el('rows').innerHTML = results
    .map((r) => {
      const noteHtml = r.explanation
        ? `<span class="note explained">${escapeHtml(r.explanation)}</span>`
        : r.openQuestion
          ? `<span class="note open">${escapeHtml(r.openQuestion)}</span>`
          : '<span class="note">—</span>';
      return `<tr>
        <td>${escapeHtml(r.costCenter)}</td>
        <td>${escapeHtml(r.month)}</td>
        <td>$${r.budget}</td>
        <td>$${r.actual}</td>
        <td>${r.variance >= 0 ? '+' : ''}$${r.variance}</td>
        <td>${r.percentVariance === null ? 'undefined' : (r.percentVariance * 100).toFixed(1) + '%'}</td>
        <td><span class="pill pill-${r.direction}">${escapeHtml(r.direction.replace('_', ' '))}</span></td>
        <td>${noteHtml}</td>
      </tr>`;
    })
    .join('');
}

load().catch((err) => {
  el('rows').innerHTML = `<tr><td colspan="8">Failed to load: ${escapeHtml(err.message)}</td></tr>`;
});
