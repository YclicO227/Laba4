import dayjs from 'dayjs';

const usdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

export function formatSalaryRange(min, max) {
  return `${usdFormatter.format(min)} – ${usdFormatter.format(max)} / mo`;
}

export function formatDate(isoDate) {
  const parsed = dayjs(isoDate);
  return parsed.isValid() ? parsed.format('MMM D, YYYY') : String(isoDate);
}

export function createEl(tag, className = '', text = '') {
  const el = document.createElement(tag);
  if (className) {
    el.className = className;
  }
  if (text !== '') {
    el.textContent = text;
  }
  return el;
}
