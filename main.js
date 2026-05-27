const { Plugin, PluginSettingTab, Setting, Modal, Notice, MarkdownView, Platform } = require('obsidian');

// tsb-v01025-render-toggle-hardfix
// tsb-v01040-left-date-pill-toggle
// tsb-v01041-left-date-pill-button-ui
// tsb-daily-column-config-v0111
// tsb-daily-syncid-dropdown-v0111
// tsb-daily-column-title-v0111
// tsb-daily-column-date-pill-v0111
// tsb-daily-logical-day-extended-time-v0111
// tsb-daily-background-reuse-v0111
// tsb-daily-compare-settings-editor-v0111
// tsb-daily-column-edit-buttons-v0111
// tsb-daily-v0110-fallback-compatible-v0111
// tsb-task-count-badge-v0112
// tsb-incomplete-child-task-count-v0112
// tsb-recursive-task-count-v0112
// tsb-task-indicator-no-solid-dot-v0112
// tsb-task-count-badge-daily-compatible-v0112
// tsb-task-count-badge-immediate-refresh-v0112
// tsb-task-badge-alignment-v0113
// tsb-task-right-count-hidden-v0113
// tsb-task-title-x-stable-v0113
// tsb-task-badge-fixed-slot-v0113
// tsb-task-badge-center-align-v0113
// tsb-task-badge-mobile-align-v0113
// tsb-task-badge-duration-preserved-v0113
// tsb-daily-header-collapse-v0114
// tsb-daily-column-collapse-toggle-v0114
// tsb-daily-left-column-collapse-v0114
// tsb-daily-right-column-collapse-v0114
// tsb-daily-collapse-body-only-v0114
// tsb-daily-collapse-mobile-safe-v0114
// tsb-daily-collapse-no-row-layout-change-v0114
// tsb-daily-top-header-collapse-v0115
// tsb-daily-top-header-toggle-v0115
// tsb-daily-top-header-body-only-v0115
// tsb-daily-top-header-settings-safe-v0115
// tsb-daily-top-header-edit-buttons-safe-v0115
// tsb-daily-top-header-mobile-safe-v0115
// tsb-daily-top-header-no-row-layout-change-v0115
// tsb-daily-column-header-collapse-retargeted-v0115
// tsb-cross-file-syncid-source-v0116
// tsb-vault-syncid-discovery-v0116
// tsb-source-path-syncid-pair-v0116
// tsb-cross-file-source-dropdown-v0116
// tsb-cross-file-source-resolve-v0116
// tsb-cross-file-duplicate-syncid-safe-v0116
// tsb-cross-file-read-only-v0116
// tsb-cross-file-no-row-layout-change-v0116
// tsb-cross-file-settings-compatible-v0116

const DEFAULT_SETTINGS = {
  preset: 'softBlue',
  showDateBadge: true,
  compact: true,
  groupByDate: false,
  defaultUseToday: true,
  simpleTimeMode: false,
  followTimeMode: false,
  mobilePopupDensityPercent: 90,
  mobilePopupControlHeightPx: 38,
  mobilePopupCardPaddingPx: 7,
  mobileBlockWidthMode: 'wide',
  mobileBlockSideMarginPx: 10,
  // tsb-render-font-size-settings-v01034
  desktopScheduleTitleFontSizePx: 15,
  desktopTaskTextFontSizePx: 14,
  mobileScheduleTitleFontSizePx: 14,
  mobileTaskTextFontSizePx: 13,
  defaultShowHeader: false,
  defaultHeaderTitle: '',
  defaultPlannedMode: false,
  defaultRelativeDateMode: false,
  defaultProductiveBg: 'none',
  defaultUnproductiveBg: 'none',
  // tsb-half-productivity-bg-v01024
  defaultSemiProductiveBg: 'none',
  defaultTaskSortMode: 'manual',
  taskFilterIncomplete: true,
  taskFilterCompleted: true,
  scheduleSnapshots: [],
  customColors: {
    blockBg: '#eef6ff',
    rowBg: '#e7f2ff',
    border: '#cfe3fb',
    dateBg: '#d7eaff',
    dateText: '#3572b0',
    timeBg: '#d7eaff',
    timeText: '#3572b0',
    durationBg: '#edf5ff',
    durationText: '#32689c',
    text: '#2f6fa7'
  }
};

function clampNumber(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function getMobilePopupAppearanceSettings(settings) {
  const densityPercent = clampNumber(settings.mobilePopupDensityPercent, 80, 110, DEFAULT_SETTINGS.mobilePopupDensityPercent);
  const density = densityPercent / 100;
  const densityFactor = density / (DEFAULT_SETTINGS.mobilePopupDensityPercent / 100);
  const controlHeightBase = clampNumber(settings.mobilePopupControlHeightPx, 34, 48, DEFAULT_SETTINGS.mobilePopupControlHeightPx);
  const cardPaddingBase = clampNumber(settings.mobilePopupCardPaddingPx, 4, 12, DEFAULT_SETTINGS.mobilePopupCardPaddingPx);
  const controlHeight = clampNumber(controlHeightBase * densityFactor, 34, 48, DEFAULT_SETTINGS.mobilePopupControlHeightPx);
  const cardPadding = clampNumber(cardPaddingBase * densityFactor, 4, 12, DEFAULT_SETTINGS.mobilePopupCardPaddingPx);
  const gap = Math.max(3, Math.min(10, Math.round(5 * densityFactor)));
  const labelFont = Math.max(0.68, Math.min(0.86, Math.round(72 * densityFactor) / 100));
  return { densityPercent, controlHeight, cardPadding, gap, labelFont };
}

function applyMobilePopupAppearanceVars(el, settings) {
  const appearance = getMobilePopupAppearanceSettings(settings || DEFAULT_SETTINGS);
  el.style.setProperty('--tsb-mobile-density-percent', `${appearance.densityPercent}%`);
  el.style.setProperty('--tsb-mobile-control-h', `${appearance.controlHeight}px`);
  el.style.setProperty('--tsb-mobile-card-pad', `${appearance.cardPadding}px`);
  el.style.setProperty('--tsb-mobile-gap', `${appearance.gap}px`);
  el.style.setProperty('--tsb-mobile-label-font', `${appearance.labelFont}rem`);
}

function normalizeMobileBlockWidthMode(value) {
  return ['standard', 'wide', 'full', 'custom'].includes(value) ? value : DEFAULT_SETTINGS.mobileBlockWidthMode;
}

function getMobileBlockSideMarginPx(settings) {
  return clampNumber(settings.mobileBlockSideMarginPx, 0, 48, DEFAULT_SETTINGS.mobileBlockSideMarginPx);
}

function applyMobileBlockWidthVars(el, settings) {
  const mode = normalizeMobileBlockWidthMode(settings.mobileBlockWidthMode);
  const sideMargin = mode === 'full' ? 4 : getMobileBlockSideMarginPx(settings);
  el.addClass('tsb-mobile-block-width-v01015');
  ['standard', 'wide', 'full', 'custom'].forEach(value => el.toggleClass(`tsb-mobile-width-${value}`, mode === value));
  el.style.setProperty('--tsb-mobile-block-side-margin', `${sideMargin}px`);
}

function getRenderFontSizeSettings(settings) {
  // tsb-render-font-size-settings-v01034
  return {
    desktopScheduleTitleFontSizePx: clampNumber(settings && settings.desktopScheduleTitleFontSizePx, 11, 24, DEFAULT_SETTINGS.desktopScheduleTitleFontSizePx),
    desktopTaskTextFontSizePx: clampNumber(settings && settings.desktopTaskTextFontSizePx, 10, 22, DEFAULT_SETTINGS.desktopTaskTextFontSizePx),
    mobileScheduleTitleFontSizePx: clampNumber(settings && settings.mobileScheduleTitleFontSizePx, 10, 22, DEFAULT_SETTINGS.mobileScheduleTitleFontSizePx),
    mobileTaskTextFontSizePx: clampNumber(settings && settings.mobileTaskTextFontSizePx, 10, 20, DEFAULT_SETTINGS.mobileTaskTextFontSizePx)
  };
}

function applyRenderFontSizeVars(el, settings) {
  // tsb-render-font-size-settings-v01034
  const fontSizes = getRenderFontSizeSettings(settings || DEFAULT_SETTINGS);
  el.style.setProperty('--tsb-desktop-schedule-title-font-size', `${fontSizes.desktopScheduleTitleFontSizePx}px`);
  el.style.setProperty('--tsb-desktop-task-text-font-size', `${fontSizes.desktopTaskTextFontSizePx}px`);
  el.style.setProperty('--tsb-mobile-schedule-title-font-size', `${fontSizes.mobileScheduleTitleFontSizePx}px`);
  el.style.setProperty('--tsb-mobile-task-text-font-size', `${fontSizes.mobileTaskTextFontSizePx}px`);
}

const PRESETS = {
  softBlue: {
    label: 'Soft blue',
    blockBg: '#eef6ff',
    rowBg: '#e7f2ff',
    border: '#cfe3fb',
    dateBg: '#d7eaff',
    dateText: '#3572b0',
    timeBg: '#d7eaff',
    timeText: '#3572b0',
    durationBg: '#edf5ff',
    durationText: '#32689c',
    text: '#2f6fa7'
  },
  orange: {
    label: 'Orange',
    blockBg: '#fff5eb',
    rowBg: '#ffedd9',
    border: '#ffd2a8',
    dateBg: '#ffe0bf',
    dateText: '#b95500',
    timeBg: '#ffe0bf',
    timeText: '#b95500',
    durationBg: '#fff3e6',
    durationText: '#9a4a05',
    text: '#8a4307'
  },
  green: {
    label: 'Green',
    blockBg: '#edf9f1',
    rowBg: '#e2f5e8',
    border: '#c3e7ce',
    dateBg: '#cef0d8',
    dateText: '#247340',
    timeBg: '#cef0d8',
    timeText: '#247340',
    durationBg: '#f1fbf4',
    durationText: '#2d6f43',
    text: '#235f39'
  },
  purple: {
    label: 'Purple',
    blockBg: '#f6f1ff',
    rowBg: '#f0e8ff',
    border: '#dbc9ff',
    dateBg: '#e3d5ff',
    dateText: '#6840a8',
    timeBg: '#e3d5ff',
    timeText: '#6840a8',
    durationBg: '#f7f2ff',
    durationText: '#5a3c8d',
    text: '#56358e'
  },
  sakura: {
    label: 'Sakura',
    blockBg: '#fff1f5',
    rowBg: '#ffe8ef',
    border: '#ffc7d6',
    dateBg: '#ffd5e0',
    dateText: '#b23b62',
    timeBg: '#ffd5e0',
    timeText: '#b23b62',
    durationBg: '#fff5f8',
    durationText: '#9c3658',
    text: '#8d2f50'
  },
  dark: {
    label: 'Dark',
    blockBg: '#141923',
    rowBg: '#1f2835',
    border: '#344257',
    dateBg: '#2d3a4c',
    dateText: '#9fc6ff',
    timeBg: '#2d3a4c',
    timeText: '#9fc6ff',
    durationBg: '#263241',
    durationText: '#b7d3ff',
    text: '#d6e6ff'
  },
  mono: {
    label: 'Mono',
    blockBg: '#f5f5f5',
    rowBg: '#eeeeee',
    border: '#d8d8d8',
    dateBg: '#e0e0e0',
    dateText: '#333333',
    timeBg: '#e0e0e0',
    timeText: '#333333',
    durationBg: '#fafafa',
    durationText: '#444444',
    text: '#333333'
  },
  custom: {
    label: 'Custom'
  }
};

const PRODUCTIVITY_BG_PRESETS = {
  none: { label: 'なし' },
  subtle: { label: '控えめ', bg: 'color-mix(in srgb, var(--tsb-row-bg) 84%, rgba(59, 130, 246, 0.24))', border: 'color-mix(in srgb, var(--tsb-border) 70%, rgba(59, 130, 246, 0.52))' },
  green: { label: '緑', bg: 'color-mix(in srgb, var(--tsb-row-bg) 70%, rgba(34, 197, 94, 0.32))', border: 'rgba(34, 197, 94, 0.52)' },
  blue: { label: '青', bg: 'color-mix(in srgb, var(--tsb-row-bg) 70%, rgba(59, 130, 246, 0.3))', border: 'rgba(59, 130, 246, 0.5)' },
  yellow: { label: '黄', bg: 'color-mix(in srgb, var(--tsb-row-bg) 70%, rgba(234, 179, 8, 0.28))', border: 'rgba(234, 179, 8, 0.48)' }
};

const UNPRODUCTIVE_BG_PRESETS = {
  none: { label: 'なし' },
  subtle: { label: '控えめ', bg: 'color-mix(in srgb, var(--tsb-row-bg) 86%, rgba(100, 116, 139, 0.24))', border: 'color-mix(in srgb, var(--tsb-border) 70%, rgba(100, 116, 139, 0.5))' },
  red: { label: '赤', bg: 'color-mix(in srgb, var(--tsb-row-bg) 72%, rgba(239, 68, 68, 0.28))', border: 'rgba(239, 68, 68, 0.5)' },
  gray: { label: 'グレー', bg: 'color-mix(in srgb, var(--tsb-row-bg) 72%, rgba(100, 116, 139, 0.28))', border: 'rgba(100, 116, 139, 0.5)' },
  purple: { label: '紫', bg: 'color-mix(in srgb, var(--tsb-row-bg) 72%, rgba(168, 85, 247, 0.28))', border: 'rgba(168, 85, 247, 0.48)' }
};

function normalizeProductiveBg(value) {
  return PRODUCTIVITY_BG_PRESETS[value] ? value : 'none';
}

function normalizeUnproductiveBg(value) {
  return UNPRODUCTIVE_BG_PRESETS[value] ? value : 'none';
}

// tsb-half-productivity-bg-v01024
const SEMIPRODUCTIVE_BG_PRESETS = {
  none: { label: 'なし' },
  subtle: { label: '控えめ', bg: 'color-mix(in srgb, var(--tsb-row-bg) 84%, rgba(139, 92, 246, 0.24))', border: 'color-mix(in srgb, var(--tsb-border) 70%, rgba(139, 92, 246, 0.52))' },
  purple: { label: '紫', bg: 'color-mix(in srgb, var(--tsb-row-bg) 70%, rgba(139, 92, 246, 0.3))', border: 'rgba(139, 92, 246, 0.5)' },
  pink: { label: 'ピンク', bg: 'color-mix(in srgb, var(--tsb-row-bg) 70%, rgba(236, 72, 153, 0.3))', border: 'rgba(236, 72, 153, 0.5)' }
};

// tsb-half-productivity-bg-v01024
function normalizeSemiProductiveBg(value) {
  return SEMIPRODUCTIVE_BG_PRESETS[value] ? value : 'none';
}

function pad2(v) {
  return String(v).padStart(2, '0');
}

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function currentTimeHHMM() {
  const d = new Date();
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

function timeParts(value) {
  const t = normalizeTime(value);
  const m = t.match(/^(\d{2,3}):(\d{2})$/);
  return m ? { hour: m[1], minute: m[2] } : { hour: '', minute: '' };
}

function quantizeMinuteToQuarter(minute) {
  const n = Math.max(0, Math.min(59, intFromInput(minute)));
  const choices = [0, 15, 30, 45];
  let best = choices[0];
  let bestDiff = Math.abs(n - best);
  choices.forEach(choice => {
    const diff = Math.abs(n - choice);
    if (diff < bestDiff) {
      best = choice;
      bestDiff = diff;
    }
  });
  return pad2(best);
}

function quantizeTimeToQuarter(value) {
  const t = normalizeTime(value);
  const m = t.match(/^(\d{2,3}):(\d{2})$/);
  if (!m) return '';
  return `${m[1]}:${quantizeMinuteToQuarter(m[2])}`;
}

function combineTimeParts(hour, minute) {
  if (hour === '' || hour == null) return '';
  return `${pad2(hour)}:${pad2(minute || '00')}`;
}

function ensureMinuteOption(select, minute) {
  if (!select || !minute || ['00', '15', '30', '45'].includes(minute)) return;
  const exists = Array.from(select.options || []).some(opt => opt.value === minute);
  if (!exists) select.createEl('option', { value: minute, text: minute });
}

function isMobileLayout(contextEl) {
  if (Platform && (Platform.isMobileApp || Platform.isPhone)) return true;
  if (typeof document !== 'undefined') {
    const body = document.body;
    if (body && (body.hasClass?.('is-mobile') || body.hasClass?.('is-phone') || body.classList?.contains('is-mobile') || body.classList?.contains('is-phone'))) return true;
    const app = document.querySelector('.app-container');
    if (app && (app.classList?.contains('is-mobile') || app.classList?.contains('is-phone'))) return true;
  }
  if (contextEl && typeof contextEl.getBoundingClientRect === 'function') {
    const width = contextEl.getBoundingClientRect().width;
    if (width > 0 && width <= 700) return true;
  }
  return typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(max-width: 700px)').matches;
}

function toIsoDate(input) {
  if (!input) return '';
  const s = String(input).trim();
  let m = s.match(/^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})$/);
  if (m) return `${m[1]}-${pad2(m[2])}-${pad2(m[3])}`;
  m = s.match(/^(\d{2})[-\/](\d{1,2})[-\/](\d{1,2})$/);
  if (m) return `20${m[1]}-${pad2(m[2])}-${pad2(m[3])}`;
  return s;
}

function isValidCalendarDate(input) {
  const iso = toIsoDate(input);
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return false;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return false;
  const check = new Date(Date.UTC(y, mo - 1, d));
  return check.getUTCFullYear() === y && check.getUTCMonth() === mo - 1 && check.getUTCDate() === d;
}

function validIsoDate(input) {
  return isValidCalendarDate(input) ? toIsoDate(input) : '';
}

function isoToLineDate(iso) {
  const s = toIsoDate(iso);
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return '';
  return `${m[1].slice(2)}/${m[2]}/${m[3]}`;
}

function isoToDay(iso) {
  const s = toIsoDate(iso);
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? m[3] : '';
}

function dateToLocalDayNumber(iso) {
  const s = toIsoDate(iso);
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  return Math.floor(new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).getTime() / 86400000);
}

function relativeDateLabel(iso) {
  const target = dateToLocalDayNumber(iso);
  const today = dateToLocalDayNumber(todayISO());
  if (target == null || today == null) return isoToDay(iso);
  const diff = target - today;
  if (diff === 0) return '今日';
  if (diff === 1) return '明日';
  if (diff === -1) return '昨日';
  return diff > 0 ? `+${diff}` : String(diff);
}

function normalizeTime(value) {
  const s = String(value || '').trim();
  if (!s) return '';
  const m = s.match(/^(\d{1,3}):(\d{1,2})$/);
  if (!m) return s;
  const hour = Math.max(0, Math.round(Number(m[1]) || 0));
  const minute = Math.max(0, Math.min(59, Math.round(Number(m[2]) || 0)));
  return `${pad2(hour)}:${pad2(minute)}`;
}

function durationToMinutes(value) {
  const raw = String(value || '').trim().toLowerCase();
  if (!raw) return 0;
  let s = raw.replace(/時間/g, 'h').replace(/分/g, 'min').replace(/ｍ/g, 'm').replace(/　/g, ' ');
  s = s.replace(/\s+/g, '');

  if (/^\d+(?:\.\d+)?$/.test(s)) {
    return Math.max(0, Math.round(parseFloat(s) * 60));
  }

  let total = 0;
  let matched = false;
  const hourMatch = s.match(/(\d+(?:\.\d+)?)h/);
  if (hourMatch) {
    total += Math.round(parseFloat(hourMatch[1]) * 60);
    matched = true;
  }
  const minMatch = s.match(/(\d+(?:\.\d+)?)(?:min|m)$/);
  if (minMatch) {
    total += Math.round(parseFloat(minMatch[1]));
    matched = true;
  }
  return matched ? Math.max(0, total) : 0;
}

function minutesToDuration(totalMinutes) {
  const total = Math.max(0, Math.round(Number(totalMinutes) || 0));
  if (!total) return '';
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h && m) return `${h}h${m}m`;
  if (h) return `${h}h`;
  return `${m}m`;
}

function normalizeDuration(value) {
  return minutesToDuration(durationToMinutes(value));
}

function durationParts(value) {
  const total = durationToMinutes(value);
  return { hours: Math.floor(total / 60), minutes: total % 60 };
}

function addMinutesToTime(time, minutes) {
  const t = normalizeTime(time);
  const m = t.match(/^(\d{2,3}):(\d{2})$/);
  if (!m) return '';
  const start = (Number(m[1]) * 60) + Number(m[2]);
  const end = start + Math.max(0, Math.round(Number(minutes) || 0));
  return `${pad2(Math.floor(end / 60))}:${pad2(end % 60)}`;
}

function timeToMinutes(value) {
  const t = normalizeTime(value);
  const m = t.match(/^(\d{2,3}):(\d{2})$/);
  if (!m) return null;
  return (Number(m[1]) * 60) + Number(m[2]);
}

function diffTimeForwardMinutes(start, end) {
  const s = timeToMinutes(start);
  let e = timeToMinutes(end);
  if (s == null || e == null) return 0;
  while (e < s) e += 24 * 60;
  return e - s;
}

function displayTimeRange(entry) {
  const start = normalizeTime(entry.time || '00:00');
  const durationMinutes = durationToMinutes(entry.duration);
  if (!durationMinutes) return start;
  const end = addMinutesToTime(start, durationMinutes);
  return end ? `${start} ~ ${end}` : start;
}

function minutesToHHMM(totalMinutes) {
  const total = Math.max(0, Math.round(Number(totalMinutes) || 0));
  return `${pad2(Math.floor(total / 60))}:${pad2(total % 60)}`;
}

function escapeTaskText(value) {
  return String(value || '').replace(/[\r\n]/g, ' ').trim();
}

function normalizeTaskBehavior(value) {
  const v = String(value || '').trim().toLowerCase();
  if (['fixed', 'pinned'].includes(v)) return 'fixed';
  if (['hidden', 'hide', 'hidedone'].includes(v)) return 'hidden';
  return 'move';
}

function normalizeTaskPriority(value) {
  const v = String(value || '').trim();
  return ['!!!', '!!', '!'].includes(v) ? v : '';
}

function normalizeTaskSortMode(value) {
  const v = String(value || '').trim();
  return ['manual', 'createdAsc', 'createdDesc', 'kanaAsc', 'kanaDesc', 'priorityAsc', 'priorityDesc'].includes(v) ? v : 'manual';
}

function taskPriorityRank(task) {
  return normalizeTaskPriority(task && task.priority).length;
}

function sortTaskGroupForDisplay(group, sortMode) {
  const mode = normalizeTaskSortMode(sortMode);
  if (mode === 'manual' || mode === 'createdAsc') return group;
  if (mode === 'createdDesc') return group.slice().reverse();
  return group.map((task, index) => ({ task, index })).sort((a, b) => {
    let result = 0;
    if (mode === 'kanaAsc' || mode === 'kanaDesc') {
      result = String(a.task && a.task.text || '').localeCompare(String(b.task && b.task.text || ''), 'ja', { numeric: true, sensitivity: 'base' });
      if (mode === 'kanaDesc') result *= -1;
    } else if (mode === 'priorityAsc' || mode === 'priorityDesc') {
      result = taskPriorityRank(a.task) - taskPriorityRank(b.task);
      if (mode === 'priorityDesc') result *= -1;
    }
    return result || (a.index - b.index);
  }).map(item => item.task);
}

function sortTasksForDisplay(tasks, includeHiddenDone = false, sortMode = 'manual') {
  const list = Array.isArray(tasks) ? tasks.slice() : [];
  const visible = includeHiddenDone ? list : list.filter(t => !(t && t.done && normalizeTaskBehavior(t.behavior) === 'hidden'));
  const mode = normalizeTaskSortMode(sortMode);
  return [
    ...sortTaskGroupForDisplay(visible.filter(t => t && (t.pinned || t.behavior === 'fixed')), mode),
    ...sortTaskGroupForDisplay(visible.filter(t => t && !(t.pinned || t.behavior === 'fixed') && !t.done), mode),
    ...sortTaskGroupForDisplay(visible.filter(t => t && !(t.pinned || t.behavior === 'fixed') && t.done), mode)
  ];
}

function hasRenderableTask(task, includeHiddenDone = false) {
  // tsb-rendered-task-display-restore-v01023
  if (!task) return false;
  const hiddenDone = task.done && normalizeTaskBehavior(task.behavior) === 'hidden';
  if (task.text && (includeHiddenDone || !hiddenDone)) return true;
  return (task.children || []).some(child => hasRenderableTask(child, includeHiddenDone));
}

function sortTasksInPlace(tasks) {
  if (!Array.isArray(tasks)) return [];
  for (let i = 0; i < tasks.length; i++) {
    tasks[i] = normalizeTask(tasks[i]);
    sortTasksInPlace(tasks[i].children);
  }
  return tasks;
}

function normalizeEntry(entry) {
  // tsb-half-productive-v01024
  // tsb-semi-productive-v01024
  let productive = !!(entry && (entry.productive || entry.work));
  let semiProductive = !!(entry && (entry.semiProductive || entry.halfProductive));
  let unproductive = !!(entry && entry.unproductive);

  if (productive && semiProductive) {
    productive = false;
  }
  if (productive && unproductive) {
    unproductive = false;
  }
  if (semiProductive && unproductive) {
    unproductive = false;
  }

  return {
    date: entry && entry.date ? entry.date : '',
    time: entry && entry.time ? entry.time : '',
    duration: entry && entry.duration ? entry.duration : '',
    allDay: !!(entry && entry.allDay),
    priority: entry && entry.priority ? entry.priority : '',
    productive,
    semiProductive,
    halfProductive: semiProductive,
    unproductive,
    content: entry && entry.content ? entry.content : '',
    tasks: ((entry && entry.tasks) || []).map(task => normalizeTask(task))
  };
}

function normalizeTask(task, level = 1) {
  const pinned = !!(task && (task.pinned || task.behavior === 'fixed'));
  return {
    text: escapeTaskText(task && task.text ? task.text : ''),
    done: !!(task && task.done),
    priority: normalizeTaskPriority(task && task.priority),
    pinned,
    behavior: pinned ? 'fixed' : normalizeTaskBehavior(task && task.behavior),
    children: level < 3 && task && Array.isArray(task.children) ? task.children.map(child => normalizeTask(child, level + 1)) : []
  };
}

function cloneEntries(entries) {
  return (entries || []).map(normalizeEntry);
}

function collectTaskCompletionStats(tasks) {
  return (tasks || []).reduce((stats, task) => {
    const normalized = normalizeTask(task);
    if (hasRenderableTask(normalized, false) && normalized.text && !(normalized.done && normalizeTaskBehavior(normalized.behavior) === 'hidden')) {
      stats.total += 1;
      if (normalized.done) stats.done += 1;
    }
    const childStats = collectTaskCompletionStats(normalized.children || []);
    stats.total += childStats.total;
    stats.done += childStats.done;
    return stats;
  }, { total: 0, done: 0 });
}

function countRemainingTasks(tasks) {
  // tsb-render-remaining-task-count-recursive-v01034
  return (tasks || []).reduce((sum, task) => {
    const normalized = normalizeTask(task);
    const visible = hasRenderableTask(normalized, false);
    const selfCount = visible && normalized.text && !normalized.done ? 1 : 0;
    return sum + selfCount + countRemainingTasks(normalized.children || []);
  }, 0);
}

function countIncompleteDescendantTasks(tasks) {
  // tsb-incomplete-child-task-count-v0112
  // tsb-recursive-task-count-v0112
  return (tasks || []).reduce((sum, task) => {
    const normalized = normalizeTask(task);
    const selfCount = normalized.text && !normalized.done ? 1 : 0;
    return sum + selfCount + countIncompleteDescendantTasks(normalized.children || []);
  }, 0);
}

function formatTaskCountBadge(count) {
  return count > 9 ? '9+' : String(count);
}

function getTaskIndicatorLabel(count) {
  return count > 0 ? `未完了タスク ${count}件` : '未完了タスク 0件';
}

function calculateScheduleHeaderTotals(entries) {
  // tsb-render-header-totals-restore-v01032
  // tsb-render-header-productivity-totals-v01032
  // tsb-render-header-actual-time-total-v01032
  // tsb-v01038-header-totals-productivity-fix
  // tsb-render-header-explicit-productive-only-v01038
  // tsb-render-header-explicit-half-productive-only-v01038
  // tsb-render-header-explicit-unproductive-only-v01038
  // tsb-render-header-no-default-productive-v01038
  return (entries || []).reduce((totals, entry) => {
    const e = normalizeEntry(entry);
    if (e.allDay) return totals;
    const minutes = durationToMinutes(e.duration);
    if (!minutes) return totals;
    totals.planned += minutes;
    if (e.productive) totals.productive += minutes;
    else if (e.semiProductive) totals.semiProductive += minutes;
    else if (e.unproductive) totals.unproductive += minutes;
    const taskStats = collectTaskCompletionStats(e.tasks || []);
    if (taskStats.total > 0 && taskStats.done > 0) totals.actual += minutes * (taskStats.done / taskStats.total);
    return totals;
  }, { planned: 0, productive: 0, semiProductive: 0, unproductive: 0, actual: 0 });
}

function pruneEmptyTasks(tasks, level = 1) {
  if (!Array.isArray(tasks)) return [];
  return tasks.map(task => normalizeTask(task, level))
    .map(task => ({ ...task, children: pruneEmptyTasks(task.children, level + 1) }))
    .filter(task => task.text);
}

function getTaskByPath(tasks, path) {
  let list = tasks;
  let task = null;
  for (const rawIndex of path || []) {
    const index = Number(rawIndex);
    if (!Array.isArray(list) || !list[index]) return null;
    task = list[index];
    list = task.children;
  }
  return task;
}

function sameTaskPath(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
  return a.every((value, index) => Number(value) === Number(b[index]));
}

function isTaskPathPrefix(prefix, path) {
  if (!Array.isArray(prefix) || !Array.isArray(path) || prefix.length > path.length) return false;
  return prefix.every((value, index) => Number(value) === Number(path[index]));
}

function taskTreeDepth(task) {
  const children = task && Array.isArray(task.children) ? task.children : [];
  return 1 + children.reduce((max, child) => Math.max(max, taskTreeDepth(child)), 0);
}

function getTaskListByParentPath(tasks, parentPath) {
  let list = tasks;
  for (const rawIndex of parentPath || []) {
    const index = Number(rawIndex);
    const parent = Array.isArray(list) ? list[index] : null;
    if (!parent) return null;
    parent.children = Array.isArray(parent.children) ? parent.children : [];
    list = parent.children;
  }
  return Array.isArray(list) ? list : null;
}

function adjustTaskPathAfterRemoval(sourcePath, targetPath) {
  const next = (targetPath || []).map(Number);
  const sourceParent = (sourcePath || []).slice(0, -1).map(Number);
  const sourceIndex = Number(sourcePath[sourcePath.length - 1]);
  if (next.length > sourceParent.length && sameTaskPath(sourceParent, next.slice(0, sourceParent.length)) && sourceIndex < next[sourceParent.length]) {
    next[sourceParent.length] -= 1;
  }
  return next;
}

function canMoveTaskInTree(tasks, sourcePath, targetPath, position) {
  sourcePath = Array.isArray(sourcePath) ? sourcePath.map(Number) : [];
  targetPath = Array.isArray(targetPath) ? targetPath.map(Number) : [];
  if (!Array.isArray(tasks) || !sourcePath.length || !targetPath.length) return false;
  const source = getTaskByPath(tasks, sourcePath);
  const target = getTaskByPath(tasks, targetPath);
  if (!source || !target || sameTaskPath(sourcePath, targetPath) || isTaskPathPrefix(sourcePath, targetPath)) return false;
  const subtreeDepth = taskTreeDepth(source);
  const targetLevel = targetPath.length;
  const newLevel = position === 'child' ? targetLevel + 1 : targetLevel;
  return newLevel + subtreeDepth - 1 <= 3;
}

function moveTaskInTree(tasks, sourcePath, targetPath, position) {
  // tsb-task-reparent-v01019
  const normalizedPosition = position === 'before' || position === 'after' ? position : 'child';
  if (!canMoveTaskInTree(tasks, sourcePath, targetPath, normalizedPosition)) return false;
  const sourceParentPath = sourcePath.slice(0, -1).map(Number);
  const sourceIndex = Number(sourcePath[sourcePath.length - 1]);
  const sourceList = getTaskListByParentPath(tasks, sourceParentPath);
  if (!sourceList || !sourceList[sourceIndex]) return false;
  const [moved] = sourceList.splice(sourceIndex, 1);
  const adjustedTargetPath = adjustTaskPathAfterRemoval(sourcePath, targetPath);
  if (normalizedPosition === 'child') {
    const target = getTaskByPath(tasks, adjustedTargetPath);
    if (!target) {
      sourceList.splice(sourceIndex, 0, moved);
      return false;
    }
    target.children = Array.isArray(target.children) ? target.children : [];
    target.children.push(moved);
    return true;
  }
  const targetParentPath = adjustedTargetPath.slice(0, -1);
  const targetIndex = Number(adjustedTargetPath[adjustedTargetPath.length - 1]);
  const targetList = getTaskListByParentPath(tasks, targetParentPath);
  if (!targetList) {
    sourceList.splice(sourceIndex, 0, moved);
    return false;
  }
  targetList.splice(normalizedPosition === 'before' ? targetIndex : targetIndex + 1, 0, moved);
  return true;
}

function intFromInput(value) {
  const n = Number(String(value || '').replace(/[^0-9.-]/g, ''));
  return Number.isFinite(n) ? Math.max(0, Math.round(n)) : 0;
}

function parseScheduleLine(line) {
  const raw = String(line || '').trim();
  if (!raw) return null;

  const pipeIndex = raw.indexOf('｜') >= 0 ? raw.indexOf('｜') : raw.indexOf('|');
  if (pipeIndex < 0) return { date: '', time: '', duration: '', priority: '', work: false, content: raw, tasks: [] };

  const left = raw.slice(0, pipeIndex).trim();
  let right = raw.slice(pipeIndex + 1).trim();
  let date = '';
  let time = '';
  let priority = '';
  let productive = false;
  // tsb-half-productive-v01024
  // tsb-semi-productive-v01024
  let semiProductive = false;
  let unproductive = false;
  let allDay = false;

  let m = left.match(/^(\d{2,4}[\/\-]\d{1,2}[\/\-]\d{1,2})\s*[- ]\s*(\d{1,3}:\d{1,2})$/);
  if (m) {
    date = toIsoDate(m[1]);
    time = normalizeTime(m[2]);
  } else {
    m = left.match(/^(\d{2,4}[\/\-]\d{1,2}[\/\-]\d{1,2})$/);
    if (m) {
      date = toIsoDate(m[1]);
      allDay = true;
    } else {
    m = left.match(/^(\d{1,3}:\d{1,2})$/);
    if (m) time = normalizeTime(m[1]);
    else time = left;
    }
  }

  const priorityMatch = right.match(/^(!!!|!!|!)(?:[_\s]+|$)(.*)$/);
  if (priorityMatch) {
    priority = priorityMatch[1];
    right = String(priorityMatch[2] || '').trim();
  }

  const allDayMatch = right.match(/^(allDay|allday|終日)(?:[_\s]+|$)(.*)$/i);
  if (allDayMatch) {
    allDay = true;
    right = String(allDayMatch[2] || '').trim();
  }

  // tsb-half-productive-v01024
  // tsb-semi-productive-v01024
  const kindMatch = right.match(/^(productive|生産|work|仕事|💼|unproductive|非生産|semiproductive|halfproductive|semi-productive|half-productive|半生産)(?:[_\s]+|$)(.*)$/i);
  if (kindMatch) {
    productive = /^(productive|生産|work|仕事|💼)$/i.test(kindMatch[1]);
    semiProductive = /^(semiproductive|halfproductive|semi-productive|half-productive|半生産)$/i.test(kindMatch[1]);
    unproductive = !productive && !semiProductive && /^(unproductive|非生産)$/i.test(kindMatch[1]);
    right = String(kindMatch[2] || '').trim();
  }

  let duration = '';
  const u = right.match(/^(.+?)_(.*)$/);
  if (u) {
    const maybeDuration = normalizeDuration(u[1]);
    if (maybeDuration) {
      duration = maybeDuration;
      right = u[2].trim();
    }
  }

  return normalizeEntry({ date, time, duration, allDay, priority, productive, unproductive, semiProductive, content: right, tasks: [] });
}

function parseBlock(source) {
  // tsb-half-productivity-bg-v01024
  // tsb-left-date-pill-default-visible-v01040
  const meta = { showHeader: false, title: '', preset: '', productiveBg: 'none', unproductiveBg: 'none', semiProductiveBg: 'none', syncId: '', planned: false, relativeDate: false, taskSort: 'manual', showLeftDatePill: true };
  const entries = [];
  let currentEntry = null;
  const taskStack = [];
  String(source || '').split(/\r?\n/).forEach(line => {
    const rawLine = String(line || '');
    const trimmed = rawLine.trim();
    if (!trimmed) return;

    const headerMatch = trimmed.match(/^@(header|showHeader)\s*[:=]\s*(on|off|true|false|1|0|yes|no)$/i);
    if (headerMatch) {
      meta.showHeader = /^(on|true|1|yes)$/i.test(headerMatch[2]);
      return;
    }
    const titleMatch = trimmed.match(/^@title\s*[:=]\s*(.*)$/i);
    if (titleMatch) {
      meta.title = String(titleMatch[1] || '').trim();
      return;
    }
    const presetMatch = trimmed.match(/^@preset\s*[:=]\s*([a-zA-Z0-9_-]+)$/i);
    if (presetMatch) {
      meta.preset = PRESETS[presetMatch[1]] ? presetMatch[1] : '';
      return;
    }
    const productiveBgMatch = trimmed.match(/^@productiveBg\s*[:=]\s*([a-zA-Z0-9_-]+)$/i);
    if (productiveBgMatch) {
      meta.productiveBg = normalizeProductiveBg(productiveBgMatch[1]);
      return;
    }
    // tsb-half-productivity-bg-v01024
    const semiProductiveBgMatch = trimmed.match(/^@(semiProductiveBg|halfProductiveBg)\s*[:=]\s*([a-zA-Z0-9_-]+)$/i);
    if (semiProductiveBgMatch) {
      meta.semiProductiveBg = normalizeSemiProductiveBg(semiProductiveBgMatch[2]);
      return;
    }
    const unproductiveBgMatch = trimmed.match(/^@unproductiveBg\s*[:=]\s*([a-zA-Z0-9_-]+)$/i);
    if (unproductiveBgMatch) {
      meta.unproductiveBg = normalizeUnproductiveBg(unproductiveBgMatch[1]);
      return;
    }
    const syncIdMatch = trimmed.match(/^@(id|syncId)\s*[:=]\s*([a-zA-Z0-9_-]+)$/i);
    if (syncIdMatch) {
      meta.syncId = String(syncIdMatch[2] || '').trim();
      return;
    }
    const plannedMatch = trimmed.match(/^@planned\s*[:=]\s*(on|off|true|false|1|0|yes|no)$/i);
    if (plannedMatch) {
      meta.planned = /^(on|true|1|yes)$/i.test(plannedMatch[1]);
      return;
    }
    const relativeDateMatch = trimmed.match(/^@relativeDate\s*[:=]\s*(on|off|true|false|1|0|yes|no)$/i);
    if (relativeDateMatch) {
      meta.relativeDate = /^(on|true|1|yes)$/i.test(relativeDateMatch[1]);
      return;
    }
    const showLeftDatePillMatch = trimmed.match(/^@(showLeftDatePill|leftDatePill)\s*[:=]\s*(on|off|true|false|1|0|yes|no)$/i);
    if (showLeftDatePillMatch) {
      // tsb-left-date-pill-persist-v01040
      meta.showLeftDatePill = /^(on|true|1|yes)$/i.test(showLeftDatePillMatch[2]);
      return;
    }
    const taskSortMatch = trimmed.match(/^@taskSort\s*[:=]\s*([a-zA-Z]+)$/i);
    if (taskSortMatch) {
      meta.taskSort = normalizeTaskSortMode(taskSortMatch[1]);
      return;
    }

    const taskMatch = rawLine.match(/^(\s+)-\s*\[( |x|X)\]\s*(?:(@fixed|@hide|@hidden|@hideDone)\s+)?(?:(!!!|!!|!)\s+)?(.+)$/);
    if (taskMatch && currentEntry) {
      const indent = String(taskMatch[1] || '').length;
      const level = Math.max(1, Math.min(3, Math.floor(indent / 2)));
      const tag = String(taskMatch[3] || '').toLowerCase();
      const task = normalizeTask({
        text: escapeTaskText(taskMatch[5]),
        done: /x/i.test(taskMatch[2]),
        priority: taskMatch[4],
        pinned: tag === '@fixed',
        behavior: tag === '@fixed' ? 'fixed' : (tag ? 'hidden' : 'move')
      }, level);
      if (level === 1 || !taskStack[level - 2]) {
        currentEntry.tasks = currentEntry.tasks || [];
        currentEntry.tasks.push(task);
      } else {
        const parent = taskStack[level - 2];
        parent.children = parent.children || [];
        parent.children.push(task);
      }
      taskStack[level - 1] = task;
      taskStack.length = level;
      return;
    }

    const parsed = parseScheduleLine(line);
    if (parsed) {
      currentEntry = normalizeEntry(parsed);
      taskStack.length = 0;
      entries.push(currentEntry);
    }
  });
  return { ...meta, entries };
}

function parseSource(source) {
  return parseBlock(source).entries;
}

function cleanMetaValue(value) {
  return String(value || '').replace(/[\r\n]/g, ' ').trim();
}

function taskToLines(task, level = 1) {
  const t = normalizeTask(task, level);
  if (!t.text) return '';
  const box = t.done ? 'x' : ' ';
  const tag = t.pinned || t.behavior === 'fixed' ? '@fixed ' : (t.behavior === 'hidden' ? '@hide ' : '');
  const priority = t.priority ? `${t.priority} ` : '';
  const indent = '  '.repeat(Math.max(1, Math.min(3, level)));
  const lines = [`${indent}- [${box}] ${tag}${priority}${t.text}`];
  (t.children || []).map(child => taskToLines(child, level + 1)).filter(Boolean).forEach(line => lines.push(line));
  return lines.join('\n');
}

function entryToLine(entry) {
  entry = normalizeEntry(entry);
  const date = isoToLineDate(entry.date);
  const time = normalizeTime(entry.time || '');
  const duration = entry.allDay ? '' : normalizeDuration(entry.duration || '');
  const priority = ['!!!', '!!', '!'].includes(String(entry.priority || '').trim()) ? String(entry.priority).trim() : '';
  const productive = !!entry.productive;
  // tsb-half-productive-v01024
  // tsb-semi-productive-v01024
  const semiProductive = !!entry.semiProductive && !productive;
  const unproductive = !!entry.unproductive && !productive && !semiProductive;
  const content = String(entry.content || '').trim();
  if (!entry.allDay && !time && !content && !(entry.tasks || []).length) return '';
  if (entry.allDay && !date && !content && !(entry.tasks || []).length) return '';
  const left = entry.allDay ? (date || isoToLineDate(todayISO())) : (date ? `${date}-${time || '00:00'}` : (time || '00:00'));
  const kind = productive ? 'productive_' : (semiProductive ? 'halfProductive_' : (unproductive ? 'unproductive_' : ''));
  const prefix = `${priority ? `${priority}_` : ''}${entry.allDay ? 'allDay_' : ''}${kind}${duration ? `${duration}_` : ''}`;
  const right = `${prefix}${content || '予定'}`;
  const lines = [`${left}｜${right}`];
  pruneEmptyTasks(entry.tasks || []).map(task => taskToLines(task)).filter(Boolean).forEach(line => lines.push(line));
  return lines.join('\n');
}

function entriesToSource(entries, blockOptions = {}) {
  const lines = [];
  if (blockOptions.showHeader) {
    lines.push('@header=on');
    const title = cleanMetaValue(blockOptions.title);
    if (title) lines.push(`@title=${title}`);
  }
  const syncId = cleanMetaValue(blockOptions.syncId);
  if (syncId) lines.push(`@syncId=${syncId}`);
  const preset = blockOptions.preset && PRESETS[blockOptions.preset] ? blockOptions.preset : '';
  if (preset) lines.push(`@preset=${preset}`);
  const productiveBg = normalizeProductiveBg(blockOptions.productiveBg);
  // tsb-half-productivity-bg-v01024
  const semiProductiveBg = normalizeSemiProductiveBg(blockOptions.semiProductiveBg);
  const unproductiveBg = normalizeUnproductiveBg(blockOptions.unproductiveBg);
  if (productiveBg !== 'none') lines.push(`@productiveBg=${productiveBg}`);
  if (semiProductiveBg !== 'none') lines.push(`@semiProductiveBg=${semiProductiveBg}`);
  if (unproductiveBg !== 'none') lines.push(`@unproductiveBg=${unproductiveBg}`);
  if (blockOptions.planned) lines.push('@planned=true');
  if (blockOptions.relativeDate) lines.push('@relativeDate=true');
  // tsb-left-date-pill-persist-v01040
  if (blockOptions.showLeftDatePill === false) lines.push('@showLeftDatePill=false');
  const taskSort = normalizeTaskSortMode(blockOptions.taskSort);
  if (taskSort !== 'manual') lines.push(`@taskSort=${taskSort}`);
  const body = entries.map(entryToLine).filter(Boolean);
  return [...lines, ...body].join('\n');
}

function buildCodeBlock(entries, blockOptions = {}) {
  const source = entriesToSource(entries, blockOptions);
  return `\`\`\`timeschedule\n${source}\n\`\`\``;
}

function generateSyncId() {
  return `tsb-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function generateSnapshotId() {
  return `snap-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function normalizeScheduleSnapshots(value) {
  return Array.isArray(value) ? value
    .filter(s => s && Array.isArray(s.entries))
    .slice(0, 20)
    .map(s => ({
      snapshotId: cleanMetaValue(s.snapshotId) || generateSnapshotId(),
      savedAt: cleanMetaValue(s.savedAt) || new Date().toISOString(),
      label: cleanMetaValue(s.label) || 'Saved schedule',
      entries: cloneEntries(s.entries),
      options: {
        showHeader: !!(s.options && s.options.showHeader),
        title: cleanMetaValue(s.options && s.options.title),
        preset: s.options && PRESETS[s.options.preset] ? s.options.preset : '',
        productiveBg: normalizeProductiveBg(s.options && s.options.productiveBg),
        // tsb-half-productivity-bg-v01024
        semiProductiveBg: normalizeSemiProductiveBg(s.options && s.options.semiProductiveBg),
        unproductiveBg: normalizeUnproductiveBg(s.options && s.options.unproductiveBg),
        planned: !!(s.options && s.options.planned),
        relativeDate: !!(s.options && s.options.relativeDate),
        showLeftDatePill: !(s.options && s.options.showLeftDatePill === false)
      },
      originalSyncId: cleanMetaValue(s.originalSyncId)
    })) : [];
}

function parseSyncBlock(source) {
  const result = { path: '', id: '' };
  String(source || '').split(/\r?\n/).forEach(line => {
    const m = String(line || '').trim().match(/^(path|id)\s*:\s*(.+)$/i);
    if (!m) return;
    result[m[1].toLowerCase()] = String(m[2] || '').trim();
  });
  return result;
}

function findTimeScheduleBlockById(markdown, syncId) {
  const id = String(syncId || '').trim();
  if (!id) return null;
  const lines = String(markdown || '').split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    if (!/^```timeschedule\s*$/.test(lines[i].trim())) continue;
    const body = [];
    for (let j = i + 1; j < lines.length; j++) {
      if (/^```\s*$/.test(lines[j].trim())) {
        const source = body.join('\n');
        const parsed = parseBlock(source);
        if (parsed.syncId === id) return { source, parsed };
        i = j;
        break;
      }
      body.push(lines[j]);
    }
  }
  return null;
}

function findTimeScheduleBlocksInMarkdown(markdown) {
  const blocks = [];
  const lines = String(markdown || '').split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    if (!/^```timeschedule\s*$/.test(lines[i].trim())) continue;
    const body = [];
    for (let j = i + 1; j < lines.length; j++) {
      if (/^```\s*$/.test(lines[j].trim())) {
        const source = body.join('\n');
        blocks.push({ start: i, end: j, source, parsed: parseBlock(source) });
        i = j;
        break;
      }
      body.push(lines[j]);
    }
  }
  return blocks;
}

function normalizeVaultSourcePath(path) {
  return cleanMetaValue(path).replace(/^\/+/, '');
}

function isVaultMarkdownContentFile(file) {
  const path = normalizeVaultSourcePath(file && file.path);
  if (!path || !/\.md$/i.test(path)) return false;
  if (path === '.obsidian' || path.startsWith('.obsidian/')) return false;
  return !(file && file.stat && file.stat.size && file.stat.size > 2000000);
}

function basenameFromPath(path) {
  return normalizeVaultSourcePath(path).split('/').pop().replace(/\.md$/i, '');
}

function collectSyncIdSourcesFromMarkdown(markdown, sourcePath) {
  // tsb-vault-syncid-discovery-v0116
  const path = normalizeVaultSourcePath(sourcePath);
  const basename = basenameFromPath(path);
  return findTimeScheduleBlocksInMarkdown(markdown)
    .map((block, index) => {
      const parsed = block.parsed || parseBlock(block.source || '');
      const syncId = cleanMetaValue(parsed.syncId);
      if (!syncId) return null;
      const date = (parsed.entries || []).map(entry => validIsoDate(entry && entry.date)).find(Boolean) || '';
      return {
        syncId,
        sourcePath: path,
        sourceBasename: basename,
        title: cleanMetaValue(parsed.title),
        date,
        planned: !!parsed.planned,
        index
      };
    })
    .filter(Boolean);
}

function findTimeScheduleBlocksBySyncId(markdown, syncId, sourcePath) {
  const id = cleanMetaValue(syncId);
  if (!id) return [];
  const path = normalizeVaultSourcePath(sourcePath);
  return findTimeScheduleBlocksInMarkdown(markdown)
    .map((block, index) => ({ ...block, index, sourcePath: path, sourceBasename: basenameFromPath(path), parsed: block.parsed || parseBlock(block.source || '') }))
    .filter(block => cleanMetaValue(block.parsed && block.parsed.syncId) === id);
}

function findUniqueTimeScheduleBlockBySyncId(editor, syncId) {
  const id = cleanMetaValue(syncId);
  if (!editor || !id) return null;
  const matches = findAllTimeScheduleBlocks(editor)
    .map(block => ({ ...block, parsed: parseBlock(block.source || '') }))
    .filter(block => block.parsed.syncId === id);
  return matches.length === 1 ? matches[0] : null;
}

function getColors(settings, presetOverride) {
  const preset = presetOverride || settings.preset || 'softBlue';
  if (preset === 'custom') return { ...DEFAULT_SETTINGS.customColors, ...(settings.customColors || {}) };
  return { ...PRESETS.softBlue, ...(PRESETS[preset] || PRESETS.softBlue) };
}

function applyColorVars(el, settings, presetOverride) {
  const c = getColors(settings, presetOverride);
  el.style.setProperty('--tsb-block-bg', c.blockBg);
  el.style.setProperty('--tsb-row-bg', c.rowBg);
  el.style.setProperty('--tsb-border', c.border);
  el.style.setProperty('--tsb-date-bg', c.dateBg);
  el.style.setProperty('--tsb-date-text', c.dateText);
  el.style.setProperty('--tsb-time-bg', c.timeBg);
  el.style.setProperty('--tsb-time-text', c.timeText);
  el.style.setProperty('--tsb-duration-bg', c.durationBg);
  el.style.setProperty('--tsb-duration-text', c.durationText);
  el.style.setProperty('--tsb-text', c.text);
}

function applyProductivityBgVars(el, options = {}) {
  const productiveBg = normalizeProductiveBg(options.productiveBg);
  const unproductiveBg = normalizeUnproductiveBg(options.unproductiveBg);
  // tsb-half-productivity-bg-v01024
  const semiProductiveBg = normalizeSemiProductiveBg(options.semiProductiveBg);
  const productivePreset = PRODUCTIVITY_BG_PRESETS[productiveBg] || PRODUCTIVITY_BG_PRESETS.none;
  const unproductivePreset = UNPRODUCTIVE_BG_PRESETS[unproductiveBg] || UNPRODUCTIVE_BG_PRESETS.none;
  // tsb-half-productivity-bg-v01024
  const semiProductivePreset = SEMIPRODUCTIVE_BG_PRESETS[semiProductiveBg] || SEMIPRODUCTIVE_BG_PRESETS.none;
  el.toggleClass('tsb-productivity-bg-v01020', productiveBg !== 'none');
  el.toggleClass('tsb-unproductive-bg-v01020', unproductiveBg !== 'none');
  // tsb-half-productivity-bg-v01024
  el.toggleClass('tsb-semi-productive-bg-v01024', semiProductiveBg !== 'none');
  if (productivePreset.bg) el.style.setProperty('--tsb-productive-row-bg', productivePreset.bg);
  else el.style.removeProperty('--tsb-productive-row-bg');
  if (productivePreset.border) el.style.setProperty('--tsb-productive-row-border', productivePreset.border);
  else el.style.removeProperty('--tsb-productive-row-border');
  if (unproductivePreset.bg) el.style.setProperty('--tsb-unproductive-row-bg', unproductivePreset.bg);
  else el.style.removeProperty('--tsb-unproductive-row-bg');
  if (unproductivePreset.border) el.style.setProperty('--tsb-unproductive-row-border', unproductivePreset.border);
  else el.style.removeProperty('--tsb-unproductive-row-border');
  // tsb-half-productivity-bg-v01024
  if (semiProductivePreset.bg) el.style.setProperty('--tsb-semi-productive-row-bg', semiProductivePreset.bg);
  else el.style.removeProperty('--tsb-semi-productive-row-bg');
  if (semiProductivePreset.border) el.style.setProperty('--tsb-semi-productive-row-border', semiProductivePreset.border);
  else el.style.removeProperty('--tsb-semi-productive-row-border');
}

function isInteractiveScheduleControl(target) {
  // tsb-safe-row-toggle-v01023
  return !!(target && target.closest && target.closest([
    'input',
    'textarea',
    'select',
    'button',
    'label',
    'a',
    '[contenteditable]',
    '.tsb-task-panel',
    '.tsb-task-editor-row',
    '.tsb-task-editor-list',
    '.tsb-task-editor-controls',
    '.tsb-task-drag-handle',
    '.tsb-row-ops',
    '.tsb-mini-button',
    '.tsb-icon-toggle',
    '.tsb-row-field',
    '.tsb-row-duration-group',
    '.tsb-row-status-group'
  ].join(',')));
}

function isInteractiveTarget(event) {
  return isInteractiveScheduleControl(event && event.target);
}

function isRenderTaskToggleClickShield(target, toggleRoot) {
  // tsb-render-task-toggle-click-shield-v01024
  // tsb-render-delegated-click-shield-v01024
  // tsb-render-visible-row-tap-zone-v01024
  const eventTarget = target && target.nodeType === 3 ? target.parentElement : target;
  if (!eventTarget || !eventTarget.closest) return false;

  const ownerToggle = toggleRoot && toggleRoot.closest ? toggleRoot : null;
  const closestToggle = eventTarget.closest('.tsb-render-toggle-owner-v01025, .tsb-render-view-task-toggle-v01024');
  const panel = eventTarget.closest([
    '.tsb-tasks',
    '.tsb-task-children',
    '.tsb-render-toggle-panel-v01025',
    '.tsb-render-view-child-tasks-v01023'
  ].join(','));
  if (panel && closestToggle !== ownerToggle) return true;

  const shield = eventTarget.closest([
    'input',
    'input[type="checkbox"]',
    'textarea',
    'select',
    'button',
    'label',
    'a',
    '[contenteditable]',
    '[role="checkbox"]',
    '.task-list-item-checkbox',
    '.checkbox-container',
    '.tsb-task-checkbox',
    '.tsb-task input[type="checkbox"]',
    '.tsb-task-panel',
    '.tsb-task-editor-row',
    '.tsb-task-editor-list',
    '.tsb-task-editor-controls',
    '.tsb-task-drag-handle',
    '[draggable="true"]',
    '.tsb-row-ops',
    '.tsb-mini-button',
    '.tsb-icon-toggle',
  ].join(','));
  return !!(shield && shield !== ownerToggle);
}

function getRenderDelegatedToggleOwner(target, container) {
  // tsb-render-delegated-task-toggle-v01024
  // tsb-render-toggle-owner-panel-pair-v01025
  const eventTarget = target && target.nodeType === 3 ? target.parentElement : target;
  if (!eventTarget || !eventTarget.closest || !container || !container.contains(eventTarget)) return null;
  const owner = eventTarget.closest('.tsb-render-toggle-owner-v01025');
  if (!owner || !container.contains(owner)) return null;
  return getRenderDelegatedChildPanel(owner) ? owner : null;
}

function getRenderDelegatedChildPanel(owner) {
  // tsb-render-toggle-owner-panel-pair-v01025
  if (!owner || !owner.parentElement) return null;
  const key = owner.getAttribute('data-tsb-render-toggle-key');
  const root = owner.closest && owner.closest('.tsb-schedule');
  if (key && root && root.querySelectorAll) {
    const panels = Array.from(root.querySelectorAll('.tsb-render-toggle-panel-v01025'));
    const pairedPanel = panels.find(panel => panel.getAttribute('data-tsb-render-toggle-panel-key') === key);
    if (pairedPanel) return pairedPanel;
  }
  const panelSelector = '.tsb-render-toggle-panel-v01025, .tsb-render-task-collapse-state-v01024, .tsb-render-view-child-tasks-v01023, .tsb-tasks, .tsb-task-children';
  return Array.from(owner.parentElement.children).find(child => child !== owner && child.matches && child.matches(panelSelector)) || null;
}

function expandRenderedDescendantTaskPanelsV01036(panel, expandedState) {
  // tsb-v01036-render-open-all-descendants
  // tsb-render-open-all-descendants-v01036
  // tsb-render-open-all-nested-tasks-v01036
  // tsb-render-open-all-expanded-state-v01036
  // tsb-render-open-all-checkbox-safe-v01036
  if (!panel || !panel.querySelectorAll) return;
  const removeCollapsedClass = (el) => {
    if (!el) return;
    if (typeof el.removeClass === 'function') el.removeClass('is-collapsed');
    else if (el.classList) el.classList.remove('is-collapsed');
  };
  const panelSelector = '.tsb-render-toggle-panel-v01025, .tsb-render-task-collapse-state-v01024, .tsb-render-view-child-tasks-v01023, .tsb-tasks, .tsb-task-children';
  const panels = [panel].concat(Array.from(panel.querySelectorAll(panelSelector)));
  panels.forEach((childPanel) => {
    if (!childPanel) return;
    removeCollapsedClass(childPanel);
    const panelKey = childPanel.getAttribute && childPanel.getAttribute('data-tsb-render-toggle-panel-key');
    if (panelKey && expandedState && typeof expandedState.set === 'function') expandedState.set(panelKey, true);
  });

  Array.from(panel.querySelectorAll('.tsb-render-toggle-owner-v01025')).forEach((owner) => {
    removeCollapsedClass(owner);
    owner.setAttribute('aria-expanded', 'true');
    const key = owner.getAttribute('data-tsb-render-toggle-key');
    if (key && expandedState && typeof expandedState.set === 'function') expandedState.set(key, true);
    syncRenderTaskToggleButtonsV01026(owner, true);
    syncRenderRowHitButtonsV01029(owner, true);
    syncRenderNestedTaskHitButtonsV01031(owner, true);
  });
}

function toggleRenderDelegatedChildPanel(owner, expandedState) {
  // tsb-render-delegated-collapse-state-v01024
  // tsb-render-toggle-owner-panel-pair-v01025
  // tsb-render-open-all-on-parent-open-v01036
  const panel = getRenderDelegatedChildPanel(owner);
  if (!panel) return false;
  const collapsed = !panel.hasClass('is-collapsed');
  panel.toggleClass('is-collapsed', collapsed);
  owner.toggleClass('is-collapsed', collapsed);
  owner.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
  const key = owner.getAttribute('data-tsb-render-toggle-key');
  if (key && expandedState && typeof expandedState.set === 'function') expandedState.set(key, !collapsed);
  syncRenderTaskToggleButtonsV01026(owner, !collapsed);
  syncRenderRowHitButtonsV01029(owner, !collapsed);
  syncRenderNestedTaskHitButtonsV01031(owner, !collapsed);
  if (!collapsed) expandRenderedDescendantTaskPanelsV01036(panel, expandedState);
  return true;
}

function updateRenderTaskToggleButtonV01026(button, expanded) {
  // tsb-render-task-toggle-button-state-v01026
  if (!button) return;
  button.setAttribute('aria-expanded', expanded ? 'true' : 'false');
  button.setText(expanded ? '子タスク ▼' : '子タスク ▶');
}

function syncRenderTaskToggleButtonsV01026(owner, expanded) {
  // tsb-render-task-toggle-button-state-v01026
  const key = owner && owner.getAttribute && owner.getAttribute('data-tsb-render-toggle-key');
  const root = owner && owner.closest && owner.closest('.tsb-schedule');
  if (!key || !root || !root.querySelectorAll) return;
  Array.from(root.querySelectorAll('.tsb-render-task-toggle-button-v01026')).forEach((button) => {
    if (button.getAttribute('data-tsb-render-toggle-key') === key) updateRenderTaskToggleButtonV01026(button, expanded);
  });
}

function updateRenderRowHitButtonV01029(button, expanded) {
  // tsb-render-row-hit-button-state-v01029
  if (!button) return;
  button.setAttribute('aria-expanded', expanded ? 'true' : 'false');
}

function syncRenderRowHitButtonsV01029(owner, expanded) {
  // tsb-render-row-hit-button-state-v01029
  const key = owner && owner.getAttribute && owner.getAttribute('data-tsb-render-toggle-key');
  const root = owner && owner.closest && owner.closest('.tsb-schedule');
  if (!key || !root || !root.querySelectorAll) return;
  Array.from(root.querySelectorAll('.tsb-render-row-hit-button-v01029')).forEach((button) => {
    if (button.getAttribute('data-tsb-render-toggle-key') === key) updateRenderRowHitButtonV01029(button, expanded);
  });
}

function updateRenderNestedTaskHitButtonV01031(button, expanded) {
  // tsb-render-nested-task-hit-button-state-v01031
  if (!button) return;
  button.setAttribute('aria-expanded', expanded ? 'true' : 'false');
}

function syncRenderNestedTaskHitButtonsV01031(owner, expanded) {
  // tsb-render-nested-task-hit-button-state-v01031
  const key = owner && owner.getAttribute && owner.getAttribute('data-tsb-render-toggle-key');
  const root = owner && owner.closest && owner.closest('.tsb-schedule');
  if (!key || !root || !root.querySelectorAll) return;
  Array.from(root.querySelectorAll('.tsb-render-nested-task-hit-button-v01031')).forEach((button) => {
    if (button.getAttribute('data-tsb-render-toggle-key') === key) updateRenderNestedTaskHitButtonV01031(button, expanded);
  });
}

function createRenderTaskToggleButtonV01026(parentEl, owner, expandedState, expanded, options = {}) {
  // tsb-v01026-render-explicit-task-button
  // tsb-render-task-toggle-button-direct-v01026
  // tsb-render-task-toggle-button-hidden-v01030
  if (!parentEl || !owner) return null;
  const toggleFn = typeof options.toggleFn === 'function' ? options.toggleFn : () => toggleRenderDelegatedChildPanel(owner, expandedState);
  const key = owner.getAttribute('data-tsb-render-toggle-key') || '';
  const button = parentEl.createEl('button', {
    cls: 'tsb-render-task-toggle-button-v01026 tsb-render-task-toggle-button-direct-v01026 tsb-v01026-render-explicit-task-button tsb-render-task-toggle-button-hidden-v01030'
  });
  button.setAttribute('type', 'button');
  button.setAttribute('data-tsb-render-toggle-key', key);
  button.setAttribute('aria-label', '子タスクを開閉');
  updateRenderTaskToggleButtonV01026(button, expanded);

  let lastPointerToggleTime = 0;
  const consume = (event) => {
    if (!event) return;
    if (typeof event.preventDefault === 'function') event.preventDefault();
    if (typeof event.stopPropagation === 'function') event.stopPropagation();
    if (typeof event.stopImmediatePropagation === 'function') event.stopImmediatePropagation();
  };
  const directToggle = (event) => {
    if ((event.type === 'click' || event.type === 'pointerup') && event.button > 0) return;
    const now = Date.now();
    if (event.type === 'click' && lastPointerToggleTime && now - lastPointerToggleTime < 700) {
      consume(event);
      return;
    }
    consume(event);
    if (toggleFn(event) && event.type === 'pointerup') lastPointerToggleTime = now;
  };
  button.addEventListener('pointerup', directToggle);
  button.addEventListener('click', directToggle);
  return button;
}

function createRenderRowHitButtonV01029(parentEl, owner, expandedState, expanded, options = {}) {
  // tsb-v01029-full-row-hit-button
  // tsb-render-row-hit-button-direct-v01029
  // tsb-v01030-row-hit-button-polish
  // tsb-render-row-hit-button-transparent-v01030
  // tsb-render-row-hit-button-no-native-style-v01030
  // tsb-render-row-hit-button-no-white-strip-v01030
  if (!parentEl || !owner) return null;
  const toggleFn = typeof options.toggleFn === 'function' ? options.toggleFn : () => toggleRenderDelegatedChildPanel(owner, expandedState);
  const key = owner.getAttribute('data-tsb-render-toggle-key') || '';
  const button = parentEl.createEl('button', {
    cls: 'tsb-render-row-hit-button-v01029 tsb-render-row-hit-button-direct-v01029 tsb-v01029-full-row-hit-button tsb-render-row-hit-button-transparent-v01030 tsb-render-row-hit-button-no-native-style-v01030 tsb-render-row-hit-button-no-white-strip-v01030'
  });
  button.setAttribute('type', 'button');
  button.setAttribute('data-tsb-render-toggle-key', key);
  button.setAttribute('aria-label', '子タスクを開閉');
  button.setAttribute('tabindex', '-1');
  updateRenderRowHitButtonV01029(button, expanded);

  let lastPointerToggleTime = 0;
  let lastKeyToggleTime = 0;
  const consume = (event) => {
    if (!event) return;
    if (typeof event.preventDefault === 'function') event.preventDefault();
    if (typeof event.stopPropagation === 'function') event.stopPropagation();
    if (typeof event.stopImmediatePropagation === 'function') event.stopImmediatePropagation();
  };
  const directToggle = (event) => {
    if ((event.type === 'click' || event.type === 'pointerup') && event.button > 0) return;
    const now = Date.now();
    if (event.type === 'click' && lastPointerToggleTime && now - lastPointerToggleTime < 700) {
      consume(event);
      return;
    }
    if (event.type === 'click' && lastKeyToggleTime && now - lastKeyToggleTime < 700) {
      consume(event);
      return;
    }
    consume(event);
    if (toggleFn(event) && event.type === 'pointerup') lastPointerToggleTime = now;
  };
  const keyToggle = (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    consume(event);
    if (toggleFn(event)) lastKeyToggleTime = Date.now();
  };
  button.addEventListener('pointerup', directToggle);
  button.addEventListener('click', directToggle);
  button.addEventListener('keydown', keyToggle);
  return button;
}

function createRenderNestedTaskHitButtonV01031(parentEl, owner, expandedState, expanded, options = {}) {
  // tsb-v01031-nested-task-hit-button
  // tsb-render-nested-task-hit-button-direct-v01031
  if (!parentEl || !owner) return null;
  const toggleFn = typeof options.toggleFn === 'function' ? options.toggleFn : () => toggleRenderDelegatedChildPanel(owner, expandedState);
  const key = owner.getAttribute('data-tsb-render-toggle-key') || '';
  const button = parentEl.createEl('button', {
    cls: 'tsb-render-nested-task-hit-button-v01031 tsb-render-nested-task-hit-button-direct-v01031 tsb-v01031-nested-task-hit-button'
  });
  button.setAttribute('type', 'button');
  button.setAttribute('data-tsb-render-toggle-key', key);
  button.setAttribute('aria-label', '子タスクを開閉');
  button.setAttribute('tabindex', '-1');
  updateRenderNestedTaskHitButtonV01031(button, expanded);

  let lastPointerToggleTime = 0;
  let lastKeyToggleTime = 0;
  const consume = (event) => {
    if (!event) return;
    if (typeof event.preventDefault === 'function') event.preventDefault();
    if (typeof event.stopPropagation === 'function') event.stopPropagation();
    if (typeof event.stopImmediatePropagation === 'function') event.stopImmediatePropagation();
  };
  const directToggle = (event) => {
    if ((event.type === 'click' || event.type === 'pointerup') && event.button > 0) return;
    const now = Date.now();
    if (event.type === 'click' && lastPointerToggleTime && now - lastPointerToggleTime < 700) {
      consume(event);
      return;
    }
    if (event.type === 'click' && lastKeyToggleTime && now - lastKeyToggleTime < 700) {
      consume(event);
      return;
    }
    consume(event);
    if (toggleFn(event) && event.type === 'pointerup') lastPointerToggleTime = now;
  };
  const keyToggle = (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    consume(event);
    if (toggleFn(event)) lastKeyToggleTime = Date.now();
  };
  button.addEventListener('pointerup', directToggle);
  button.addEventListener('click', directToggle);
  button.addEventListener('keydown', keyToggle);
  return button;
}

function bindRenderRowProxyToggleV01027(owner, button, options = {}) {
  // tsb-v01027-row-proxy-button-toggle
  // tsb-render-row-proxy-toggle-v01027
  if (!owner || owner._tsbRenderRowProxyToggleV01027) return;
  const expandedState = options.expandedState;
  owner.addClass('tsb-render-row-proxy-toggle-v01027');
  owner._tsbRenderRowProxyToggleV01027 = true;

  let lastPointerToggleTime = 0;
  let lastToggleTime = 0;
  const consume = (event) => {
    if (!event) return;
    if (typeof event.preventDefault === 'function') event.preventDefault();
    if (typeof event.stopPropagation === 'function') event.stopPropagation();
    if (typeof event.stopImmediatePropagation === 'function') event.stopImmediatePropagation();
  };
  const isButtonTarget = (target) => {
    // tsb-render-row-proxy-button-click-v01027
    const eventTarget = target && target.nodeType === 3 ? target.parentElement : target;
    if (!eventTarget || !eventTarget.closest) return false;
    if (button && (eventTarget === button || (button.contains && button.contains(eventTarget)))) return true;
    return !!eventTarget.closest('.tsb-render-task-toggle-button-v01026, .tsb-render-row-hit-button-v01029');
  };
  const shouldSkip = (event) => {
    // tsb-render-row-proxy-click-shield-v01027
    const eventTarget = event && event.target && event.target.nodeType === 3 ? event.target.parentElement : event && event.target;
    if (!eventTarget || (owner.contains && !owner.contains(eventTarget))) return true;
    if (isButtonTarget(eventTarget)) return true;
    return isRenderTaskToggleClickShield(eventTarget, owner);
  };
  const proxyToggle = (event) => {
    if ((event.type === 'click' || event.type === 'pointerup') && event.button > 0) return;
    if (shouldSkip(event)) return;
    const now = Date.now();
    if (event.type === 'click' && lastPointerToggleTime && now - lastPointerToggleTime < 700) {
      consume(event);
      return;
    }
    if (now - lastToggleTime < 80) {
      consume(event);
      return;
    }
    consume(event);
    if (toggleRenderDelegatedChildPanel(owner, expandedState)) {
      if (event.type === 'pointerup') lastPointerToggleTime = now;
      lastToggleTime = now;
    }
  };
  const proxyKeyToggle = (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    if (shouldSkip(event)) return;
    consume(event);
    toggleRenderDelegatedChildPanel(owner, expandedState);
  };
  owner.addEventListener('pointerup', proxyToggle);
  owner.addEventListener('click', proxyToggle);
  owner.addEventListener('keydown', proxyKeyToggle);
}

function bindRenderRowWrapProxyToggleV01028(rowWrap, owner, button, toggleFn, options = {}) {
  // tsb-v01028-rowwrap-proxy-toggle
  if (!rowWrap || !owner || rowWrap._tsbRenderRowWrapProxyToggleV01028) return;
  rowWrap.addClass('tsb-render-rowwrap-proxy-v01028');
  rowWrap.addClass('tsb-render-rowwrap-proxy-direct-v01028');
  rowWrap._tsbRenderRowWrapProxyToggleV01028 = true;

  let lastPointerToggleTime = 0;
  let lastToggleTime = 0;
  const consume = (event) => {
    if (!event) return;
    if (typeof event.preventDefault === 'function') event.preventDefault();
    if (typeof event.stopPropagation === 'function') event.stopPropagation();
    if (typeof event.stopImmediatePropagation === 'function') event.stopImmediatePropagation();
  };
  const isButtonTarget = (target) => {
    const eventTarget = target && target.nodeType === 3 ? target.parentElement : target;
    if (!eventTarget || !eventTarget.closest) return false;
    if (button && (eventTarget === button || (button.contains && button.contains(eventTarget)))) return true;
    return !!eventTarget.closest('.tsb-render-task-toggle-button-v01026, .tsb-render-row-hit-button-v01029');
  };
  const shouldSkip = (event) => {
    // tsb-render-rowwrap-proxy-click-shield-v01028
    const eventTarget = event && event.target && event.target.nodeType === 3 ? event.target.parentElement : event && event.target;
    if (!eventTarget || (rowWrap.contains && !rowWrap.contains(eventTarget))) return true;
    if (isButtonTarget(eventTarget)) return true;
    return isRenderTaskToggleClickShield(eventTarget, owner);
  };
  const proxyToggle = (event) => {
    if ((event.type === 'click' || event.type === 'pointerup') && event.button > 0) return;
    if (shouldSkip(event)) return;
    const now = Date.now();
    if (event.type === 'click' && lastPointerToggleTime && now - lastPointerToggleTime < 700) {
      consume(event);
      return;
    }
    if (now - lastToggleTime < 80) {
      consume(event);
      return;
    }
    consume(event);
    if (toggleFn(event)) {
      if (event.type === 'pointerup') lastPointerToggleTime = now;
      lastToggleTime = now;
    }
  };
  rowWrap.addEventListener('pointerup', proxyToggle, true);
  rowWrap.addEventListener('click', proxyToggle, true);
}

function attachRenderDelegatedTaskToggle(container, expandedState) {
  // tsb-render-delegated-task-toggle-v01024
  // tsb-render-delegated-tap-zone-v01024
  // tsb-render-toggle-capture-v01025
  if (!container) return;
  if (container._tsbRenderDelegatedTaskToggleV01024) {
    const old = container._tsbRenderDelegatedTaskToggleV01024;
    container.removeEventListener('click', old.pointer);
    container.removeEventListener('pointerup', old.pointer);
    container.removeEventListener('keydown', old.key);
    delete container._tsbRenderDelegatedTaskToggleV01024;
  }
  if (container._tsbRenderDelegatedTaskToggleV01025) {
    const old = container._tsbRenderDelegatedTaskToggleV01025;
    container.removeEventListener('click', old.pointer, true);
    container.removeEventListener('pointerup', old.pointer, true);
    container.removeEventListener('keydown', old.key, true);
  }

  let lastPointerToggleTime = 0;
  let lastPointerKey = '';
  let lastToggleTime = 0;
  const consume = (event) => {
    if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
  };
  const pointerHandler = (event) => {
    if ((event.type === 'click' || event.type === 'pointerup') && event.button > 0) return;
    const owner = getRenderDelegatedToggleOwner(event.target, container);
    if (!owner || isRenderTaskToggleClickShield(event.target, owner)) return;
    if (owner._tsbRenderRowProxyToggleV01027) return;
    const key = owner.getAttribute('data-tsb-render-toggle-key') || '';
    const now = Date.now();
    if (event.type === 'click' && key && lastPointerKey === key && lastPointerToggleTime && now - lastPointerToggleTime < 700) {
      consume(event);
      return;
    }
    if (now - lastToggleTime < 80) {
      consume(event);
      return;
    }
    if (!toggleRenderDelegatedChildPanel(owner, expandedState)) return;
    if (event.type === 'pointerup') {
      lastPointerToggleTime = now;
      lastPointerKey = key;
    }
    lastToggleTime = now;
    consume(event);
  };
  const keyHandler = (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const owner = getRenderDelegatedToggleOwner(event.target, container);
    if (!owner || isRenderTaskToggleClickShield(event.target, owner)) return;
    if (owner._tsbRenderRowProxyToggleV01027) return;
    event.preventDefault();
    if (toggleRenderDelegatedChildPanel(owner, expandedState)) consume(event);
  };
  container.addEventListener('click', pointerHandler, true);
  container.addEventListener('pointerup', pointerHandler, true);
  container.addEventListener('keydown', keyHandler, true);
  container._tsbRenderDelegatedTaskToggleV01025 = { pointer: pointerHandler, key: keyHandler };
}

function normalizeDateBadgeWidths(container) {
  if (!container || !container.querySelectorAll) return;
  container.addClass('tsb-fixed-offset-width-v01017');
  const apply = () => {
    const badges = Array.from(container.querySelectorAll('.tsb-date-badge'));
    if (!badges.length) return;
    container.style.removeProperty('--tsb-date-badge-width');
    badges.forEach(badge => badge.style.removeProperty('width'));
    const maxWidth = badges.reduce((max, badge) => Math.max(max, Math.ceil(badge.scrollWidth || badge.offsetWidth || 0)), 34);
    container.style.setProperty('--tsb-date-badge-width', `${Math.min(maxWidth, 72)}px`);
  };
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(apply);
  else setTimeout(apply, 0);
}

function renderSchedule(container, entries, settings, presetOverride, options = {}) {
  container.empty();
  container.addClass('tsb-schedule');
  container.addClass('tsb-render-toggle-loaded-v01025');
  container.addClass('tsb-render-task-toggle-button-loaded-v01026');
  container.addClass('tsb-render-row-proxy-loaded-v01027');
  container.addClass('tsb-render-rowwrap-proxy-loaded-v01028');
  container.addClass('tsb-render-row-hit-button-loaded-v01029');
  container.addClass('tsb-render-row-hit-button-polish-loaded-v01030');
  container.addClass('tsb-render-nested-task-hit-button-loaded-v01031');
  container.addClass('tsb-render-open-all-descendants-v01036');
  container.addClass('tsb-v01033-sp-width-compact-hardening');
  container.addClass('tsb-sp-render-width-contain-v01033');
  container.addClass('tsb-sp-render-no-horizontal-overflow-v01033');
  container.addClass('tsb-v01034-render-compact-counts-font-settings');
  container.addClass('tsb-render-hide-allday-label-v01034');
  container.addClass('tsb-render-marker-align-v01034');
  container.addClass('tsb-task-badge-alignment-v0113');
  container.addClass('tsb-task-title-x-stable-v0113');
  container.addClass('tsb-task-badge-mobile-align-v0113');
  const showLeftDatePill = options.showLeftDatePill !== false;
  // tsb-left-date-pill-render-hide-v01040
  // tsb-left-date-pill-mobile-safe-v01040
  container.toggleClass('tsb-hide-left-date-pill-v01040', !showLeftDatePill);
  const mobileLayout = isMobileLayout(container);
  container.toggleClass('tsb-mobile-reopen-fix-v01016', mobileLayout);
  container.toggleClass('tsb-compact', !!settings.compact);
  applyColorVars(container, settings, presetOverride);
  applyProductivityBgVars(container, options);
  applyRenderFontSizeVars(container, settings);
  if (!options.disableMobileBlockWidth) applyMobileBlockWidthVars(container, settings);
  const expandedState = options.expandedState || new Map();
  const collapsedState = options.collapsedState || new Map();
  const blockKey = options.blockKey || options.syncId || '';
  const isBlockCollapsed = !!(blockKey && collapsedState.get(blockKey));
  container.toggleClass('is-collapsed', isBlockCollapsed);

  if (options.editButton && typeof options.onEdit === 'function') {
    const chrome = container.createDiv({ cls: 'tsb-box-actions' });
    const editBtn = chrome.createEl('button', { text: '設定', cls: 'tsb-edit-button' });
    editBtn.onclick = (event) => {
      event.preventDefault();
      event.stopPropagation();
      options.onEdit();
    };
    if (options.syncId && options.sourcePath) {
      const copyBtn = chrome.createEl('button', { text: '同期用コピー', cls: 'tsb-edit-button' });
      copyBtn.onclick = async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const text = `\`\`\`timeschedule-sync\npath: ${options.sourcePath}\nid: ${options.syncId}\n\`\`\``;
        try {
          await navigator.clipboard.writeText(text);
          new Notice('同期表示ブロックをコピーしました。');
        } catch (e) {
          new Notice('コピーできませんでした。同期IDを確認してください。');
        }
      };
    }
  }

  const valid = (entries || []).map(normalizeEntry).filter(e => e.allDay || normalizeTime(e.time) || String(e.content || '').trim() || (e.tasks || []).length);
  // tsb-half-productivity-totals-v01024
  // tsb-render-header-totals-restore-v01032
  const headerTotals = calculateScheduleHeaderTotals(valid);
  // tsb-v01039-header-hide-actual
  // tsb-render-header-hide-actual-v01039
  const hasHeaderTotals = !options.hideHeaderTotals && (headerTotals.productive > 0 || headerTotals.semiProductive > 0 || headerTotals.unproductive > 0);

  if (options.showHeader || hasHeaderTotals) {
    const header = container.createDiv({ cls: 'tsb-header' });
    header.setAttribute('role', 'button');
    header.setAttribute('title', 'クリックで折りたたみ');
    header.onclick = (event) => {
      if (event.target && event.target.closest && event.target.closest('button,input,select,textarea,a')) return;
      const next = !container.hasClass('is-collapsed');
      container.toggleClass('is-collapsed', next);
      if (blockKey) collapsedState.set(blockKey, next);
    };
    if (options.showHeader) {
      header.createSpan({ cls: 'tsb-header-title', text: cleanMetaValue(options.title) || 'スケジュール' });
    }
    if (hasHeaderTotals) {
      const summary = header.createDiv({ cls: 'tsb-summary-lines tsb-render-header-totals-restore-v01032 tsb-render-header-productivity-totals-v01032 tsb-render-header-no-actual-display-v01039 tsb-render-header-keep-productivity-only-v01039' });
      const productiveLabel = options.planned ? '生産予定' : '生産';
      const semiProductiveLabel = options.planned ? '半生産予定' : '半生産';
      const unproductiveLabel = options.planned ? '非生産予定' : '非生産';
      // tsb-render-header-hide-planned-total-v01038
      summary.createSpan({ cls: 'tsb-work-summary', text: `${productiveLabel} ${minutesToHHMM(headerTotals.productive)}` });
      summary.createSpan({ cls: 'tsb-work-summary', text: `${semiProductiveLabel} ${minutesToHHMM(headerTotals.semiProductive)}` });
      summary.createSpan({ cls: 'tsb-work-summary', text: `${unproductiveLabel} ${minutesToHHMM(headerTotals.unproductive)}` });
    }
  }

  const body = container.createDiv({ cls: 'tsb-body' });

  if (!valid.length) {
    const empty = body.createDiv({ cls: 'tsb-empty', text: 'No schedule items yet.' });
    attachRenderDelegatedTaskToggle(container, expandedState);
    return empty;
  }

  let previousDateKey = '';
  valid.forEach((entry, entryIndex) => {
    const dateKey = toIsoDate(entry.date || '');
    if (settings.groupByDate && dateKey && dateKey !== previousDateKey) {
      const group = body.createDiv({ cls: 'tsb-date-heading' });
      group.setText(dateKey.replace(/^(\d{4})-(\d{2})-(\d{2})$/, '$2/$3'));
      previousDateKey = dateKey;
    }

    const priority = ['!!!', '!!', '!'].includes(String(entry.priority || '').trim()) ? String(entry.priority).trim() : '';
    const rowWrap = body.createDiv({ cls: 'tsb-row-wrap' });
    entry = normalizeEntry(entry);
    // tsb-half-productivity-render-v01024
    // tsb-half-productivity-bg-v01024
    const row = rowWrap.createDiv({ cls: `tsb-row ${entry.allDay ? 'tsb-all-day-row' : ''} ${priority ? `tsb-priority-${priority.length}` : ''} ${entry.productive ? 'tsb-work-row' : ''} ${entry.semiProductive ? 'tsb-half-productive-row' : ''} ${entry.unproductive ? 'tsb-unproductive-row' : ''}` });
    if (showLeftDatePill && (settings.showDateBadge || entry.allDay) && entry.date) {
      row.createSpan({ cls: `tsb-date-badge ${options.relativeDate ? 'tsb-relative-date' : ''}`, text: options.relativeDate ? relativeDateLabel(entry.date) : isoToDay(entry.date) });
    }
    if (!entry.allDay) {
      const timeWrap = row.createSpan({ cls: 'tsb-time-wrap' });
      timeWrap.createSpan({ cls: 'tsb-time-badge', text: displayTimeRange(entry) });
    }
    const allTasks = entry.tasks || [];
    const taskSortMode = normalizeTaskSortMode(options.taskSort);
    const visibleTasks = sortTasksForDisplay(allTasks, false, taskSortMode).filter(task => hasRenderableTask(task, false));
    const remainingTaskCount = countRemainingTasks(allTasks);
    const incompleteChildTaskCount = countIncompleteDescendantTasks(allTasks);
    const taskMarker = row.createSpan({
      cls: `tsb-task-marker tsb-task-count-badge-v0112 tsb-task-badge-fixed-slot-v0113 tsb-task-badge-center-align-v0113 ${incompleteChildTaskCount > 0 ? 'has-tasks has-incomplete-tasks' : 'no-tasks no-incomplete-tasks'}`,
      text: incompleteChildTaskCount > 0 ? formatTaskCountBadge(incompleteChildTaskCount) : '○'
    });
    taskMarker.setAttribute('title', getTaskIndicatorLabel(incompleteChildTaskCount));
    taskMarker.setAttribute('aria-label', getTaskIndicatorLabel(incompleteChildTaskCount));
    row.createSpan({ cls: 'tsb-content', text: String(entry.content || '予定').trim() });
    const meta = row.createDiv({ cls: 'tsb-right-meta' });
    if (!entry.allDay) {
      // tsb-half-productivity-render-v01024
      if (entry.productive) meta.createSpan({ cls: 'tsb-work-badge', text: '生産' });
      if (entry.semiProductive) meta.createSpan({ cls: 'tsb-half-productive-badge', text: '半生産' });
      if (entry.unproductive) meta.createSpan({ cls: 'tsb-unproductive-badge', text: '非生産' });
      if (priority) {
        meta.createSpan({ cls: `tsb-priority-badge tsb-priority-badge-${priority.length}`, text: priority });
      }
      if (entry.duration) {
        meta.createSpan({ cls: 'tsb-duration-badge tsb-task-badge-duration-preserved-v0113', text: normalizeDuration(entry.duration) });
      }
    }
    // tsb-render-hide-allday-label-v01034
    if (remainingTaskCount > 0) {
      meta.createSpan({ cls: 'tsb-render-remaining-task-count-v01034 tsb-task-right-count-hidden-v0113', text: String(remainingTaskCount) });
    }

    if (visibleTasks.length) {
      row.addClass('tsb-has-tasks');
      // tsb-render-view-task-toggle-v01024
      row.addClass('tsb-render-view-task-toggle-v01024');
      row.addClass('tsb-render-toggle-owner-v01025');
      row.setAttribute('role', 'button');
      row.setAttribute('tabindex', '0');

      const entryKey = `${blockKey || 'block'}:${entryIndex}`;
      const startExpanded = !!expandedState.get(entryKey);
      row.setAttribute('aria-expanded', startExpanded ? 'true' : 'false');
      row.setAttribute('data-tsb-render-toggle-key', entryKey);
      row.toggleClass('is-collapsed', !startExpanded);
      const toggleChildTasks = () => toggleRenderDelegatedChildPanel(row, expandedState);
      const rowToggleButton = createRenderTaskToggleButtonV01026(meta, row, expandedState, startExpanded, { toggleFn: toggleChildTasks });
      createRenderRowHitButtonV01029(row, row, expandedState, startExpanded, { toggleFn: toggleChildTasks });
      bindRenderRowProxyToggleV01027(row, rowToggleButton, { expandedState });
      bindRenderRowWrapProxyToggleV01028(rowWrap, row, rowToggleButton, toggleChildTasks, { expandedState });

      // tsb-render-task-collapse-state-v01024
      const tasksEl = rowWrap.createDiv({ cls: `tsb-tasks tsb-render-toggle-panel-v01025 tsb-render-view-child-tasks-v01023 tsb-rendered-task-display-restore-v01023 tsb-render-task-collapse-state-v01024 ${startExpanded ? '' : 'is-collapsed'}` });
      tasksEl.setAttribute('data-tsb-render-toggle-panel-key', entryKey);
      // tsb-render-view-tap-toggle-v01024
      // handled by tsb-render-delegated-task-toggle-v01024 on the schedule container.

      const renderTaskRows = (taskList, level, parentPath, parentEl) => {
        sortTasksForDisplay(taskList, false, taskSortMode).filter(task => hasRenderableTask(task, false)).forEach((task) => {
          const originalIndex = taskList.indexOf(task);
          const taskPath = [...parentPath, originalIndex];
          const hasChildren = (task.children || []).some(child => hasRenderableTask(child, false));
          const taskToggleKey = `${entryKey}:task:${taskPath.join('.')}:${escapeTaskText(task.text)}`;
          const taskNode = parentEl.createDiv({ cls: 'tsb-task-node' });
          const taskRow = taskNode.createDiv({ cls: `tsb-task ${task.done ? 'is-done' : ''} ${task.behavior === 'fixed' || task.pinned ? 'is-fixed' : ''} ${hasChildren ? 'tsb-task-has-children' : ''}` });
          taskRow.style.setProperty('--tsb-task-level', String(level - 1));
          const cb = taskRow.createEl('input', { type: 'checkbox' });
          cb.checked = !!task.done;
          cb.disabled = typeof options.onTaskToggle !== 'function';
          cb.onclick = (event) => event.stopPropagation();
          cb.onchange = (event) => {
            event.stopPropagation();
            if (typeof options.onTaskToggle === 'function') {
              expandedState.set(entryKey, true);
              if ((task.children || []).length) expandedState.set(taskToggleKey, true);
              options.onTaskToggle(entryIndex, taskPath, !!cb.checked);
            }
          };
          const taskPriority = normalizeTaskPriority(task.priority);
          if (taskPriority) taskRow.createSpan({ cls: `tsb-task-priority-badge tsb-task-priority-${taskPriority.length}`, text: taskPriority });
          if (task.text) taskRow.createSpan({ cls: 'tsb-task-text', text: task.text });
          if (task.pinned) taskRow.createSpan({ cls: 'tsb-task-tag', text: '固定' });
          // tsb-render-hide-task-hidden-badge-v01037
          // tsb-render-no-hidden-task-label-v01037
          if (hasChildren) {
            const childKey = taskToggleKey;
            const childExpanded = !!expandedState.get(childKey);
            // tsb-render-view-task-toggle-v01024
            taskRow.addClass('tsb-render-view-task-toggle-v01024');
            taskRow.addClass('tsb-render-toggle-owner-v01025');
            taskRow.setAttribute('role', 'button');
            taskRow.setAttribute('tabindex', '0');
            taskRow.setAttribute('aria-expanded', childExpanded ? 'true' : 'false');
            taskRow.setAttribute('data-tsb-render-toggle-key', childKey);
            taskRow.toggleClass('is-collapsed', !childExpanded);
            const toggleNestedChildTasks = () => toggleRenderDelegatedChildPanel(taskRow, expandedState);
            const taskToggleButton = createRenderTaskToggleButtonV01026(taskRow, taskRow, expandedState, childExpanded, { toggleFn: toggleNestedChildTasks });
            createRenderNestedTaskHitButtonV01031(taskRow, taskRow, expandedState, childExpanded, { toggleFn: toggleNestedChildTasks });
            bindRenderRowProxyToggleV01027(taskRow, taskToggleButton, { expandedState });
            // tsb-render-view-tap-toggle-v01024
            // handled by tsb-render-delegated-task-toggle-v01024 on the schedule container.

            // tsb-render-task-collapse-state-v01024
            const childrenEl = taskNode.createDiv({ cls: `tsb-task-children tsb-render-toggle-panel-v01025 tsb-render-view-child-tasks-v01023 tsb-render-task-collapse-state-v01024 ${childExpanded ? '' : 'is-collapsed'}` });
            childrenEl.setAttribute('data-tsb-render-toggle-panel-key', childKey);
            renderTaskRows(task.children, level + 1, taskPath, childrenEl);
          }
        });
      };
      renderTaskRows(allTasks, 1, [], tasksEl);
    }
  });
  attachRenderDelegatedTaskToggle(container, expandedState);
  normalizeDateBadgeWidths(container);
}

function parseDiffBlock(source) {
  // tsb-daily-view-parse-v0110
  const result = { date: todayISO(), scope: 'file', view: '', rawDate: '', leftSyncId: '', rightSyncId: '', leftSourcePath: '', rightSourcePath: '', leftTitle: '', rightTitle: '', leftShowDatePill: undefined, rightShowDatePill: undefined };
  String(source || '').split(/\r?\n/).forEach(line => {
    const m = String(line || '').trim().match(/^(date|scope|view|leftSyncId|rightSyncId|leftSourcePath|rightSourcePath|leftTitle|rightTitle|leftShowDatePill|rightShowDatePill)\s*[:=]\s*(.+)$/i);
    if (!m) return;
    const key = m[1];
    const normalizedKey = key.toLowerCase();
    const value = String(m[2] || '').trim();
    if (normalizedKey === 'date') {
      result.rawDate = value;
      result.date = toIsoDate(value) || todayISO();
    }
    if (normalizedKey === 'scope') result.scope = value.toLowerCase() === 'vault' ? 'vault' : 'file';
    if (normalizedKey === 'view') result.view = value.toLowerCase() === 'daily' ? 'daily' : '';
    if (normalizedKey === 'leftsyncid') result.leftSyncId = cleanMetaValue(value);
    if (normalizedKey === 'rightsyncid') result.rightSyncId = cleanMetaValue(value);
    if (normalizedKey === 'leftsourcepath') result.leftSourcePath = cleanMetaValue(value);
    if (normalizedKey === 'rightsourcepath') result.rightSourcePath = cleanMetaValue(value);
    if (normalizedKey === 'lefttitle') result.leftTitle = cleanMetaValue(value);
    if (normalizedKey === 'righttitle') result.rightTitle = cleanMetaValue(value);
    if (normalizedKey === 'leftshowdatepill') result.leftShowDatePill = /^(true|on|1|yes)$/i.test(value) ? true : (/^(false|off|0|no)$/i.test(value) ? false : undefined);
    if (normalizedKey === 'rightshowdatepill') result.rightShowDatePill = /^(true|on|1|yes)$/i.test(value) ? true : (/^(false|off|0|no)$/i.test(value) ? false : undefined);
  });
  return result;
}

function buildDiffCodeBlock(options = {}) {
  const date = toIsoDate(options.date) || todayISO();
  const scope = options.scope === 'vault' ? 'vault' : 'file';
  const lines = ['```timeschedule-diff', `date=${date}`, `scope=${scope}`];
  if (options.view === 'daily') {
    lines.push('view=daily');
    const leftSyncId = cleanMetaValue(options.leftSyncId);
    const rightSyncId = cleanMetaValue(options.rightSyncId);
    [
      ['leftSyncId', leftSyncId],
      ['rightSyncId', rightSyncId],
      ['leftSourcePath', leftSyncId ? cleanMetaValue(options.leftSourcePath) : ''],
      ['rightSourcePath', rightSyncId ? cleanMetaValue(options.rightSourcePath) : ''],
      ['leftTitle', cleanMetaValue(options.leftTitle)],
      ['rightTitle', cleanMetaValue(options.rightTitle)]
    ].forEach(([key, value]) => {
      if (value) lines.push(`${key}=${value}`);
    });
    if (typeof options.leftShowDatePill === 'boolean') lines.push(`leftShowDatePill=${options.leftShowDatePill ? 'true' : 'false'}`);
    if (typeof options.rightShowDatePill === 'boolean') lines.push(`rightShowDatePill=${options.rightShowDatePill ? 'true' : 'false'}`);
  }
  lines.push('```');
  return lines.join('\n');
}

function emptyDiffTotals() {
  return { plannedProductive: 0, actualProductive: 0, plannedUnproductive: 0, actualUnproductive: 0 };
}

function addDiffTotals(target, source) {
  target.plannedProductive += source.plannedProductive || 0;
  target.actualProductive += source.actualProductive || 0;
  target.plannedUnproductive += source.plannedUnproductive || 0;
  target.actualUnproductive += source.actualUnproductive || 0;
  return target;
}

function collectDiffTotalsFromMarkdown(markdown, date) {
  const totals = emptyDiffTotals();
  const lines = String(markdown || '').split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    if (!/^```timeschedule\s*$/.test(lines[i].trim())) continue;
    const body = [];
    for (let j = i + 1; j < lines.length; j++) {
      if (/^```\s*$/.test(lines[j].trim())) {
        const parsed = parseBlock(body.join('\n'));
        parsed.entries.forEach(entry => {
          const e = normalizeEntry(entry);
          if (toIsoDate(e.date) !== date) return;
          if (e.allDay) return;
          const minutes = durationToMinutes(e.duration);
          // tsb-half-productivity-totals-v01024
          if (e.productive) {
            if (parsed.planned) totals.plannedProductive += minutes;
            else totals.actualProductive += minutes;
          } else if (e.semiProductive) {
            if (parsed.planned) {
              totals.plannedProductive += minutes * 0.5;
              totals.plannedUnproductive += minutes * 0.5;
            } else {
              totals.actualProductive += minutes * 0.5;
              totals.actualUnproductive += minutes * 0.5;
            }
          } else if (e.unproductive) {
            if (parsed.planned) totals.plannedUnproductive += minutes;
            else totals.actualUnproductive += minutes;
          }
        });
        i = j;
        break;
      }
      body.push(lines[j]);
    }
  }
  return totals;
}

async function calculateDiffTotals(app, options = {}) {
  const date = toIsoDate(options.date) || todayISO();
  const scope = options.scope === 'vault' ? 'vault' : 'file';
  const totals = emptyDiffTotals();
  let scanned = 0;
  if (scope === 'vault') {
    const files = (app.vault.getMarkdownFiles ? app.vault.getMarkdownFiles() : []).filter(file => !file.stat || !file.stat.size || file.stat.size <= 2000000);
    for (const file of files) {
      const markdown = await app.vault.cachedRead(file);
      if (!markdown.includes('```timeschedule')) continue;
      addDiffTotals(totals, collectDiffTotalsFromMarkdown(markdown, date));
      scanned += 1;
      if (scanned >= 500) break;
    }
  } else if (typeof options.markdown === 'string') {
    addDiffTotals(totals, collectDiffTotalsFromMarkdown(options.markdown, date));
    scanned = 1;
  } else if (options.sourcePath) {
    const file = app.vault.getAbstractFileByPath(options.sourcePath);
    if (file) {
      const markdown = await app.vault.cachedRead(file);
      addDiffTotals(totals, collectDiffTotalsFromMarkdown(markdown, date));
      scanned = 1;
    }
  }
  return { date, scope, scanned, totals };
}

function formatDiffDuration(minutes) {
  const total = Math.round(Number(minutes) || 0);
  if (!total) return '0m';
  const sign = total > 0 ? '+' : '-';
  return `${sign}${minutesToDuration(Math.abs(total))}`;
}

function renderDiffBox(container, result, options = {}) {
  container.empty();
  container.addClass('tsb-diff-box');
  const totals = result.totals || emptyDiffTotals();
  const header = container.createDiv({ cls: 'tsb-diff-header' });
  header.createDiv({ cls: 'tsb-diff-title', text: 'timex difference' });
  header.createDiv({ cls: 'tsb-diff-meta', text: `${result.date} / ${result.scope === 'vault' ? 'vault全体' : 'このmd'}` });
  if (typeof options.onEdit === 'function') {
    const edit = header.createEl('button', { text: '設定', cls: 'tsb-edit-button' });
    edit.type = 'button';
    edit.onclick = (event) => {
      event.preventDefault();
      event.stopPropagation();
      options.onEdit();
    };
  }
  const sections = [
    {
      title: '生産',
      cls: 'is-productive',
      rows: [
        ['生産予定', totals.plannedProductive],
        ['生産実績', totals.actualProductive],
        ['生産差分', totals.actualProductive - totals.plannedProductive, true]
      ]
    },
    {
      title: '非生産',
      cls: 'is-unproductive',
      rows: [
        ['非生産予定', totals.plannedUnproductive],
        ['非生産実績', totals.actualUnproductive],
        ['非生産差分', totals.actualUnproductive - totals.plannedUnproductive, true]
      ]
    }
  ];
  const grid = container.createDiv({ cls: 'tsb-diff-grid' });
  sections.forEach((section) => {
    const sectionEl = grid.createDiv({ cls: `tsb-diff-section ${section.cls}` });
    sectionEl.createDiv({ cls: 'tsb-diff-section-title', text: section.title });
    section.rows.forEach(([label, value, isDiff]) => {
      const row = sectionEl.createDiv({ cls: `tsb-diff-row ${isDiff ? 'is-diff' : ''}` });
      row.createSpan({ cls: 'tsb-diff-label', text: label });
      row.createSpan({ cls: 'tsb-diff-value', text: isDiff ? formatDiffDuration(value) : (minutesToDuration(value) || '0m') });
    });
  });
}

function resetTaskDoneState(task, level = 1) {
  const t = normalizeTask(task, level);
  t.done = false;
  t.children = (t.children || []).map(child => resetTaskDoneState(child, level + 1));
  return t;
}

function cloneEntriesForActual(entries) {
  return (entries || []).map(entry => {
    const e = normalizeEntry(entry);
    e.tasks = (e.tasks || []).map(task => resetTaskDoneState(task));
    return e;
  });
}

function calculateDailyProductivityTotals(entries) {
  // tsb-daily-planned-actual-collect-v0110
  return (entries || []).reduce((totals, entry) => {
    const e = normalizeEntry(entry);
    if (e.allDay) return totals;
    const minutes = durationToMinutes(e.duration);
    if (!minutes) return totals;
    if (e.productive) totals.productive += minutes;
    else if (e.semiProductive) totals.semiProductive += minutes;
    else if (e.unproductive) totals.unproductive += minutes;
    return totals;
  }, { productive: 0, semiProductive: 0, unproductive: 0 });
}

function collectDailyPlanActualFromMarkdown(markdown, date) {
  // tsb-daily-planned-actual-collect-v0110
  const targetDate = validIsoDate(date);
  const result = { planned: [], actual: [] };
  if (!targetDate) return result;
  const lines = String(markdown || '').split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    if (!/^```timeschedule\s*$/.test(lines[i].trim())) continue;
    const body = [];
    for (let j = i + 1; j < lines.length; j++) {
      if (/^```\s*$/.test(lines[j].trim())) {
        const parsed = parseBlock(body.join('\n'));
        const bucket = parsed.planned ? result.planned : result.actual;
        parsed.entries.forEach(entry => {
          const e = normalizeEntry(entry);
          if (dailyEntryMatchesLogicalDay(e, targetDate)) bucket.push(e);
        });
        i = j;
        break;
      }
      body.push(lines[j]);
    }
  }
  return result;
}

function dailyEntryMatchesLogicalDay(entry, targetDate) {
  // tsb-daily-logical-day-extended-time-v0111
  const day = validIsoDate(entry && entry.date);
  return !!day && day === targetDate;
}

function resolveDailySourceLogicalDate(entries, targetDate) {
  const target = validIsoDate(targetDate);
  if (target && (entries || []).some(entry => dailyEntryMatchesLogicalDay(entry, target))) return target;
  const first = (entries || []).map(entry => validIsoDate(entry && entry.date)).find(Boolean);
  return first || target || '';
}

function filterEntriesForDailyLogicalDay(entries, targetDate) {
  const day = validIsoDate(targetDate);
  if (!day) return [];
  return (entries || []).map(normalizeEntry).filter(entry => dailyEntryMatchesLogicalDay(entry, day));
}

function dailyBlockDisplayLabel(block, index) {
  const parsed = block && block.parsed ? block.parsed : parseBlock(block && block.source || '');
  const sourcePath = normalizeVaultSourcePath(block && block.sourcePath);
  const sourceName = cleanMetaValue(block && block.sourceBasename) || basenameFromPath(sourcePath);
  const title = cleanMetaValue(parsed.title);
  const id = cleanMetaValue(parsed.syncId);
  const date = cleanMetaValue(block && block.date);
  const base = title || `Block ${index + 1}`;
  const context = [sourceName || sourcePath, date].filter(Boolean).join(' / ');
  const suffix = [context, id].filter(Boolean).join(' / ');
  return suffix ? `${base} (${suffix})` : base;
}

function dailyEmptyColumn(side, diffOptions, message, extra = {}) {
  const fallbackTitle = side === 'left' ? '予定' : '実施';
  const explicitTitle = side === 'left' ? cleanMetaValue(diffOptions.leftTitle) : cleanMetaValue(diffOptions.rightTitle);
  const explicitPill = side === 'left' ? diffOptions.leftShowDatePill : diffOptions.rightShowDatePill;
  return {
    title: explicitTitle || fallbackTitle,
    emptyText: message || '同期IDの予定が見つかりません。',
    entries: [],
    planned: side === 'left',
    readOnly: side === 'left',
    showLeftDatePill: typeof explicitPill === 'boolean' ? explicitPill : true,
    syncId: side === 'left' ? cleanMetaValue(diffOptions.leftSyncId) : cleanMetaValue(diffOptions.rightSyncId),
    sourcePath: side === 'left' ? normalizeVaultSourcePath(diffOptions.leftSourcePath) : normalizeVaultSourcePath(diffOptions.rightSourcePath),
    sourceDate: '',
    sourceOptions: {},
    ...extra
  };
}

function dailyColumnFromBlock(block, index, side, diffOptions, targetDate) {
  const parsed = block && block.parsed ? block.parsed : null;
  const fallbackTitle = side === 'left' ? '予定' : '実施';
  const explicitTitle = side === 'left' ? cleanMetaValue(diffOptions.leftTitle) : cleanMetaValue(diffOptions.rightTitle);
  const explicitPill = side === 'left' ? diffOptions.leftShowDatePill : diffOptions.rightShowDatePill;
  if (!parsed) return dailyEmptyColumn(side, diffOptions, '同期IDの予定が見つかりません。');
  const sourceDate = resolveDailySourceLogicalDate(parsed.entries, targetDate);
  const sourcePath = normalizeVaultSourcePath(block && block.sourcePath);
  return {
    title: explicitTitle || fallbackTitle,
    emptyText: side === 'left' ? '左列に表示する予定はありません。' : '右列に表示する予定はありません。',
    entries: filterEntriesForDailyLogicalDay(parsed.entries, sourceDate),
    planned: !!parsed.planned,
    readOnly: side === 'left',
    showLeftDatePill: typeof explicitPill === 'boolean' ? explicitPill : parsed.showLeftDatePill !== false,
    syncId: cleanMetaValue(parsed.syncId),
    sourcePath,
    sourceDate,
    sourceLabel: dailyBlockDisplayLabel(block, index),
    sourceOptions: {
      preset: parsed.preset,
      productiveBg: parsed.productiveBg,
      semiProductiveBg: parsed.semiProductiveBg,
      unproductiveBg: parsed.unproductiveBg,
      relativeDate: parsed.relativeDate,
      taskSort: parsed.taskSort
    }
  };
}

function collectDailyCompareColumnsFromMarkdown(markdown, date, diffOptions = {}) {
  const targetDate = validIsoDate(date);
  const blocks = findTimeScheduleBlocksInMarkdown(markdown);
  const byId = (id) => {
    const cleanId = cleanMetaValue(id);
    if (!cleanId) return { block: null, index: -1 };
    const matches = blocks.map((block, index) => ({ block, index })).filter(item => item.block.parsed && item.block.parsed.syncId === cleanId);
    if (matches.length > 1) return { duplicate: true, block: null, index: -1 };
    return matches[0] || { block: null, index: -1 };
  };
  const leftSyncId = cleanMetaValue(diffOptions.leftSyncId);
  const rightSyncId = cleanMetaValue(diffOptions.rightSyncId);
  if (leftSyncId || rightSyncId) {
    const left = byId(leftSyncId);
    const right = byId(rightSyncId);
    return {
      date: targetDate,
      columns: [
        left.duplicate ? dailyEmptyColumn('left', diffOptions, '同期IDが重複しているため選択できません。', { duplicate: true }) : dailyColumnFromBlock(left.block, left.index, 'left', diffOptions, targetDate),
        right.duplicate ? dailyEmptyColumn('right', diffOptions, '同期IDが重複しているため選択できません。', { duplicate: true }) : dailyColumnFromBlock(right.block, right.index, 'right', diffOptions, targetDate)
      ]
    };
  }
  // tsb-daily-v0110-fallback-compatible-v0111
  const result = { planned: [], actual: [] };
  const sourceOptions = { planned: {}, actual: {} };
  blocks.forEach(block => {
    const parsed = block.parsed;
    const bucketName = parsed.planned ? 'planned' : 'actual';
    const filtered = filterEntriesForDailyLogicalDay(parsed.entries, targetDate);
    if (!filtered.length) return;
    if (!result[bucketName].length) {
      sourceOptions[bucketName] = {
        showLeftDatePill: parsed.showLeftDatePill !== false,
        preset: parsed.preset,
        productiveBg: parsed.productiveBg,
        semiProductiveBg: parsed.semiProductiveBg,
        unproductiveBg: parsed.unproductiveBg,
        relativeDate: parsed.relativeDate,
        taskSort: parsed.taskSort,
        syncId: parsed.syncId
      };
    }
    result[bucketName].push(...filtered);
  });
  return {
    date: targetDate,
    columns: [
      {
        title: cleanMetaValue(diffOptions.leftTitle) || '予定',
        emptyText: '予定はありません。',
        entries: result.planned,
        planned: true,
        readOnly: true,
        showLeftDatePill: typeof diffOptions.leftShowDatePill === 'boolean' ? diffOptions.leftShowDatePill : sourceOptions.planned.showLeftDatePill !== false,
        syncId: sourceOptions.planned.syncId || '',
        sourceOptions: sourceOptions.planned
      },
      {
        title: cleanMetaValue(diffOptions.rightTitle) || '実施',
        emptyText: '実施はありません。',
        entries: result.actual,
        planned: false,
        readOnly: false,
        showLeftDatePill: typeof diffOptions.rightShowDatePill === 'boolean' ? diffOptions.rightShowDatePill : sourceOptions.actual.showLeftDatePill !== false,
        syncId: sourceOptions.actual.syncId || '',
        sourceOptions: sourceOptions.actual
      }
    ]
  };
}

async function readVaultMarkdownByPath(app, sourcePath) {
  const path = normalizeVaultSourcePath(sourcePath);
  if (!app || !app.vault || !path) return null;
  const file = app.vault.getAbstractFileByPath(path);
  if (!isVaultMarkdownContentFile(file)) return null;
  return app.vault.cachedRead ? app.vault.cachedRead(file) : app.vault.read(file);
}

async function resolveDailySourceBlock(app, options = {}) {
  // tsb-cross-file-source-resolve-v0116
  const syncId = cleanMetaValue(options.syncId);
  const sourcePath = normalizeVaultSourcePath(options.sourcePath);
  const currentPath = normalizeVaultSourcePath(options.currentPath);
  const currentMarkdown = typeof options.currentMarkdown === 'string' ? options.currentMarkdown : '';
  if (!syncId) return { status: 'empty' };

  if (sourcePath) {
    const markdown = sourcePath === currentPath ? currentMarkdown : await readVaultMarkdownByPath(app, sourcePath);
    if (markdown === null) return { status: 'missing-file', sourcePath };
    const matches = findTimeScheduleBlocksBySyncId(markdown, syncId, sourcePath);
    if (matches.length === 1) return { status: 'ok', block: matches[0] };
    if (matches.length > 1) return { status: 'duplicate', sourcePath };
    return { status: 'not-found', sourcePath };
  }

  const currentMatches = findTimeScheduleBlocksBySyncId(currentMarkdown, syncId, currentPath);
  if (currentMatches.length === 1) return { status: 'ok', block: currentMatches[0] };
  if (currentMatches.length > 1) return { status: 'duplicate', sourcePath: currentPath };

  const sources = typeof options.getVaultSources === 'function' ? await options.getVaultSources() : [];
  const matches = (sources || []).filter(source => cleanMetaValue(source.syncId) === syncId);
  const uniqueKeys = new Set(matches.map(source => `${normalizeVaultSourcePath(source.sourcePath)}:${source.index}`));
  if (uniqueKeys.size > 1) return { status: 'duplicate' };
  if (!matches.length) return { status: 'not-found' };
  const match = matches[0];
  const markdown = await readVaultMarkdownByPath(app, match.sourcePath);
  if (markdown === null) return { status: 'missing-file', sourcePath: match.sourcePath };
  const blocks = findTimeScheduleBlocksBySyncId(markdown, syncId, match.sourcePath).filter(block => block.index === match.index);
  if (blocks.length === 1) return { status: 'ok', block: blocks[0] };
  return { status: blocks.length > 1 ? 'duplicate' : 'not-found', sourcePath: match.sourcePath };
}

function dailyResolveMessage(resolved) {
  if (!resolved || resolved.status === 'not-found') return '同期IDの予定が見つかりません。';
  if (resolved.status === 'missing-file') return '同期元ファイルが見つかりません。';
  if (resolved.status === 'duplicate') return '同期IDが重複しているため選択できません。';
  return '同期IDの予定が見つかりません。';
}

async function collectDailyCompareColumns(app, markdown, date, diffOptions = {}, sourcePath = '', getVaultSources) {
  const targetDate = validIsoDate(date);
  const leftSyncId = cleanMetaValue(diffOptions.leftSyncId);
  const rightSyncId = cleanMetaValue(diffOptions.rightSyncId);
  const leftSourcePath = normalizeVaultSourcePath(diffOptions.leftSourcePath);
  const rightSourcePath = normalizeVaultSourcePath(diffOptions.rightSourcePath);
  if (!leftSyncId && !rightSyncId) return collectDailyCompareColumnsFromMarkdown(markdown, date, diffOptions);

  const resolveOptions = {
    currentMarkdown: markdown,
    currentPath: sourcePath,
    getVaultSources
  };
  const [left, right] = await Promise.all([
    resolveDailySourceBlock(app, { ...resolveOptions, syncId: leftSyncId, sourcePath: leftSourcePath }),
    resolveDailySourceBlock(app, { ...resolveOptions, syncId: rightSyncId, sourcePath: rightSourcePath })
  ]);
  return {
    date: targetDate,
    columns: [
      left.status === 'ok' ? dailyColumnFromBlock(left.block, left.block.index, 'left', diffOptions, targetDate) : dailyEmptyColumn('left', diffOptions, dailyResolveMessage(left), { resolveStatus: left.status }),
      right.status === 'ok' ? dailyColumnFromBlock(right.block, right.block.index, 'right', diffOptions, targetDate) : dailyEmptyColumn('right', diffOptions, dailyResolveMessage(right), { resolveStatus: right.status })
    ]
  };
}

function sourcePathBasename(path) {
  return String(path || '').split('/').pop().replace(/\.[^.]+$/, '');
}

function resolveDailyCompareDate(diffOptions, sourcePath) {
  // tsb-daily-date-resolve-v0110
  const explicit = validIsoDate(diffOptions && diffOptions.rawDate);
  if (explicit) return explicit;
  if (cleanMetaValue(diffOptions && diffOptions.rawDate)) return '';
  const fromFile = validIsoDate(sourcePathBasename(sourcePath));
  return fromFile || '';
}

function getActiveMarkdownEditorForPath(app, sourcePath) {
  const view = app.workspace.getActiveViewOfType(MarkdownView);
  const activeEditor = app.workspace.activeEditor && app.workspace.activeEditor.editor ? app.workspace.activeEditor.editor : null;
  const editor = activeEditor || (view && view.editor ? view.editor : null);
  if (!editor) return null;
  if (sourcePath && view && view.file && view.file.path && view.file.path !== sourcePath) return null;
  return editor;
}

function getActiveMarkdownSourcePath(app) {
  const view = app && app.workspace ? app.workspace.getActiveViewOfType(MarkdownView) : null;
  return normalizeVaultSourcePath(view && view.file && view.file.path);
}

function findDailyTimeScheduleBlock(editor, date, planned) {
  const targetDate = validIsoDate(date);
  if (!editor || !targetDate) return null;
  return findAllTimeScheduleBlocks(editor).find(block => {
    const parsed = parseBlock(block.source || '');
    if (!!parsed.planned !== !!planned) return false;
    return parsed.entries.some(entry => dailyEntryMatchesLogicalDay(entry, targetDate));
  }) || null;
}

function renderDailyProductivityTotals(container, totals) {
  const rows = [
    ['生産', totals.productive],
    ['半生産', totals.semiProductive],
    ['非生産', totals.unproductive]
  ];
  const wrap = container.createDiv({ cls: 'tsb-daily-totals' });
  rows.forEach(([label, value]) => {
    const row = wrap.createDiv({ cls: 'tsb-daily-total-row' });
    row.createSpan({ cls: 'tsb-daily-total-label', text: label });
    row.createSpan({ cls: 'tsb-daily-total-value', text: minutesToHHMM(value) });
  });
}

function renderDailyCompareColumn(container, options) {
  const sideClass = options.side === 'left' ? 'tsb-daily-left-column-collapse-v0114' : 'tsb-daily-right-column-collapse-v0114';
  const column = container.createDiv({ cls: `tsb-daily-column ${sideClass} ${options.readOnly ? 'is-read-only' : ''}` });
  const head = column.createDiv({ cls: 'tsb-daily-column-head tsb-daily-column-header-collapse-retargeted-v0115' });
  head.createSpan({ cls: 'tsb-daily-column-title', text: options.title });
  if (typeof options.onEdit === 'function') {
    const edit = head.createEl('button', { text: options.editLabel, cls: 'tsb-edit-button tsb-daily-top-header-edit-buttons-safe-v0115' });
    edit.type = 'button';
    edit.onclick = (event) => {
      event.preventDefault();
      event.stopPropagation();
      options.onEdit();
    };
  }
  renderDailyProductivityTotals(column, calculateDailyProductivityTotals(options.entries));
  const body = column.createDiv({ cls: 'tsb-daily-column-body tsb-daily-collapse-body-only-v0114' });
  if (!options.entries.length) {
    body.createDiv({ cls: 'tsb-daily-empty', text: options.emptyText });
    return column;
  }
  const schedule = body.createDiv({ cls: 'tsb-daily-schedule' });
  const sourceOptions = options.sourceOptions || {};
  renderSchedule(schedule, options.entries, options.settings, sourceOptions.preset || undefined, {
    planned: !!options.planned,
    showHeader: false,
    showLeftDatePill: options.showLeftDatePill !== false,
    hideHeaderTotals: true,
    disableMobileBlockWidth: true,
    relativeDate: !!sourceOptions.relativeDate,
    taskSort: sourceOptions.taskSort,
    productiveBg: sourceOptions.productiveBg,
    semiProductiveBg: sourceOptions.semiProductiveBg,
    unproductiveBg: sourceOptions.unproductiveBg,
    blockKey: options.blockKey,
    expandedState: options.expandedState
  });
  return column;
}

function renderDailyCompare(container, result, options = {}) {
  // tsb-daily-compare-render-v0110
  // tsb-daily-plan-actual-v0110
  container.empty();
  container.addClass('tsb-daily-compare');
  container.addClass('tsb-daily-mobile-stack-v0110');
  container.addClass('tsb-daily-background-reuse-v0111');
  container.addClass('tsb-daily-top-header-no-row-layout-change-v0115');
  container.removeClass('tsb-daily-compare-collapsed-v0115');
  const columns = result.columns || [
    { title: '予定', editLabel: '左を編集', emptyText: '予定はありません。', entries: result.planned || [], planned: true, readOnly: true, showLeftDatePill: true },
    { title: '実施', editLabel: '右を編集', emptyText: '実施はありません。', entries: result.actual || [], planned: false, readOnly: false, showLeftDatePill: true }
  ];
  const header = container.createDiv({ cls: 'tsb-daily-header tsb-daily-top-header-collapse-v0115' });
  header.setAttribute('role', 'button');
  header.setAttribute('tabindex', '0');
  header.setAttribute('aria-expanded', 'true');
  const title = header.createDiv({ cls: 'tsb-daily-title tsb-daily-top-header-toggle-v0115' });
  const headerIndicator = title.createSpan({ cls: 'tsb-daily-top-header-toggle-icon-v0115', text: '▾' });
  title.createSpan({ text: '予定 / 実施' });
  header.createDiv({ cls: 'tsb-daily-date', text: result.date });
  const setCollapsed = (collapsed) => {
    container.toggleClass('tsb-daily-compare-collapsed-v0115', collapsed);
    header.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    headerIndicator.setText(collapsed ? '▸' : '▾');
  };
  const toggleCollapsed = () => {
    setCollapsed(!container.hasClass('tsb-daily-compare-collapsed-v0115'));
  };
  header.onclick = (event) => {
    if (event.target && event.target.closest && event.target.closest('button')) return;
    toggleCollapsed();
  };
  header.onkeydown = (event) => {
    if (event.target && event.target.closest && event.target.closest('button')) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    toggleCollapsed();
  };
  if (typeof options.onEditSettings === 'function') {
    const editSettings = header.createEl('button', { text: '比較設定', cls: 'tsb-edit-button tsb-daily-top-header-settings-safe-v0115' });
    editSettings.type = 'button';
    editSettings.onclick = (event) => {
      event.preventDefault();
      event.stopPropagation();
      options.onEditSettings();
    };
  }
  const body = container.createDiv({ cls: 'tsb-daily-top-header-body-only-v0115' });
  const grid = body.createDiv({ cls: 'tsb-daily-grid' });
  renderDailyCompareColumn(grid, {
    ...columns[0],
    side: 'left',
    editLabel: '左を編集',
    settings: options.settings,
    expandedState: options.expandedState,
    blockKey: `${options.blockKey || result.date}:left`,
    onEdit: options.onEditLeft || options.onEditPlanned
  });
  const actualColumn = renderDailyCompareColumn(grid, {
    ...columns[1],
    side: 'right',
    editLabel: '右を編集',
    settings: options.settings,
    expandedState: options.expandedState,
    blockKey: `${options.blockKey || result.date}:right`,
    onEdit: options.onEditRight || options.onEditActual
  });
  if (!(columns[1].entries || []).length && (columns[0].entries || []).length && typeof options.onCopyPlannedToActual === 'function') {
    const copyParent = actualColumn.querySelector('.tsb-daily-column-body') || actualColumn;
    const copyWrap = copyParent.createDiv({ cls: 'tsb-daily-copy-wrap' });
    const copy = copyWrap.createEl('button', { text: '予定から実施へコピー', cls: 'tsb-edit-button tsb-daily-copy-button' });
    copy.type = 'button';
    copy.onclick = (event) => {
      event.preventDefault();
      event.stopPropagation();
      options.onCopyPlannedToActual();
    };
  }
}


function findCurrentTimeScheduleBlock(editor) {
  const cursor = editor.getCursor();
  const last = editor.lastLine();
  let start = -1;
  for (let i = cursor.line; i >= 0; i--) {
    if (/^```timeschedule\s*$/.test(editor.getLine(i).trim())) {
      start = i;
      break;
    }
    if (/^```/.test(editor.getLine(i).trim()) && i !== cursor.line) break;
  }
  if (start < 0) return null;
  let end = -1;
  for (let i = start + 1; i <= last; i++) {
    if (/^```\s*$/.test(editor.getLine(i).trim())) {
      end = i;
      break;
    }
  }
  if (end < 0 || cursor.line > end) return null;
  const lines = [];
  for (let i = start + 1; i < end; i++) lines.push(editor.getLine(i));
  return { start, end, source: lines.join('\n') };
}

function findCurrentDiffBlock(editor) {
  const cursor = editor.getCursor();
  const last = editor.lastLine();
  let start = -1;
  for (let i = cursor.line; i >= 0; i--) {
    if (/^```timeschedule-diff\s*$/.test(editor.getLine(i).trim())) {
      start = i;
      break;
    }
    if (/^```/.test(editor.getLine(i).trim()) && i !== cursor.line) break;
  }
  if (start < 0) return null;
  let end = -1;
  for (let i = start + 1; i <= last; i++) {
    if (/^```\s*$/.test(editor.getLine(i).trim())) {
      end = i;
      break;
    }
  }
  if (end < 0 || cursor.line > end) return null;
  const lines = [];
  for (let i = start + 1; i < end; i++) lines.push(editor.getLine(i));
  return { start, end, source: lines.join('\n') };
}

function findAllTimeScheduleBlocks(editor) {
  const blocks = [];
  const last = editor.lastLine();
  for (let i = 0; i <= last; i++) {
    if (!/^```timeschedule\s*$/.test(editor.getLine(i).trim())) continue;
    let end = -1;
    const lines = [];
    for (let j = i + 1; j <= last; j++) {
      if (/^```\s*$/.test(editor.getLine(j).trim())) {
        end = j;
        break;
      }
      lines.push(editor.getLine(j));
    }
    if (end >= 0) {
      blocks.push({ start: i, end, source: lines.join('\n') });
      i = end;
    }
  }
  return blocks;
}

function findMatchingTimeScheduleBlock(editor, source) {
  const target = String(source || '').trim();
  return findAllTimeScheduleBlocks(editor).find(block => String(block.source || '').trim() === target) || null;
}

function blockLabel(block, index) {
  const parsed = parseBlock(block.source || '');
  const first = parsed.entries.find(e => normalizeTime(e.time) || String(e.content || '').trim() || (e.tasks || []).length);
  const title = cleanMetaValue(parsed.title);
  if (!first) return title ? `Block ${index + 1}: ${title}` : `Block ${index + 1}`;
  const date = first.date ? `${isoToLineDate(first.date)} ` : '';
  const time = first.time ? normalizeTime(first.time) : '--:--';
  const content = String(first.content || '予定').slice(0, 26);
  return title ? `Block ${index + 1}: ${title} / ${date}${time}｜${content}` : `Block ${index + 1}: ${date}${time}｜${content}`;
}

function replaceBlock(editor, block, markdown) {
  if (block) {
    const toLine = Math.min(block.end + 1, editor.lastLine() + 1);
    editor.replaceRange(`${markdown}\n`, { line: block.start, ch: 0 }, { line: toLine, ch: 0 });
    const lineCount = String(markdown).split(/\r?\n/).length;
    return { start: block.start, end: block.start + lineCount - 1, source: String(markdown).replace(/^```timeschedule\s*\n/, '').replace(/\n```\s*$/, '') };
  } else {
    const cursor = editor.getCursor();
    editor.replaceRange(`${markdown}\n`, cursor);
    const lineCount = String(markdown).split(/\r?\n/).length;
    return { start: cursor.line, end: cursor.line + lineCount - 1, source: String(markdown).replace(/^```timeschedule\s*\n/, '').replace(/\n```\s*$/, '') };
  }
}

class TimeScheduleBuilderModal extends Modal {
  constructor(app, plugin, editor, preferredMode, explicitBlock) {
    super(app);
    this.plugin = plugin;
    this.editor = editor;
    this.allBlocks = editor ? findAllTimeScheduleBlocks(editor) : [];
    this.currentBlock = explicitBlock || (editor ? findCurrentTimeScheduleBlock(editor) : null);
    if (preferredMode === 'edit' && !this.currentBlock && this.allBlocks.length) {
      this.currentBlock = this.allBlocks[0];
    }
    this.mode = preferredMode || (this.currentBlock ? 'edit' : 'new');
    const parsed = this.mode === 'edit' && this.currentBlock ? parseBlock(this.currentBlock.source) : null;
    this.entries = parsed ? parsed.entries : this.defaultEntries();
    this.headerEnabled = parsed ? !!parsed.showHeader : !!plugin.settings.defaultShowHeader;
    this.headerTitle = parsed ? cleanMetaValue(parsed.title) : cleanMetaValue(plugin.settings.defaultHeaderTitle);
    this.syncId = parsed ? cleanMetaValue(parsed.syncId) : '';
    this.plannedMode = parsed ? !!parsed.planned : !!plugin.settings.defaultPlannedMode;
    this.relativeDateMode = parsed ? !!parsed.relativeDate : !!plugin.settings.defaultRelativeDateMode;
    // tsb-left-date-pill-default-visible-v01040
    this.showLeftDatePill = parsed ? parsed.showLeftDatePill !== false : true;
    this.taskSortMode = parsed ? normalizeTaskSortMode(parsed.taskSort) : normalizeTaskSortMode(plugin.settings.defaultTaskSortMode);
    this.previewPreset = parsed && parsed.preset ? parsed.preset : (plugin.settings.preset || 'softBlue');
    this.productiveBg = parsed ? normalizeProductiveBg(parsed.productiveBg) : normalizeProductiveBg(plugin.settings.defaultProductiveBg);
    // tsb-half-productivity-bg-v01024
    this.semiProductiveBg = parsed ? normalizeSemiProductiveBg(parsed.semiProductiveBg) : normalizeSemiProductiveBg(plugin.settings.defaultSemiProductiveBg);
    this.unproductiveBg = parsed ? normalizeUnproductiveBg(parsed.unproductiveBg) : normalizeUnproductiveBg(plugin.settings.defaultUnproductiveBg);
    this.simpleTimeMode = !!plugin.settings.simpleTimeMode;
    this.followTimeMode = !!plugin.settings.followTimeMode;
    this.taskFilterIncomplete = plugin.settings.taskFilterIncomplete !== false;
    this.taskFilterCompleted = plugin.settings.taskFilterCompleted !== false;
    this.isComposingText = false;
    this.autosaveTimer = null;
    this.autosaveInFlight = false;
    this.autosaveQueued = false;
    this.pendingFocus = null;
    this.previewCollapsed = isMobileLayout();
    this.mobileDetailOpen = false;
    this.mobileExpandedRowIndex = 0;
    this.desktopTaskPanelOpenState = new Map();
  }

  createMobileDensityControl(toolbar, rootEl) {
    const densityChoices = [80, 90, 100, 110];
    const wrap = toolbar.createDiv({ cls: 'tsb-mobile-inline-density-v01014 tsb-field-inline' });
    wrap.createEl('label', { text: '表示サイズ' });
    const choices = wrap.createDiv({ cls: 'tsb-mobile-inline-density-v01014-choices' });
    const input = wrap.createEl('input', { type: 'number' });
    input.min = '80';
    input.max = '110';
    input.step = '1';
    input.setAttribute('inputmode', 'numeric');
    const readValue = () => clampNumber(this.plugin.settings.mobilePopupDensityPercent, 80, 110, DEFAULT_SETTINGS.mobilePopupDensityPercent);
    const refreshActive = () => {
      const current = readValue();
      input.value = String(current);
      choices.querySelectorAll('button').forEach(btn => {
        btn.classList.toggle('is-active', Number(btn.dataset.density) === current);
      });
    };
    const applyValue = async (value) => {
      const next = clampNumber(value, 80, 110, DEFAULT_SETTINGS.mobilePopupDensityPercent);
      this.plugin.settings.mobilePopupDensityPercent = next;
      applyMobilePopupAppearanceVars(rootEl, this.plugin.settings);
      refreshActive();
      await this.plugin.saveSettings();
    };
    densityChoices.forEach(value => {
      const btn = choices.createEl('button', { text: String(value), cls: 'tsb-mini-button' });
      btn.type = 'button';
      btn.dataset.density = String(value);
      btn.onclick = () => applyValue(value);
    });
    input.addEventListener('change', () => applyValue(input.value));
    input.addEventListener('blur', () => refreshActive());
    refreshActive();
  }

  createMobileBlockWidthControl(toolbar) {
    const modeChoices = [
      ['standard', '標準'],
      ['wide', '広め'],
      ['full', '全幅']
    ];
    const wrap = toolbar.createDiv({ cls: 'tsb-mobile-block-width-v01015 tsb-field-inline' });
    wrap.createEl('label', { text: '表示幅' });
    const choices = wrap.createDiv({ cls: 'tsb-mobile-block-width-v01015-choices' });
    const input = wrap.createEl('input', { type: 'number' });
    input.min = '0';
    input.max = '48';
    input.step = '1';
    input.setAttribute('inputmode', 'numeric');
    input.setAttribute('aria-label', '表示幅の左右余白px');
    const readMode = () => normalizeMobileBlockWidthMode(this.plugin.settings.mobileBlockWidthMode);
    const readMargin = () => getMobileBlockSideMarginPx(this.plugin.settings);
    const refreshActive = () => {
      const current = readMode();
      input.value = String(readMargin());
      choices.querySelectorAll('button').forEach(btn => {
        btn.classList.toggle('is-active', btn.dataset.widthMode === current);
      });
    };
    const applyMode = async (mode) => {
      this.plugin.settings.mobileBlockWidthMode = normalizeMobileBlockWidthMode(mode);
      refreshActive();
      await this.plugin.saveSettings();
    };
    const applyCustomMargin = async (value) => {
      this.plugin.settings.mobileBlockSideMarginPx = clampNumber(value, 0, 48, DEFAULT_SETTINGS.mobileBlockSideMarginPx);
      this.plugin.settings.mobileBlockWidthMode = 'custom';
      refreshActive();
      await this.plugin.saveSettings();
    };
    modeChoices.forEach(([value, label]) => {
      const btn = choices.createEl('button', { text: label, cls: 'tsb-mini-button' });
      btn.type = 'button';
      btn.dataset.widthMode = value;
      btn.onclick = () => applyMode(value);
    });
    input.addEventListener('change', () => applyCustomMargin(input.value));
    input.addEventListener('blur', () => refreshActive());
    refreshActive();
  }

  openMobileBottomSheet(title, renderBody, onApply) {
    if (this.mobileSheetEl) this.mobileSheetEl.remove();
    const overlay = this.contentEl.createDiv({ cls: 'tsb-mobile-bottom-sheet-v01016' });
    const sheet = overlay.createDiv({ cls: 'tsb-mobile-bottom-sheet-panel' });
    const header = sheet.createDiv({ cls: 'tsb-mobile-bottom-sheet-header' });
    header.createSpan({ cls: 'tsb-mobile-bottom-sheet-title', text: title });
    const close = header.createEl('button', { text: '閉じる', cls: 'tsb-mini-button' });
    close.type = 'button';
    const body = sheet.createDiv({ cls: 'tsb-mobile-bottom-sheet-body' });
    const controls = renderBody(body) || {};
    const footer = sheet.createDiv({ cls: 'tsb-mobile-bottom-sheet-footer' });
    const cancel = footer.createEl('button', { text: 'キャンセル', cls: 'tsb-mini-button' });
    cancel.type = 'button';
    const done = footer.createEl('button', { text: '完了', cls: 'tsb-mini-button mod-cta' });
    done.type = 'button';
    const dismiss = () => {
      overlay.remove();
      if (this.mobileSheetEl === overlay) this.mobileSheetEl = null;
    };
    close.onclick = dismiss;
    cancel.onclick = dismiss;
    overlay.onclick = event => {
      if (event.target === overlay) dismiss();
    };
    done.onclick = () => {
      if (typeof onApply === 'function') onApply(controls);
      dismiss();
    };
    this.mobileSheetEl = overlay;
  }

  createMobileSheetButton(parent, label, valueText, onOpen, disabled = false) {
    const btn = parent.createEl('button', { text: valueText || '未設定', cls: 'tsb-mobile-sheet-trigger tsb-mobile-bottom-sheet-v01016-trigger' });
    btn.type = 'button';
    btn.setAttribute('aria-label', label);
    btn.disabled = !!disabled;
    btn.onclick = event => {
      event.preventDefault();
      event.stopPropagation();
      if (!btn.disabled && typeof onOpen === 'function') onOpen(btn);
    };
    return btn;
  }

  defaultEntries() {
    const d = todayISO();
    const first = { date: d, priority: '', productive: false, unproductive: false, allDay: false, time: currentTimeHHMM(), duration: '', content: '', tasks: [] };
    if (isMobileLayout()) return [first];
    return [
      first,
      { date: d, priority: '', productive: false, unproductive: false, allDay: false, time: '', duration: '', content: '', tasks: [] },
      { date: d, priority: '', productive: false, unproductive: false, allDay: false, time: '', duration: '', content: '', tasks: [] }
    ];
  }

  onOpen() {
    this.modalEl.addClass('tsb-wide-modal');
    this.modalEl.addClass('tsb-builder-modal-shell');
    this.render();
  }

  getCompletionFilter() {
    // tsb-completion-filter-default-both-v01023
    const showIncomplete = this.taskFilterIncomplete !== false;
    const showCompleted = this.taskFilterCompleted !== false;
    if (!showIncomplete && !showCompleted) return { showIncomplete: true, showCompleted: true };
    return { showIncomplete, showCompleted };
  }

  async persistHeaderDisplaySettings() {
    // tsb-header-settings-autosave-v01023 / tsb-header-settings-persist-v01023
    this.plugin.settings.preset = this.previewPreset;
    this.plugin.settings.defaultShowHeader = !!this.headerEnabled;
    this.plugin.settings.defaultHeaderTitle = cleanMetaValue(this.headerTitle);
    this.plugin.settings.defaultPlannedMode = !!this.plannedMode;
    this.plugin.settings.defaultRelativeDateMode = !!this.relativeDateMode;
    this.plugin.settings.defaultProductiveBg = normalizeProductiveBg(this.productiveBg);
    // tsb-half-productivity-bg-v01024
    this.plugin.settings.defaultSemiProductiveBg = normalizeSemiProductiveBg(this.semiProductiveBg);
    this.plugin.settings.defaultUnproductiveBg = normalizeUnproductiveBg(this.unproductiveBg);
    this.plugin.settings.defaultTaskSortMode = normalizeTaskSortMode(this.taskSortMode);
    await this.plugin.saveSettings();
    await this.autosaveSchedule();
  }

  async persistCompletionFilterSettings() {
    // tsb-completion-filter-autosave-v01023
    const filter = this.getCompletionFilter();
    this.plugin.settings.taskFilterIncomplete = filter.showIncomplete;
    this.plugin.settings.taskFilterCompleted = filter.showCompleted;
    await this.plugin.saveSettings();
  }

  toggleCompletionFilter(kind) {
    this.syncEntriesFromInputs();
    if (kind === 'completed') this.taskFilterCompleted = !this.taskFilterCompleted;
    else this.taskFilterIncomplete = !this.taskFilterIncomplete;
    if (!this.taskFilterIncomplete && !this.taskFilterCompleted) {
      this.taskFilterIncomplete = true;
      this.taskFilterCompleted = true;
    }
    this.persistCompletionFilterSettings();
    this.render();
  }

  shouldShowTaskByCompletion(task) {
    const filter = this.getCompletionFilter();
    return task && task.done ? filter.showCompleted : filter.showIncomplete;
  }

  isComposingEvent(event) {
    return !!(this.isComposingText || (event && (event.isComposing || event.keyCode === 229)));
  }

  trackComposition(control) {
    if (!control || !control.addEventListener) return;
    control.addEventListener('compositionstart', () => { this.isComposingText = true; });
    control.addEventListener('compositionend', () => { this.isComposingText = false; });
  }

  scheduleAutosave(delay = 300) {
    if (this.isComposingText || !this.editor || !this.currentBlock || this.mode !== 'edit') return;
    clearTimeout(this.autosaveTimer);
    this.autosaveTimer = setTimeout(() => this.autosaveSchedule(), delay);
  }

  async autosaveSchedule() {
    // tsb-autosave-blur-v01017
    if (!this.editor || !this.currentBlock || this.mode !== 'edit') return;
    if (this.autosaveInFlight) {
      this.autosaveQueued = true;
      return;
    }
    this.syncEntriesFromInputs();
    if (this.followTimeMode) this.applyFollowTimes();
    if (!this.syncId) this.syncId = generateSyncId();
    const sourceEntries = this.getSaveEntries();
    if (!sourceEntries.length) return;
    const blockOptions = this.getBlockOptions(this.syncId);
    const source = entriesToSource(sourceEntries, blockOptions);
    if (source === this.currentBlock.source) return;
    const markdown = buildCodeBlock(sourceEntries, blockOptions);
    this.autosaveInFlight = true;
    try {
      const savedBlock = replaceBlock(this.editor, this.currentBlock, markdown);
      this.currentBlock = savedBlock;
      this.mode = 'edit';
      this.allBlocks = this.editor ? findAllTimeScheduleBlocks(this.editor) : [];
      if (this.syncIdInput) this.syncIdInput.value = this.syncId;
    } finally {
      this.autosaveInFlight = false;
      if (this.autosaveQueued) {
        this.autosaveQueued = false;
        this.scheduleAutosave(300);
      }
    }
  }

  deferFocus(fn) {
    const run = () => fn();
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(run);
    setTimeout(run, 30);
    setTimeout(run, 60);
  }

  focusScheduleContent(index) {
    const input = this.contentEl.querySelector(`input[data-tsb-entry-index="${index}"].tsb-schedule-main-input`);
    if (!input) return false;
    input.focus();
    return true;
  }

  focusTaskPath(entryIndex, path) {
    const key = (path || []).join('.');
    const input = this.contentEl.querySelector(`input[data-tsb-entry-index="${entryIndex}"][data-tsb-task-path="${key}"]`);
    if (!input) return false;
    input.focus();
    return true;
  }

  applyPendingFocus() {
    // tsb-focus-new-item-v01017
    const pending = this.pendingFocus;
    if (!pending) return;
    this.pendingFocus = null;
    this.deferFocus(() => {
      if (pending.type === 'task') return this.focusTaskPath(pending.entryIndex, pending.path);
      return this.focusScheduleContent(pending.index);
    });
  }

  render() {
    const { contentEl } = this;
    contentEl.empty();
    this.previewEl = null;
    contentEl.addClass('tsb-builder-modal');
    const mobileMode = isMobileLayout(contentEl);
    this.modalEl.toggleClass('tsb-builder-mobile-mode', mobileMode);
    contentEl.toggleClass('tsb-builder-mobile-mode', mobileMode);
    const rootEl = contentEl.createDiv({ cls: `tsb-builder-scroll-body tsb-compact-density-v01022 tsb-editor-ui-stability-v01023 tsb-preview-removed-v01023 tsb-modal-stable-height-v01023 tsb-v01032-mobile-editor-compact-totals tsb-v01033-sp-width-compact-hardening tsb-v01037-sp-productivity-row-hide-task-badge ${mobileMode ? 'tsb-builder-mobile-body tsb-card-editor-scroll tsb-mobile-density-v0109 tsb-mobile-readability-v01010 tsb-mobile-header-meta-v01011 tsb-mobile-controls-restore-v01012 tsb-mobile-density-setting-v01013 tsb-mobile-inline-density-v01014 tsb-mobile-reopen-fix-v01016 tsb-mobile-bottom-sheet-v01016-root tsb-mobile-editor-no-horizontal-scroll-v01032 tsb-mobile-editor-scrollable-v01032 tsb-mobile-editor-compact-productivity-row-v01032 tsb-sp-editor-no-horizontal-overflow-v01033 tsb-sp-editor-compact-card-v01033 tsb-sp-editor-compact-productivity-v01033 tsb-sp-editor-compact-child-tasks-v01033 tsb-sp-editor-scroll-safe-v01033 tsb-sp-editor-productivity-one-row-v01037' : 'tsb-editor-layout-v01021-root tsb-layout-width-repair-v01022 tsb-v01035-pc-editor-compact-child-panel tsb-pc-editor-child-panel-open-default-v01035 tsb-pc-editor-closed-card-one-line-v01035 tsb-pc-editor-checkbox-align-v01035 tsb-pc-editor-compact-toolbar-row-v01035 tsb-pc-editor-productivity-inline-v01035 tsb-pc-editor-task-order-inline-v01035'}` });
    if (mobileMode) applyMobilePopupAppearanceVars(rootEl, this.plugin.settings);

    rootEl.createEl('h2', { text: mobileMode ? 'Edit time schedule' : (this.mode === 'edit' ? 'Edit time schedule' : 'Create time schedule') });

    const createSnapshotBar = (parent = rootEl) => {
      const snapshots = this.plugin.getScheduleSnapshots();
      const snapshotBar = parent.createDiv({ cls: `tsb-snapshot-bar ${mobileMode ? 'tsb-mobile-state-chips' : ''}` });
      const snapshotBtn = snapshotBar.createEl('button', { text: '状態保存' });
      snapshotBtn.type = 'button';
      snapshotBtn.onclick = async () => this.saveSnapshot();
      const snapshotSelect = snapshotBar.createEl('select');
      snapshotSelect.setAttribute('aria-label', '保存状態');
      snapshotSelect.createEl('option', { value: '', text: snapshots.length ? '保存状態を選択' : '保存状態なし' });
      snapshots.forEach(snapshot => {
        snapshotSelect.createEl('option', { value: snapshot.snapshotId, text: snapshot.label });
      });
      const restoreBtn = snapshotBar.createEl('button', { text: '復元' });
      restoreBtn.type = 'button';
      restoreBtn.disabled = !snapshots.length;
      restoreBtn.onclick = () => {
        const snapshot = this.plugin.getScheduleSnapshots().find(s => s.snapshotId === snapshotSelect.value);
        if (!snapshot) {
          new Notice('復元する保存状態を選択してください。');
          return;
        }
        this.restoreSnapshot(snapshot);
      };
      const deleteBtn = snapshotBar.createEl('button', { text: '削除', cls: 'tsb-mini-button tsb-danger tsb-saved-state-delete-v01023' });
      deleteBtn.type = 'button';
      deleteBtn.disabled = !snapshots.length;
      deleteBtn.onclick = async () => {
        const snapshot = this.plugin.getScheduleSnapshots().find(s => s.snapshotId === snapshotSelect.value);
        if (!snapshot) {
          new Notice('削除する保存状態を選択してください。');
          return;
        }
        if (!confirm(`保存状態「${snapshot.label}」を削除しますか？`)) return;
        await this.plugin.deleteScheduleSnapshot(snapshot.snapshotId);
        new Notice('保存状態を削除しました。');
        this.render();
      };
    };
    if (mobileMode) createSnapshotBar();

    let detailPanel = null;
    if (mobileMode) {
      const detailTrigger = rootEl.createEl('button', { text: '詳細設定', cls: 'tsb-mobile-detail-trigger tsb-mobile-controls-restore-v01012' });
      detailTrigger.type = 'button';
      detailTrigger.setAttribute('aria-expanded', this.mobileDetailOpen ? 'true' : 'false');
      detailPanel = rootEl.createDiv({ cls: `tsb-mobile-meta-compact tsb-mobile-meta-panel tsb-mobile-readability-v01010 tsb-mobile-header-meta-v01011 tsb-mobile-controls-restore-v01012 ${this.mobileDetailOpen ? '' : 'is-collapsed'}` });
      detailTrigger.onclick = () => {
        this.mobileDetailOpen = !this.mobileDetailOpen;
        detailTrigger.setAttribute('aria-expanded', this.mobileDetailOpen ? 'true' : 'false');
        detailPanel.toggleClass('is-collapsed', !this.mobileDetailOpen);
      };
    }
    let desktopSettings = null;
    if (!mobileMode) {
      desktopSettings = rootEl.createEl('details', { cls: 'tsb-editor-settings tsb-settings-collapse-v01021' });
      const settingsSummary = desktopSettings.createEl('summary');
      settingsSummary.createSpan({ cls: 'tsb-settings-summary-main', text: '表示・同期設定' });
      settingsSummary.createSpan({ cls: 'tsb-settings-summary-muted', text: 'Mode / Edit target / Color / header / sync / background / flags' });
    }
    const toolbarHost = mobileMode ? detailPanel : desktopSettings;
    const toolbar = toolbarHost.createDiv({ cls: `tsb-builder-toolbar ${mobileMode ? 'tsb-mobile-top-tools' : 'tsb-desktop-muted-toolbar'}` });
    if (mobileMode) this.createMobileDensityControl(toolbar, rootEl);
    if (mobileMode) this.createMobileBlockWidthControl(toolbar);
    const modeWrap = toolbar.createDiv({ cls: 'tsb-field-inline' });
    modeWrap.createEl('label', { text: 'Mode' });
    const modeSelect = modeWrap.createEl('select');
    [
      ['new', '新規作成'],
      ['edit', this.allBlocks.length ? '既存ブロックを編集' : '既存ブロックなし']
    ].forEach(([value, label]) => {
      const opt = modeSelect.createEl('option', { text: label, value });
      if (value === this.mode) opt.selected = true;
    });
    modeSelect.onchange = () => {
      const next = modeSelect.value;
      if (next === 'edit' && !this.allBlocks.length) {
        new Notice('このノートには timeschedule ブロックがありません。');
        modeSelect.value = this.mode;
        return;
      }
      this.mode = next;
      if (this.mode === 'edit' && !this.currentBlock) this.currentBlock = this.allBlocks[0];
      if (this.mode === 'edit' && this.currentBlock) {
        const parsed = parseBlock(this.currentBlock.source);
        this.entries = parsed.entries;
        this.headerEnabled = !!parsed.showHeader;
        this.headerTitle = cleanMetaValue(parsed.title);
        this.syncId = cleanMetaValue(parsed.syncId);
        this.plannedMode = !!parsed.planned;
        this.relativeDateMode = !!parsed.relativeDate;
        this.showLeftDatePill = parsed.showLeftDatePill !== false;
        this.taskSortMode = normalizeTaskSortMode(parsed.taskSort);
        this.previewPreset = parsed.preset || this.previewPreset;
        this.productiveBg = normalizeProductiveBg(parsed.productiveBg);
        // tsb-half-productivity-bg-v01024
        this.semiProductiveBg = normalizeSemiProductiveBg(parsed.semiProductiveBg);
        this.unproductiveBg = normalizeUnproductiveBg(parsed.unproductiveBg);
      } else {
        this.entries = this.defaultEntries();
        this.headerEnabled = !!this.plugin.settings.defaultShowHeader;
        this.headerTitle = cleanMetaValue(this.plugin.settings.defaultHeaderTitle);
        this.syncId = '';
        this.plannedMode = !!this.plugin.settings.defaultPlannedMode;
        this.relativeDateMode = !!this.plugin.settings.defaultRelativeDateMode;
        this.showLeftDatePill = true;
        this.taskSortMode = normalizeTaskSortMode(this.plugin.settings.defaultTaskSortMode);
        this.previewPreset = this.plugin.settings.preset || 'softBlue';
        this.productiveBg = normalizeProductiveBg(this.plugin.settings.defaultProductiveBg);
        // tsb-half-productivity-bg-v01024
        this.semiProductiveBg = normalizeSemiProductiveBg(this.plugin.settings.defaultSemiProductiveBg);
        this.unproductiveBg = normalizeUnproductiveBg(this.plugin.settings.defaultUnproductiveBg);
      }
      this.render();
    };

    if (this.mode === 'edit' && this.allBlocks.length) {
      const blockWrap = toolbar.createDiv({ cls: 'tsb-field-inline tsb-block-select-wrap' });
      blockWrap.createEl('label', { text: 'Edit target' });
      const blockSelect = blockWrap.createEl('select');
      this.allBlocks.forEach((block, index) => {
        const opt = blockSelect.createEl('option', { text: blockLabel(block, index), value: String(index) });
        if (this.currentBlock && block.start === this.currentBlock.start && block.end === this.currentBlock.end) opt.selected = true;
      });
      blockSelect.onchange = () => {
        this.currentBlock = this.allBlocks[Number(blockSelect.value)] || this.allBlocks[0];
        const parsed = parseBlock(this.currentBlock.source);
        this.entries = parsed.entries;
        this.headerEnabled = !!parsed.showHeader;
        this.headerTitle = cleanMetaValue(parsed.title);
        this.syncId = cleanMetaValue(parsed.syncId);
        this.plannedMode = !!parsed.planned;
        this.relativeDateMode = !!parsed.relativeDate;
        this.showLeftDatePill = parsed.showLeftDatePill !== false;
        this.taskSortMode = normalizeTaskSortMode(parsed.taskSort);
        this.previewPreset = parsed.preset || this.previewPreset;
        this.productiveBg = normalizeProductiveBg(parsed.productiveBg);
        // tsb-half-productivity-bg-v01024
        this.semiProductiveBg = normalizeSemiProductiveBg(parsed.semiProductiveBg);
        this.unproductiveBg = normalizeUnproductiveBg(parsed.unproductiveBg);
        this.render();
      };
    }

    const presetWrap = toolbar.createDiv({ cls: 'tsb-field-inline' });
    presetWrap.createEl('label', { text: 'Color' });
    const presetSelect = presetWrap.createEl('select');
    Object.entries(PRESETS).forEach(([key, preset]) => {
      const opt = presetSelect.createEl('option', { text: preset.label, value: key });
      if (key === this.previewPreset) opt.selected = true;
    });
    presetSelect.onchange = () => {
      this.previewPreset = presetSelect.value;
      this.updatePreview();
      this.persistHeaderDisplaySettings();
    };

    const bgRow = toolbar.createDiv({ cls: `tsb-bg-row-align-v01023 ${mobileMode ? '' : 'tsb-pc-editor-compact-toolbar-row-v01035'}` });
    const productiveBgWrap = bgRow.createDiv({ cls: 'tsb-field-inline tsb-bg-preset-v01020' });
    productiveBgWrap.createEl('label', { text: '生産背景' });
    const productiveBgSelect = productiveBgWrap.createEl('select');
    Object.entries(PRODUCTIVITY_BG_PRESETS).forEach(([key, preset]) => {
      const opt = productiveBgSelect.createEl('option', { text: preset.label, value: key });
      if (key === this.productiveBg) opt.selected = true;
    });
    productiveBgSelect.onchange = () => {
      this.productiveBg = normalizeProductiveBg(productiveBgSelect.value);
      this.updatePreview();
      this.persistHeaderDisplaySettings();
    };

    // tsb-half-productivity-bg-v01024
    const semiProductiveBgWrap = bgRow.createDiv({ cls: 'tsb-field-inline tsb-bg-preset-v01020' });
    semiProductiveBgWrap.createEl('label', { text: '半生産背景' });
    const semiProductiveBgSelect = semiProductiveBgWrap.createEl('select');
    Object.entries(SEMIPRODUCTIVE_BG_PRESETS).forEach(([key, preset]) => {
      const opt = semiProductiveBgSelect.createEl('option', { text: preset.label, value: key });
      if (key === this.semiProductiveBg) opt.selected = true;
    });
    semiProductiveBgSelect.onchange = () => {
      this.semiProductiveBg = normalizeSemiProductiveBg(semiProductiveBgSelect.value);
      this.updatePreview();
      this.persistHeaderDisplaySettings();
    };

    const unproductiveBgWrap = bgRow.createDiv({ cls: 'tsb-field-inline tsb-bg-preset-v01020' });
    unproductiveBgWrap.createEl('label', { text: '非生産背景' });
    const unproductiveBgSelect = unproductiveBgWrap.createEl('select');
    Object.entries(UNPRODUCTIVE_BG_PRESETS).forEach(([key, preset]) => {
      const opt = unproductiveBgSelect.createEl('option', { text: preset.label, value: key });
      if (key === this.unproductiveBg) opt.selected = true;
    });
    unproductiveBgSelect.onchange = () => {
      this.unproductiveBg = normalizeUnproductiveBg(unproductiveBgSelect.value);
      this.updatePreview();
      this.persistHeaderDisplaySettings();
    };

    const headerWrap = toolbar.createDiv({ cls: 'tsb-header-controls' });
    const headerToggleLabel = headerWrap.createEl('label', { cls: 'tsb-check-label' });
    const headerToggle = headerToggleLabel.createEl('input', { type: 'checkbox' });
    headerToggle.checked = !!this.headerEnabled;
    headerToggleLabel.createSpan({ text: 'ヘッダーON' });
    const titleInput = headerWrap.createEl('input', { type: 'text', placeholder: '例：今日の集中スケジュール' });
    titleInput.value = this.headerTitle || '';
    titleInput.disabled = !this.headerEnabled;
    headerToggle.onchange = () => {
      this.headerEnabled = !!headerToggle.checked;
      if (this.headerEnabled && !String(titleInput.value || '').trim()) titleInput.value = '今日の予定';
      titleInput.disabled = !this.headerEnabled;
      this.headerTitle = titleInput.value || '';
      this.updatePreview();
      this.persistHeaderDisplaySettings();
    };
    titleInput.addEventListener('input', () => {
      this.headerTitle = titleInput.value || '';
      this.updatePreview();
    });
    titleInput.addEventListener('change', () => {
      this.headerTitle = titleInput.value || '';
      this.persistHeaderDisplaySettings();
    });
    titleInput.addEventListener('blur', () => {
      this.headerTitle = titleInput.value || '';
      this.persistHeaderDisplaySettings();
    });
    this.headerToggleInput = headerToggle;
    this.headerTitleInput = titleInput;

    const syncWrap = toolbar.createDiv({ cls: 'tsb-field-inline' });
    syncWrap.createEl('label', { text: '同期ID' });
    const syncInput = syncWrap.createEl('input', { type: 'text', placeholder: '空なら保存時に自動生成' });
    syncInput.value = this.syncId || '';
    syncInput.addEventListener('input', () => {
      this.syncId = cleanMetaValue(syncInput.value);
      this.updatePreview();
    });
    syncInput.addEventListener('change', () => {
      this.syncId = cleanMetaValue(syncInput.value);
      this.persistHeaderDisplaySettings();
    });
    syncInput.addEventListener('blur', () => {
      this.syncId = cleanMetaValue(syncInput.value);
      this.persistHeaderDisplaySettings();
    });
    this.syncIdInput = syncInput;

    const iconToggles = toolbar.createDiv({ cls: `tsb-icon-toggles ${mobileMode ? '' : 'tsb-pc-editor-compact-toolbar-row-v01035'}` });
    const simpleTimeBtn = iconToggles.createEl('button', { text: '⏱', cls: `tsb-icon-toggle ${this.simpleTimeMode ? 'is-active' : ''}` });
    simpleTimeBtn.setAttribute('title', '簡易時間設定: 分を00/15/30/45から選ぶ');
    simpleTimeBtn.onclick = async () => {
      this.syncEntriesFromInputs();
      this.simpleTimeMode = !this.simpleTimeMode;
      this.plugin.settings.simpleTimeMode = this.simpleTimeMode;
      await this.plugin.saveSettings();
      this.render();
    };
    const followBtn = iconToggles.createEl('button', { text: '🔗', cls: `tsb-icon-toggle ${this.followTimeMode ? 'is-active' : ''}` });
    followBtn.setAttribute('title', '簡易踏襲: 下の行の開始時刻を上の行の終了時刻に合わせる');
    followBtn.onclick = async () => {
      this.syncEntriesFromInputs();
      this.followTimeMode = !this.followTimeMode;
      if (this.followTimeMode) this.applyFollowTimes();
      this.plugin.settings.followTimeMode = this.followTimeMode;
      await this.plugin.saveSettings();
      this.render();
    };
    const plannedBtn = iconToggles.createEl('button', { text: '予定', cls: `tsb-icon-toggle ${this.plannedMode ? 'is-active' : ''}` });
    plannedBtn.type = 'button';
    plannedBtn.setAttribute('title', '予定ラベル: 生産予定時間 / 非生産予定時間');
    plannedBtn.onclick = () => {
      this.syncEntriesFromInputs();
      this.plannedMode = !this.plannedMode;
      plannedBtn.toggleClass('is-active', this.plannedMode);
      this.updatePreview();
      this.persistHeaderDisplaySettings();
    };
    const relativeDateBtn = iconToggles.createEl('button', { text: '相対', cls: `tsb-icon-toggle ${this.relativeDateMode ? 'is-active' : ''}` });
    relativeDateBtn.type = 'button';
    relativeDateBtn.setAttribute('title', '相対日付: 今日/明日/昨日/+2/-2');
    relativeDateBtn.onclick = () => {
      this.syncEntriesFromInputs();
      this.relativeDateMode = !this.relativeDateMode;
      relativeDateBtn.toggleClass('is-active', this.relativeDateMode);
      this.updatePreview();
      this.persistHeaderDisplaySettings();
    };
    const leftDatePillBtn = iconToggles.createEl('button', { text: '左の日付枠', cls: `tsb-icon-toggle tsb-left-date-pill-toggle-editor-v01040 tsb-left-date-pill-button-toggle-v01041 tsb-left-date-pill-button-compatible-v01041 ${this.showLeftDatePill !== false ? 'is-active tsb-left-date-pill-button-active-state-v01041' : ''}` });
    leftDatePillBtn.type = 'button';
    leftDatePillBtn.setAttribute('aria-label', '左の日付枠を表示');
    leftDatePillBtn.setAttribute('aria-pressed', this.showLeftDatePill !== false ? 'true' : 'false');
    leftDatePillBtn.setAttribute('title', '左の日付枠を表示');
    leftDatePillBtn.onclick = () => {
      this.syncEntriesFromInputs();
      this.showLeftDatePill = this.showLeftDatePill === false;
      leftDatePillBtn.toggleClass('is-active', this.showLeftDatePill !== false);
      leftDatePillBtn.toggleClass('tsb-left-date-pill-button-active-state-v01041', this.showLeftDatePill !== false);
      leftDatePillBtn.setAttribute('aria-pressed', this.showLeftDatePill !== false ? 'true' : 'false');
      this.updatePreview();
      this.persistHeaderDisplaySettings();
    };

    const completionFilter = this.getCompletionFilter();
    const taskModeWrap = toolbar.createDiv({ cls: `tsb-task-mode-switch tsb-completion-filter-v01017 ${mobileMode ? '' : 'tsb-pc-editor-compact-toolbar-row-v01035'}` });
    const openTaskBtn = taskModeWrap.createEl('button', { text: '未完了表示', cls: `tsb-mini-button ${completionFilter.showIncomplete ? 'is-active' : ''}` });
    openTaskBtn.type = 'button';
    openTaskBtn.onclick = () => {
      this.toggleCompletionFilter('incomplete');
    };
    const doneTaskBtn = taskModeWrap.createEl('button', { text: '完了表示', cls: `tsb-mini-button ${completionFilter.showCompleted ? 'is-active' : ''}` });
    doneTaskBtn.type = 'button';
    doneTaskBtn.onclick = () => {
      this.toggleCompletionFilter('completed');
    };
    const taskSortWrap = toolbar.createDiv({ cls: `tsb-field-inline tsb-task-sort-v01018 ${mobileMode ? '' : 'tsb-pc-editor-task-order-inline-v01035'}` });
    taskSortWrap.createEl('label', { text: 'タスク順' });
    const taskSortSelect = taskSortWrap.createEl('select');
    taskSortSelect.setAttribute('aria-label', 'タスク表示順');
    [
      ['manual', '手動'],
      ['createdAsc', '作成↑'],
      ['createdDesc', '作成↓'],
      ['kanaAsc', 'かな↑'],
      ['kanaDesc', 'かな↓'],
      ['priorityAsc', '優先↑'],
      ['priorityDesc', '優先↓']
    ].forEach(([value, label]) => {
      const opt = taskSortSelect.createEl('option', { value, text: label });
      if (normalizeTaskSortMode(this.taskSortMode) === value) opt.selected = true;
    });
    taskSortSelect.onchange = () => {
      this.syncEntriesFromInputs();
      this.taskSortMode = normalizeTaskSortMode(taskSortSelect.value);
      this.updatePreview();
      this.renderRows();
      this.persistHeaderDisplaySettings();
    };

    const help = rootEl.createDiv({ cls: 'tsb-builder-help' });
    help.setText('日付は今日が既定。⏱で00/15/30/45。🔗で下行の開始と上行の終了を連動。生産/非生産で予定時間を集計。時刻は26:00のような日付繰越にも対応。');

    if (!mobileMode) createSnapshotBar();

    const addScheduleEntry = () => {
      this.syncEntriesFromInputs();
      if (this.followTimeMode) this.applyFollowTimes();
      const prev = this.entries[this.entries.length - 1] || null;
      const next = this.createEmptyEntryFromPrevious(prev);
      if (!this.followTimeMode) next.time = '';
      this.entries.push(next);
      this.mobileExpandedRowIndex = this.entries.length - 1;
      this.pendingFocus = { type: 'entry', index: this.entries.length - 1 };
      if (this.followTimeMode) this.applyFollowTimes();
      this.scheduleAutosave();
      this.render();
    };

    if (mobileMode) {
      const mobileTopActions = rootEl.createDiv({ cls: 'tsb-mobile-row-add-actions tsb-mobile-controls-restore-v01012' });
      const mobileTopAddBtn = mobileTopActions.createEl('button', { text: '予定を追加', cls: 'tsb-mobile-row-add-button' });
      mobileTopAddBtn.type = 'button';
      mobileTopAddBtn.onclick = addScheduleEntry;
    }

    const editorLayout = rootEl.createDiv({ cls: `tsb-editor-layout-v01021 ${mobileMode ? 'tsb-editor-layout-mobile-v01021' : 'tsb-editor-layout-desktop-v01021'}` });
    const editorPane = editorLayout.createDiv({ cls: `tsb-editor-main-pane-v01021 ${mobileMode ? '' : 'tsb-editor-no-overflow-v01022'}` });

    this.table = editorPane.createDiv({ cls: mobileMode ? 'tsb-mobile-card-list' : 'tsb-form-table tsb-desktop-grid-table' });
    this.renderRows();

    const actions = editorPane.createDiv({ cls: 'tsb-builder-actions tsb-card-list-actions-v01021' });
    const addBtn = actions.createEl('button', { text: mobileMode ? '予定を追加' : '+ 行を追加', cls: mobileMode ? 'tsb-mobile-row-add-button tsb-mobile-controls-restore-v01012' : '' });
    addBtn.type = 'button';
    addBtn.onclick = addScheduleEntry;

    const todayBtn = actions.createEl('button', { text: '今日を全行に適用' });
    todayBtn.onclick = () => {
      this.syncEntriesFromInputs();
      const d = todayISO();
      this.entries.forEach(e => e.date = d);
      this.render();
    };

    const clearEmptyBtn = actions.createEl('button', { text: '空行を削除' });
    clearEmptyBtn.onclick = () => {
      this.syncEntriesFromInputs();
      this.entries = this.entries.filter(e => normalizeTime(e.time) || String(e.duration || '').trim() || String(e.content || '').trim());
      if (!this.entries.length) this.entries = [{ date: todayISO(), priority: '', productive: false, unproductive: false, allDay: false, time: '', duration: '', content: '', tasks: [] }];
      this.mobileExpandedRowIndex = this.entries.length ? 0 : null;
      this.render();
    };

    const clearAllBtn = actions.createEl('button', { text: '全行クリア', cls: 'tsb-danger' });
    clearAllBtn.onclick = () => {
      this.entries = [{ date: todayISO(), priority: '', productive: false, unproductive: false, allDay: false, time: '', duration: '', content: '', tasks: [] }];
      this.mobileExpandedRowIndex = 0;
      this.render();
    };

    const footer = rootEl.createDiv({ cls: 'tsb-footer-actions tsb-sticky-actions-v01021' });
    const saveBtn = footer.createEl('button', { text: '保存', cls: 'mod-cta' });
    saveBtn.onclick = async () => this.saveSchedule();

    const closeBtn = footer.createEl('button', { text: '閉じる' });
    closeBtn.onclick = () => this.close();
  }

  getSaveEntries() {
    return (this.entries || [])
      .map(e => ({ ...e, tasks: pruneEmptyTasks(e.tasks || []) }))
      .filter(e => e.allDay || normalizeTime(e.time) || String(e.content || '').trim() || (e.tasks || []).length);
  }

  createEmptyEntryFromPrevious(prev = null) {
    const normalized = prev ? normalizeEntry(prev) : null;
    return {
      date: normalized && normalized.date ? normalized.date : todayISO(),
      priority: '',
      productive: false,
      unproductive: false,
      allDay: false,
      time: normalized && !normalized.allDay ? this.entryEndTime(normalized) : '',
      duration: '',
      content: '',
      tasks: []
    };
  }

  insertEntryAfter(index) {
    this.syncEntriesFromInputs();
    const insertAt = Math.max(0, Math.min(Number(index) + 1, this.entries.length));
    const prev = this.entries[Math.max(0, insertAt - 1)] || null;
    this.entries.splice(insertAt, 0, this.createEmptyEntryFromPrevious(prev));
    this.mobileExpandedRowIndex = insertAt;
    this.pendingFocus = { type: 'entry', index: insertAt };
    if (this.followTimeMode) this.applyFollowTimes(insertAt);
    this.scheduleAutosave();
    this.render();
  }

  getBlockOptions(syncId) {
    return {
      showHeader: !!this.headerEnabled,
      title: this.headerTitle,
      preset: this.previewPreset,
      productiveBg: this.productiveBg,
      // tsb-half-productivity-bg-v01024
      semiProductiveBg: this.semiProductiveBg,
      unproductiveBg: this.unproductiveBg,
      syncId,
      planned: this.plannedMode,
      relativeDate: this.relativeDateMode,
      showLeftDatePill: this.showLeftDatePill !== false,
      taskSort: this.taskSortMode
    };
  }

  async saveSchedule() {
    this.syncEntriesFromInputs();
    if (this.followTimeMode) this.applyFollowTimes();
    if (!this.syncId) this.syncId = generateSyncId();
    const sourceEntries = this.getSaveEntries();
    if (!sourceEntries.length) {
      new Notice('予定が空です。時刻か内容を入力してください。');
      return;
    }
    this.plugin.settings.preset = this.previewPreset;
    await this.plugin.saveSettings();
    const markdown = buildCodeBlock(sourceEntries, this.getBlockOptions(this.syncId));
    const savedBlock = replaceBlock(this.editor, this.mode === 'edit' ? this.currentBlock : null, markdown);
    this.currentBlock = savedBlock;
    this.mode = 'edit';
    this.allBlocks = this.editor ? findAllTimeScheduleBlocks(this.editor) : [];
    if (this.syncIdInput) this.syncIdInput.value = this.syncId;
    new Notice('Time schedule saved.');
  }

  async saveSnapshot() {
    this.syncEntriesFromInputs();
    if (this.followTimeMode) this.applyFollowTimes();
    const sourceEntries = this.getSaveEntries();
    if (!sourceEntries.length) {
      new Notice('保存する予定がありません。');
      return;
    }
    const first = sourceEntries.find(e => String(e.content || '').trim());
    const labelBase = cleanMetaValue(this.headerTitle) || (first ? cleanMetaValue(first.content).slice(0, 28) : 'Saved schedule');
    await this.plugin.saveScheduleSnapshot({
      label: labelBase,
      entries: sourceEntries,
      options: this.getBlockOptions(''),
      originalSyncId: this.syncId
    });
    new Notice('Schedule state saved.');
    this.render();
  }

  restoreSnapshot(snapshot) {
    this.syncEntriesFromInputs();
    this.entries = cloneEntries(snapshot.entries || []);
    this.headerEnabled = !!(snapshot.options && snapshot.options.showHeader);
    this.headerTitle = cleanMetaValue(snapshot.options && snapshot.options.title);
    this.previewPreset = snapshot.options && PRESETS[snapshot.options.preset] ? snapshot.options.preset : (this.plugin.settings.preset || 'softBlue');
    this.productiveBg = normalizeProductiveBg(snapshot.options && snapshot.options.productiveBg);
    // tsb-half-productivity-bg-v01024
    this.semiProductiveBg = normalizeSemiProductiveBg(snapshot.options && snapshot.options.semiProductiveBg);
    this.unproductiveBg = normalizeUnproductiveBg(snapshot.options && snapshot.options.unproductiveBg);
    this.plannedMode = !!(snapshot.options && snapshot.options.planned);
    this.relativeDateMode = !!(snapshot.options && snapshot.options.relativeDate);
    this.showLeftDatePill = !(snapshot.options && snapshot.options.showLeftDatePill === false);
    this.taskSortMode = normalizeTaskSortMode(snapshot.options && snapshot.options.taskSort);
    this.syncId = '';
    this.currentBlock = null;
    this.mode = 'new';
    this.mobileExpandedRowIndex = this.entries.length ? 0 : null;
    this.render();
    new Notice('保存状態を読み込みました。保存すると新しいIDで作成します。');
  }

  getMobileRowSummary(entry) {
    const normalized = normalizeEntry(entry);
    const isoDate = toIsoDate(normalized.date);
    const dateLabel = isoDate ? (isoDate === todayISO() ? '今日' : (this.relativeDateMode ? relativeDateLabel(isoDate) : (isoToLineDate(isoDate) || isoDate))) : '日付なし';
    const timeLabel = normalized.allDay ? '終日' : (normalized.time ? normalizeTime(normalized.time) : '時刻なし');
    const title = String(normalized.content || '予定').trim();
    const duration = normalized.allDay ? '日付のみ' : (normalizeDuration(normalized.duration || '') || '時間なし');
    // tsb-half-productivity-editor-v01024
    const work = normalized.productive ? '生産' : (normalized.semiProductive ? '半生産' : (normalized.unproductive ? '非生産' : '未分類'));
    const priority = ['!!!', '!!', '!'].includes(String(normalized.priority || '')) ? normalized.priority : '';
    const incompleteChildTaskCount = countIncompleteDescendantTasks(normalized.tasks || []);
    return {
      dateLabel,
      timeLabel,
      title,
      duration,
      work,
      priority,
      taskMarker: incompleteChildTaskCount > 0 ? formatTaskCountBadge(incompleteChildTaskCount) : '○',
      taskMarkerLabel: getTaskIndicatorLabel(incompleteChildTaskCount),
      taskMarkerClass: incompleteChildTaskCount > 0 ? 'has-tasks has-incomplete-tasks' : 'no-tasks no-incomplete-tasks'
    };
  }

  renderRows() {
    this.table.empty();
    this.rowInputs = [];
    const mobileMode = isMobileLayout(this.table);
    this.table.toggleClass('tsb-mobile-card-list', mobileMode);
    this.table.toggleClass('tsb-form-table', !mobileMode);
    this.table.toggleClass('tsb-desktop-grid-table', !mobileMode);
    if (!mobileMode) {
      const header = this.table.createDiv({ cls: 'tsb-form-header' });
      // tsb-half-productivity-editor-v01024
      ['日付', '開始', '時間', '分', '予定名', '優先度', '生産', '半生産', '非生産', '終日', '操作'].forEach(text => header.createDiv({ text }));
    }
    if (this.mobileExpandedRowIndex != null && !Number.isFinite(this.mobileExpandedRowIndex)) this.mobileExpandedRowIndex = 0;
    if (this.entries.length && this.mobileExpandedRowIndex != null) this.mobileExpandedRowIndex = Math.max(0, Math.min(this.mobileExpandedRowIndex, this.entries.length - 1));
    this.entries.forEach((entry, index) => {
      entry = normalizeEntry(entry);
      this.entries[index] = entry;
      entry.tasks = Array.isArray(entry.tasks) ? entry.tasks.map(normalizeTask) : [];
      const hasExistingTasks = pruneEmptyTasks(entry.tasks || []).length > 0;
      const isExpanded = !mobileMode || index === this.mobileExpandedRowIndex;
      const row = this.table.createDiv({ cls: mobileMode ? `tsb-mobile-card tsb-schedule-card-v01021 tsb-compact-row-v01022 tsb-focus-expanded-v01022 tsb-row-click-task-toggle-v01023 ${entry.allDay ? 'is-all-day' : ''} ${isExpanded ? 'is-expanded' : 'is-collapsed'}` : `tsb-form-row tsb-desktop-grid-editor-row tsb-schedule-card-v01021 tsb-compact-row-v01022 tsb-focus-expanded-v01022 tsb-row-click-task-toggle-v01023 ${entry.allDay ? 'is-all-day' : ''}` });
      if (mobileMode) {
        const summary = this.getMobileRowSummary(entry);
        const summaryEl = row.createDiv({ cls: 'tsb-mobile-card-summary' });
        summaryEl.setAttribute('role', 'button');
        summaryEl.setAttribute('tabindex', '0');
        summaryEl.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');
        summaryEl.createSpan({ cls: 'tsb-mobile-summary-index', text: String(index + 1) });
        summaryEl.createSpan({ cls: 'tsb-mobile-summary-date', text: summary.dateLabel });
        summaryEl.createSpan({ cls: 'tsb-mobile-summary-time', text: summary.timeLabel });
        summaryEl.createSpan({ cls: 'tsb-mobile-summary-title', text: summary.title });
        const summaryMeta = summaryEl.createSpan({ cls: 'tsb-mobile-summary-meta' });
        summaryMeta.createSpan({ cls: 'tsb-mobile-summary-work', text: summary.work });
        if (summary.priority) summaryMeta.createSpan({ cls: 'tsb-mobile-summary-priority', text: summary.priority });
        summaryMeta.createSpan({ cls: 'tsb-mobile-summary-duration', text: summary.duration });
        const summaryTask = summaryMeta.createSpan({ cls: `tsb-mobile-summary-task tsb-task-count-badge-v0112 ${summary.taskMarkerClass}`, text: summary.taskMarker });
        summaryTask.setAttribute('title', summary.taskMarkerLabel);
        summaryTask.setAttribute('aria-label', summary.taskMarkerLabel);
        const toggleMobileRow = () => {
          this.syncEntriesFromInputs();
          this.mobileExpandedRowIndex = index;
          this.render();
        };
        summaryEl.onclick = (event) => {
          if (isInteractiveTarget(event)) return;
          event.stopPropagation();
          toggleMobileRow();
        };
        summaryEl.onkeydown = (event) => {
          if (event.key !== 'Enter' && event.key !== ' ') return;
          event.preventDefault();
          event.stopPropagation();
          toggleMobileRow();
        };
      }
      const editorEl = row.createDiv({ cls: mobileMode ? 'tsb-mobile-card-body tsb-mobile-compact-card-body tsb-row-editor' : 'tsb-row-editor' });
      const createRowField = (cls, label, parent = editorEl) => {
        const field = parent.createDiv({ cls: `tsb-row-field ${mobileMode ? 'tsb-mobile-field' : ''} ${cls}` });
        field.createSpan({ cls: 'tsb-mobile-label', text: label });
        return field;
      };
      const createGroupedField = (parent, cls, label) => {
        const field = parent.createDiv({ cls: `tsb-row-field ${mobileMode ? 'tsb-mobile-field' : ''} ${cls}` });
        field.createSpan({ cls: 'tsb-mobile-label', text: label });
        return field;
      };
      row.setAttribute('draggable', 'true');
      row.addEventListener('dragstart', (event) => {
        this.syncEntriesFromInputs();
        event.dataTransfer.setData('text/plain', String(index));
        event.dataTransfer.effectAllowed = 'move';
      });
      row.addEventListener('dragover', (event) => event.preventDefault());
      row.addEventListener('drop', (event) => {
        event.preventDefault();
        const from = Number(event.dataTransfer.getData('text/plain'));
        if (!Number.isFinite(from) || from === index) return;
        this.syncEntriesFromInputs();
        const [moved] = this.entries.splice(from, 1);
        this.entries.splice(index, 0, moved);
        this.mobileExpandedRowIndex = index;
        if (this.followTimeMode) this.applyFollowTimes();
        this.render();
      });

      const dateRow = mobileMode ? editorEl.createDiv({ cls: 'tsb-mobile-inline-group tsb-mobile-date-row tsb-mobile-compact-meta' }) : editorEl;
      const timeRow = mobileMode ? editorEl.createDiv({ cls: 'tsb-mobile-inline-group tsb-mobile-time-row tsb-mobile-time-duration-inline tsb-mobile-date-time-grid' }) : editorEl;
      const secondaryRow = mobileMode ? editorEl.createDiv({ cls: 'tsb-mobile-inline-group tsb-mobile-secondary-row tsb-mobile-status-inline' }) : editorEl;
      const allDayNow = !!entry.allDay;

      const dateField = createRowField('tsb-row-date-section', '日付', dateRow);
      const date = dateField.createEl('input', { type: 'date', cls: 'tsb-form-date' });
      date.value = toIsoDate(entry.date) || todayISO();
      date.setAttribute('aria-label', '日付');
      if (mobileMode) {
        date.addClass('tsb-mobile-sheet-native');
        this.createMobileSheetButton(dateField, '日付', isoToLineDate(date.value) || date.value, (btn) => {
          this.openMobileBottomSheet('日付', (body) => {
            const input = body.createEl('input', { type: 'date' });
            input.value = date.value || todayISO();
            return { input };
          }, ({ input }) => {
            date.value = input.value || todayISO();
            btn.setText(isoToLineDate(date.value) || date.value);
            onAnyRowChange();
          });
        });
      }

      let time = null;
      let timeHour = null;
      let timeMinute = null;
      const displayTime = normalizeTime(entry.time || '');
      const disabledByFollow = false;
      const splitTimeMode = this.simpleTimeMode || isMobileLayout();
      const startField = createRowField('tsb-row-start-section', '開始', mobileMode ? dateRow : editorEl);
      if (splitTimeMode) {
        const tw = startField.createDiv({ cls: 'tsb-time-select-wrap tsb-form-start' });
        if (mobileMode) tw.addClass('tsb-mobile-sheet-native');
        const parts = timeParts(displayTime);
        timeHour = tw.createEl('select');
        timeHour.addClass('tsb-form-start-hour');
        timeHour.setAttribute('aria-label', '開始時');
        timeHour.createEl('option', { value: '', text: '--' });
        for (let h = 0; h <= 30; h++) {
          const value = pad2(h);
          const opt = timeHour.createEl('option', { value, text: value });
          if (value === parts.hour) opt.selected = true;
        }
        tw.createSpan({ cls: 'tsb-time-sep', text: ':' });
        timeMinute = tw.createEl('select');
        timeMinute.addClass('tsb-form-start-minute');
        timeMinute.setAttribute('aria-label', '開始分');
        const minuteChoices = this.simpleTimeMode ? ['00', '15', '30', '45'] : Array.from({ length: 60 }, (_, i) => pad2(i));
        minuteChoices.forEach(value => {
          const opt = timeMinute.createEl('option', { value, text: value });
          if (value === parts.minute) opt.selected = true;
        });
        ensureMinuteOption(timeMinute, parts.minute);
        if (parts.minute) timeMinute.value = parts.minute;
        timeHour.disabled = disabledByFollow;
        timeMinute.disabled = disabledByFollow;
      } else {
        time = startField.createEl('input', { type: 'text', placeholder: '09:00 / 26:00', cls: 'tsb-form-start' });
        time.value = displayTime;
        time.inputMode = 'numeric';
        time.disabled = disabledByFollow;
        time.setAttribute('aria-label', '開始時刻');
      }
      if (mobileMode) {
        this.createMobileSheetButton(startField, '開始', allDayNow ? '終日' : (displayTime || '時刻なし'), (btn) => {
          this.openMobileBottomSheet('開始時刻', (body) => {
            const wrap = body.createDiv({ cls: 'tsb-mobile-sheet-time' });
            const hour = wrap.createEl('select');
            hour.createEl('option', { value: '', text: '--' });
            for (let h = 0; h <= 30; h++) hour.createEl('option', { value: pad2(h), text: pad2(h) });
            wrap.createSpan({ text: ':' });
            const minute = wrap.createEl('select');
            const current = timeParts(this.getTimeFromRow({ time, timeHour, timeMinute }) || displayTime);
            Array.from({ length: 60 }, (_, i) => pad2(i)).forEach(value => minute.createEl('option', { value, text: value }));
            hour.value = current.hour || '';
            minute.value = current.minute || '00';
            return { hour, minute };
          }, ({ hour, minute }) => {
            this.setTimeToRow({ time, timeHour, timeMinute }, combineTimeParts(hour.value, minute.value));
            btn.setText(this.getTimeFromRow({ time, timeHour, timeMinute }) || '時刻なし');
            onAnyRowChange('time');
          });
        }, allDayNow);
      }

      const parts = durationParts(entry.duration || '');
      const durationGroup = (mobileMode ? timeRow : editorEl).createDiv({ cls: `tsb-row-duration-group tsb-row-duration-group-section ${mobileMode ? 'tsb-mobile-duration-compact' : ''}` });
      durationGroup.createSpan({ cls: 'tsb-mobile-label tsb-group-label', text: '所要時間' });
      const hourField = createGroupedField(durationGroup, 'tsb-row-duration-hour-section', '時間');
      const hours = hourField.createEl('input', { type: 'text', placeholder: 'h', cls: 'tsb-form-duration-hour' });
      hours.inputMode = 'decimal';
      hours.value = parts.hours ? String(parts.hours) : '';
      hours.setAttribute('aria-label', '所要時間 時');

      const minuteField = createGroupedField(durationGroup, 'tsb-row-duration-minute-section', '分');
      const minutes = minuteField.createEl('input', { type: 'text', placeholder: 'm', cls: 'tsb-form-duration-minute' });
      minutes.inputMode = 'numeric';
      minutes.value = parts.minutes ? String(parts.minutes) : '';
      minutes.setAttribute('aria-label', '所要時間 分');
      if (mobileMode) {
        hourField.addClass('tsb-mobile-sheet-native');
        minuteField.addClass('tsb-mobile-sheet-native');
        this.createMobileSheetButton(durationGroup, '所要時間', allDayNow ? '終日' : (normalizeDuration(entry.duration || '') || '時間なし'), (btn) => {
          this.openMobileBottomSheet('所要時間', (body) => {
            const wrap = body.createDiv({ cls: 'tsb-mobile-sheet-duration' });
            const h = wrap.createEl('input', { type: 'number', placeholder: 'h' });
            h.min = '0';
            h.inputMode = 'numeric';
            h.value = hours.value || '';
            const m = wrap.createEl('input', { type: 'number', placeholder: 'm' });
            m.min = '0';
            m.inputMode = 'numeric';
            m.value = minutes.value || '';
            return { h, m };
          }, ({ h, m }) => {
            hours.value = String(Math.max(0, intFromInput(h.value)) || '');
            minutes.value = String(Math.max(0, intFromInput(m.value)) || '');
            this.normalizeMinuteOverflow(hours, minutes);
            const next = minutesToDuration((intFromInput(hours.value) * 60) + intFromInput(minutes.value));
            btn.setText(next || '時間なし');
            onAnyRowChange('duration');
          });
        }, allDayNow);
      }

      const contentWrap = editorEl.createDiv({ cls: 'tsb-row-field tsb-content-and-tasks tsb-row-content-section' });
      contentWrap.createSpan({ cls: 'tsb-mobile-label', text: '予定名' });
      const content = contentWrap.createEl('input', { type: 'text', placeholder: 'シャワー→予定作成' });
      content.addClass('tsb-schedule-main-input');
      content.dataset.tsbEntryIndex = String(index);
      content.value = entry.content || '';
      const childTaskControl = contentWrap.createEl('button', { text: '子タスク', cls: 'tsb-mini-button tsb-editor-child-task-control-v01032 tsb-mobile-editor-child-task-control-v01032 tsb-pc-editor-hide-child-task-button-v01035' });
      childTaskControl.type = 'button';
      childTaskControl.setAttribute('aria-label', '子タスク編集');
      childTaskControl.setAttribute('aria-expanded', 'false');

      const priorityField = createRowField('tsb-row-priority-section', '優先度', mobileMode ? timeRow : editorEl);
      const priority = priorityField.createEl('select');
      priority.addClass('tsb-form-priority');
      priority.setAttribute('aria-label', '優先度');
      [
        ['', 'なし'],
        ['!!!', '!!!'],
        ['!!', '!!'],
        ['!', '!']
      ].forEach(([value, label]) => {
        const opt = priority.createEl('option', { value, text: label });
        if (value === String(entry.priority || '')) opt.selected = true;
      });

      const statusGroup = (mobileMode ? secondaryRow : editorEl).createDiv({ cls: `tsb-row-status-group tsb-row-status-group-section ${mobileMode ? 'tsb-mobile-status-inline tsb-sp-editor-productivity-four-column-v01037' : 'tsb-pc-editor-productivity-inline-v01035'}` });
      statusGroup.createSpan({ cls: 'tsb-mobile-label tsb-group-label', text: mobileMode ? '生産 / 半生産 / 非生産 / 終日' : '生産/半生産/非生産/終日' });
      const productiveButton = statusGroup.createEl('button', { text: '生産', cls: `tsb-icon-toggle tsb-work-toggle ${entry.productive ? 'is-active' : ''}` });
      productiveButton.addClass('tsb-row-work-section');
      productiveButton.setAttribute('title', 'この行を生産時間として集計');
      productiveButton.setAttribute('aria-label', '生産');
      productiveButton.type = 'button';
      productiveButton.dataset.active = entry.productive ? '1' : '0';

      // tsb-half-productivity-editor-v01024
      // tsb-half-productive-v01024
      // tsb-semi-productive-v01024
      const semiProductiveButton = statusGroup.createEl('button', { text: '半生産', cls: `tsb-icon-toggle tsb-semi-productive-toggle ${entry.semiProductive ? 'is-active' : ''}` });
      semiProductiveButton.addClass('tsb-row-semi-productive-section');
      semiProductiveButton.setAttribute('title', 'この行を半生産時間として集計');
      semiProductiveButton.setAttribute('aria-label', '半生産');
      semiProductiveButton.type = 'button';
      semiProductiveButton.dataset.active = entry.semiProductive ? '1' : '0';

      const unproductiveButton = statusGroup.createEl('button', { text: '非生産', cls: `tsb-icon-toggle tsb-unproductive-toggle ${entry.unproductive ? 'is-active' : ''}` });
      unproductiveButton.addClass('tsb-row-unproductive-section');
      unproductiveButton.setAttribute('title', 'この行を非生産時間として集計');
      unproductiveButton.setAttribute('aria-label', '非生産');
      unproductiveButton.type = 'button';
      unproductiveButton.dataset.active = entry.unproductive ? '1' : '0';

      const allDayButton = statusGroup.createEl('button', { text: '終日', cls: `tsb-icon-toggle tsb-all-day-toggle ${entry.allDay ? 'is-active' : ''}` });
      allDayButton.addClass('tsb-row-all-day-section');
      allDayButton.setAttribute('title', '終日予定。時間と所要時間を表示しません');
      allDayButton.setAttribute('aria-label', '終日');
      allDayButton.type = 'button';
      allDayButton.dataset.active = entry.allDay ? '1' : '0';

      const openTaskPanelForFocus = !!(this.pendingFocus && this.pendingFocus.type === 'task' && this.pendingFocus.entryIndex === index);
      // tsb-pc-editor-child-panel-open-default-v01035
      const taskPanelStateKey = String(index);
      const defaultDesktopTaskPanelOpen = !mobileMode && hasExistingTasks && !this.desktopTaskPanelOpenState.has(taskPanelStateKey);
      const initialTaskPanelOpen = openTaskPanelForFocus || defaultDesktopTaskPanelOpen || (!mobileMode && this.desktopTaskPanelOpenState.get(taskPanelStateKey) === true);
      row.toggleClass('is-task-panel-open', initialTaskPanelOpen);
      row.setAttribute('aria-expanded', initialTaskPanelOpen ? 'true' : 'false');
      childTaskControl.setAttribute('aria-expanded', initialTaskPanelOpen ? 'true' : 'false');
      childTaskControl.toggleClass('is-active', initialTaskPanelOpen);

      const taskPanel = (mobileMode ? editorEl : row).createDiv({ cls: `tsb-task-panel tsb-child-task-ui-v01023 ${initialTaskPanelOpen ? '' : 'is-collapsed'}` });
      taskPanel.addEventListener('click', (event) => event.stopPropagation());
      taskPanel.addEventListener('pointerdown', (event) => event.stopPropagation());
      taskPanel.addClass('tsb-task-click-shield-v01023');
      const taskTools = taskPanel.createDiv({ cls: 'tsb-task-panel-tools' });
      taskTools.createSpan({ cls: 'tsb-task-panel-label', text: '子タスク設定' });
      const taskDndEnabled = normalizeTaskSortMode(this.taskSortMode) === 'manual';
      taskPanel.toggleClass('tsb-task-dnd-disabled-panel', !taskDndEnabled);
      if (!taskDndEnabled) {
        taskTools.createSpan({ cls: 'tsb-task-dnd-disabled tsb-task-dnd-v01019', text: 'ドラッグは手動順のみ' });
      }
      const behaviorSelect = taskTools.createEl('select');
      const applyBehaviorToTasks = (taskArray, behavior) => {
        (taskArray || []).forEach(task => {
          task.behavior = normalizeTaskBehavior(behavior);
          task.pinned = task.behavior === 'fixed';
          applyBehaviorToTasks(task.children || [], behavior);
        });
      };
      const firstTaskBehavior = (this.entries[index].tasks || []).find(task => task && task.text);
      const initialBehavior = normalizeTaskBehavior(firstTaskBehavior ? firstTaskBehavior.behavior : 'move');
      [['move', '完了↓'], ['fixed', '固定'], ['hidden', '非表示']].forEach(([value, label]) => {
        const opt = behaviorSelect.createEl('option', { value, text: label });
        if (initialBehavior === value) opt.selected = true;
      });
      behaviorSelect.onchange = () => {
        this.syncEntriesFromInputs();
        applyBehaviorToTasks(this.entries[index].tasks || [], behaviorSelect.value);
        sortTasksInPlace(this.entries[index].tasks);
        renderTaskEditor();
        this.updatePreview();
      };
      const taskList = taskPanel.createDiv({ cls: 'tsb-task-editor-list' });
      const renderTaskEditor = () => {
        taskList.empty();
        const filter = this.getCompletionFilter();
        taskPanel.toggleClass('is-completed-mode', filter.showCompleted && !filter.showIncomplete);
        taskPanel.toggleClass('tsb-task-dnd-disabled-panel', !taskDndEnabled);
        const tasks = sortTasksInPlace(this.entries[index].tasks || []);
        this.entries[index].tasks = tasks;
        let pointerDrag = null;
        const clearTaskDropState = () => {
          taskList.querySelectorAll('.tsb-task-editor-row').forEach(el => {
            el.removeClass('is-task-drop-before');
            el.removeClass('is-task-drop-after');
            el.removeClass('is-task-drop-child');
            el.removeClass('is-task-drop-invalid');
          });
        };
        const taskPathFromRow = (targetRow) => String(targetRow.dataset.tsbTaskPath || '').split('.').map(Number).filter(Number.isFinite);
        let nativeDragPath = null;
        const taskDropPosition = (event, targetRow) => {
          const rect = targetRow.getBoundingClientRect();
          const y = rect.height ? (event.clientY - rect.top) / rect.height : 0.5;
          if (y < 0.28) return 'before';
          if (y > 0.72) return 'after';
          return 'child';
        };
        const applyTaskDropClass = (targetRow, position, valid) => {
          clearTaskDropState();
          targetRow.addClass(valid ? `is-task-drop-${position}` : 'is-task-drop-invalid');
        };
        const getTaskDrop = (target, event, sourcePath) => {
          const targetRow = target && target.closest ? target.closest('.tsb-task-editor-row') : null;
          if (!targetRow) return null;
          const targetPath = taskPathFromRow(targetRow);
          const position = taskDropPosition(event, targetRow);
          const valid = taskDndEnabled && canMoveTaskInTree(tasks, sourcePath, targetPath, position);
          return { targetRow, targetPath, position, valid };
        };
        const finishTaskDrop = (drop, sourcePath) => {
          clearTaskDropState();
          if (!drop || !drop.valid) return;
          if (moveTaskInTree(tasks, sourcePath, drop.targetPath, drop.position)) {
            renderTaskEditor();
            this.updatePreview();
            this.scheduleAutosave();
          }
        };
        const hasShownTasks = (taskArray) => (taskArray || []).some(task => {
          if (!task) return false;
          if (this.shouldShowTaskByCompletion(task)) return true;
          return hasShownTasks(task.children || []);
        });
        if (!tasks.length || !hasShownTasks(tasks)) {
          const emptyLabel = filter.showIncomplete && filter.showCompleted ? 'タスクなし' : (filter.showCompleted ? '完了タスクなし' : '未完了タスクなし');
          taskList.createDiv({ cls: 'tsb-task-empty', text: emptyLabel });
        }
        const renderTaskLevel = (taskArray, level, parentPath = []) => {
          sortTasksForDisplay(taskArray, true, this.taskSortMode).forEach((task) => {
            const taskIndex = taskArray.indexOf(task);
            if (taskIndex < 0) return;
            task.children = Array.isArray(task.children) ? task.children.map(child => normalizeTask(child, level + 1)) : [];
            const taskPath = [...parentPath, taskIndex];
            const showTask = this.shouldShowTaskByCompletion(task);
            if (!showTask) {
              if (task.children.length && level < 3) renderTaskLevel(task.children, level + 1, taskPath);
              return;
            }
            const taskRow = taskList.createDiv({ cls: 'tsb-task-editor-row' });
            taskRow.style.setProperty('--tsb-task-level', String(level - 1));
            taskRow.dataset.tsbTaskPath = taskPath.join('.');
            taskRow.dataset.tsbTaskLevel = String(level);
            const dragHandle = taskRow.createEl('button', { text: '↕', cls: 'tsb-task-drag-handle tsb-task-dnd-v01019' });
            dragHandle.type = 'button';
            dragHandle.disabled = !taskDndEnabled;
            dragHandle.draggable = taskDndEnabled;
            dragHandle.setAttribute('aria-label', taskDndEnabled ? 'タスクをドラッグして並べ替え' : 'タスクドラッグは手動順のみ有効');
            dragHandle.setAttribute('title', taskDndEnabled ? 'ドラッグでタスク移動' : 'ドラッグは手動順のみ');
            dragHandle.addEventListener('dragstart', (event) => {
              if (!taskDndEnabled) return;
              event.stopPropagation();
              taskRow.addClass('is-task-dragging');
              nativeDragPath = taskPath;
              event.dataTransfer.setData('application/x-tsb-task', JSON.stringify({ entryIndex: index, path: taskPath }));
              event.dataTransfer.effectAllowed = 'move';
            });
            dragHandle.addEventListener('dragend', (event) => {
              event.stopPropagation();
              nativeDragPath = null;
              taskRow.removeClass('is-task-dragging');
              clearTaskDropState();
            });
            dragHandle.addEventListener('pointerdown', (event) => {
              if (!taskDndEnabled || event.button > 0) return;
              event.stopPropagation();
              pointerDrag = { sourcePath: taskPath, startX: event.clientX, startY: event.clientY, dragging: false };
              const onPointerMove = (moveEvent) => {
                if (!pointerDrag) return;
                const distance = Math.abs(moveEvent.clientX - pointerDrag.startX) + Math.abs(moveEvent.clientY - pointerDrag.startY);
                if (distance < 8 && !pointerDrag.dragging) return;
                pointerDrag.dragging = true;
                moveEvent.preventDefault();
                taskRow.addClass('is-task-dragging');
                const target = document.elementFromPoint(moveEvent.clientX, moveEvent.clientY);
                const drop = getTaskDrop(target, moveEvent, pointerDrag.sourcePath);
                if (drop) applyTaskDropClass(drop.targetRow, drop.position, drop.valid);
                else clearTaskDropState();
              };
              const onPointerUp = (upEvent) => {
                document.removeEventListener('pointermove', onPointerMove);
                document.removeEventListener('pointerup', onPointerUp);
                document.removeEventListener('pointercancel', onPointerUp);
                taskRow.removeClass('is-task-dragging');
                if (pointerDrag && pointerDrag.dragging) {
                  upEvent.preventDefault();
                  upEvent.stopPropagation();
                  const target = document.elementFromPoint(upEvent.clientX, upEvent.clientY);
                  finishTaskDrop(getTaskDrop(target, upEvent, pointerDrag.sourcePath), pointerDrag.sourcePath);
                } else {
                  clearTaskDropState();
                }
                pointerDrag = null;
              };
              document.addEventListener('pointermove', onPointerMove, { passive: false });
              document.addEventListener('pointerup', onPointerUp);
              document.addEventListener('pointercancel', onPointerUp);
            });
            taskRow.addEventListener('dragover', (event) => {
              const raw = event.dataTransfer && event.dataTransfer.getData('application/x-tsb-task');
              if (!raw && !nativeDragPath) return;
              event.preventDefault();
              event.stopPropagation();
              const sourcePath = raw ? (JSON.parse(raw).path || []) : nativeDragPath;
              const drop = getTaskDrop(taskRow, event, sourcePath || []);
              if (drop) applyTaskDropClass(drop.targetRow, drop.position, drop.valid);
              event.dataTransfer.dropEffect = drop && drop.valid ? 'move' : 'none';
            });
            taskRow.addEventListener('dragleave', (event) => {
              event.stopPropagation();
              if (!taskList.contains(event.relatedTarget)) clearTaskDropState();
            });
            taskRow.addEventListener('drop', (event) => {
              const raw = event.dataTransfer && event.dataTransfer.getData('application/x-tsb-task');
              if (!raw && !nativeDragPath) return;
              event.preventDefault();
              event.stopPropagation();
              const source = raw ? JSON.parse(raw) : { entryIndex: index, path: nativeDragPath };
              if (Number(source.entryIndex) !== index) return clearTaskDropState();
              finishTaskDrop(getTaskDrop(taskRow, event, source.path || []), source.path || []);
              nativeDragPath = null;
            });
            const done = taskRow.createEl('input', { type: 'checkbox' });
            done.checked = !!task.done;
            done.onclick = (event) => event.stopPropagation();
            done.onchange = (event) => {
              event.stopPropagation();
              task.done = !!done.checked;
              renderTaskEditor();
              this.updatePreview();
            };
            const taskPriority = taskRow.createEl('select', { cls: 'tsb-task-priority-v01018' });
            taskPriority.setAttribute('aria-label', 'タスク優先度');
            [
              ['', '-'],
              ['!', '!'],
              ['!!', '!!'],
              ['!!!', '!!!']
            ].forEach(([value, label]) => {
              const opt = taskPriority.createEl('option', { value, text: label });
              if (value === normalizeTaskPriority(task.priority)) opt.selected = true;
            });
            taskPriority.onchange = () => {
              task.priority = normalizeTaskPriority(taskPriority.value);
              renderTaskEditor();
              this.updatePreview();
            };
            const taskInput = taskRow.createEl('input', { type: 'text', placeholder: level === 1 ? '子タスク' : `子タスク Lv${level}` });
            taskInput.dataset.tsbEntryIndex = String(index);
            taskInput.dataset.tsbTaskPath = taskPath.join('.');
            taskInput.value = task.text || '';
            const updateTaskText = () => { task.text = taskInput.value || ''; this.updatePreview(); };
            this.trackComposition(taskInput);
            taskInput.addEventListener('input', updateTaskText);
            taskInput.addEventListener('change', updateTaskText);
            taskInput.addEventListener('keydown', (event) => {
              if (event.key !== 'Enter' || this.isComposingEvent(event)) return;
              event.preventDefault();
              task.text = taskInput.value || '';
              const inheritedBehavior = normalizeTaskBehavior(task.behavior || behaviorSelect.value);
              const newTask = { text: '', done: false, priority: '', pinned: inheritedBehavior === 'fixed', behavior: inheritedBehavior, children: [] };
              let focusPath = null;
              if (event.shiftKey) {
                if (level >= 3) return;
                task.children = task.children || [];
                task.children.push(newTask);
                focusPath = [...taskPath, task.children.length - 1];
              } else {
                taskArray.splice(taskIndex + 1, 0, newTask);
                focusPath = [...parentPath, taskIndex + 1];
              }
              this.taskFilterIncomplete = true;
              renderTaskEditor();
              this.updatePreview();
              this.scheduleAutosave();
              this.deferFocus(() => this.focusTaskPath(index, focusPath));
            });
            const controls = taskRow.createDiv({ cls: 'tsb-task-editor-controls' });
            if (level < 3) {
              const addChild = controls.createEl('button', { text: '+子タスク', cls: 'tsb-mini-button' });
              addChild.type = 'button';
              addChild.onclick = () => {
                task.children = task.children || [];
                const inheritedBehavior = normalizeTaskBehavior(behaviorSelect.value);
                task.children.push({ text: '', done: false, priority: '', pinned: inheritedBehavior === 'fixed', behavior: inheritedBehavior, children: [] });
                const focusPath = [...taskPath, task.children.length - 1];
                this.taskFilterIncomplete = true;
                renderTaskEditor();
                this.updatePreview();
                this.scheduleAutosave();
                this.deferFocus(() => this.focusTaskPath(index, focusPath));
              };
            }
            const up = controls.createEl('button', { text: '↑', cls: 'tsb-mini-button tsb-sort-button' });
            up.type = 'button';
            up.disabled = taskIndex === 0;
            up.onclick = () => {
              if (taskIndex <= 0) return;
              [taskArray[taskIndex - 1], taskArray[taskIndex]] = [taskArray[taskIndex], taskArray[taskIndex - 1]];
              renderTaskEditor();
              this.updatePreview();
            };
            const down = controls.createEl('button', { text: '↓', cls: 'tsb-mini-button tsb-sort-button' });
            down.type = 'button';
            down.disabled = taskIndex === taskArray.length - 1;
            down.onclick = () => {
              if (taskIndex >= taskArray.length - 1) return;
              [taskArray[taskIndex], taskArray[taskIndex + 1]] = [taskArray[taskIndex + 1], taskArray[taskIndex]];
              renderTaskEditor();
              this.updatePreview();
            };
            const del = controls.createEl('button', { text: '×', cls: 'tsb-mini-button tsb-danger' });
            del.type = 'button';
            del.onclick = () => { taskArray.splice(taskIndex, 1); renderTaskEditor(); this.updatePreview(); };
            if (task.children.length && level < 3) renderTaskLevel(task.children, level + 1, taskPath);
          });
        };
        renderTaskLevel(tasks, 1);
      };
      renderTaskEditor();

      const setTaskPanelOpen = (open, seedEmptyTask = false) => {
        if (!mobileMode) this.desktopTaskPanelOpenState.set(taskPanelStateKey, !!open);
        taskPanel.toggleClass('is-collapsed', !open);
        row.toggleClass('is-task-panel-open', open);
        row.setAttribute('aria-expanded', open ? 'true' : 'false');
        childTaskControl.setAttribute('aria-expanded', open ? 'true' : 'false');
        childTaskControl.toggleClass('is-active', open);
        if (open && seedEmptyTask && !(this.entries[index].tasks || []).length) {
          const inheritedBehavior = normalizeTaskBehavior(behaviorSelect.value);
          this.entries[index].tasks = [{ text: '', done: false, priority: '', pinned: inheritedBehavior === 'fixed', behavior: inheritedBehavior, children: [] }];
          this.taskFilterIncomplete = true;
          renderTaskEditor();
          this.updatePreview();
          this.deferFocus(() => this.focusTaskPath(index, [0]));
        }
      };
      const toggleTaskPanel = () => setTaskPanelOpen(taskPanel.hasClass('is-collapsed'), true);
      childTaskControl.onclick = (event) => {
        event.preventDefault();
        event.stopPropagation();
        toggleTaskPanel();
      };
      row.addEventListener('click', (event) => {
        if (isInteractiveTarget(event)) return;
        if (!row.contains(event.target)) return;
        toggleTaskPanel();
      });

      const addTaskBtn = taskPanel.createEl('button', { text: '+ 子タスク追加', cls: 'tsb-mini-button' });
      addTaskBtn.type = 'button';
      addTaskBtn.onclick = () => {
        this.syncEntriesFromInputs();
        this.entries[index].tasks = this.entries[index].tasks || [];
        const inheritedBehavior = normalizeTaskBehavior(behaviorSelect.value);
        this.entries[index].tasks.push({ text: '', done: false, priority: '', pinned: inheritedBehavior === 'fixed', behavior: inheritedBehavior, children: [] });
        const focusPath = [this.entries[index].tasks.length - 1];
        this.taskFilterIncomplete = true;
        renderTaskEditor();
        this.updatePreview();
        this.scheduleAutosave();
        this.deferFocus(() => this.focusTaskPath(index, focusPath));
      };

      content.addEventListener('keydown', (event) => {
        // tsb-enter-create-v01017
        if (event.key !== 'Enter' || this.isComposingEvent(event)) return;
        event.preventDefault();
        this.syncEntriesFromInputs();
        if (event.shiftKey) {
          this.entries[index].tasks = this.entries[index].tasks || [];
          const inheritedBehavior = normalizeTaskBehavior(behaviorSelect.value);
          this.entries[index].tasks.push({ text: '', done: false, priority: '', pinned: inheritedBehavior === 'fixed', behavior: inheritedBehavior, children: [] });
          const focusPath = [this.entries[index].tasks.length - 1];
          this.taskFilterIncomplete = true;
          setTaskPanelOpen(true);
          renderTaskEditor();
          this.updatePreview();
          this.scheduleAutosave();
          this.deferFocus(() => this.focusTaskPath(index, focusPath));
          return;
        }
        this.insertEntryAfter(index);
      });

      const ops = editorEl.createDiv({ cls: `tsb-row-ops tsb-mobile-actions tsb-mobile-operation-inline tsb-row-ops-section` });
      ops.createSpan({ cls: 'tsb-mobile-label', text: '操作' });
      const up = ops.createEl('button', { text: '↑', cls: 'tsb-mini-button tsb-sort-button tsb-row-up' });
      up.type = 'button';
      up.disabled = index === 0;
      up.onclick = () => {
        this.syncEntriesFromInputs();
        [this.entries[index - 1], this.entries[index]] = [this.entries[index], this.entries[index - 1]];
        this.mobileExpandedRowIndex = index - 1;
        if (this.followTimeMode) this.applyFollowTimes();
        this.render();
      };
      const down = ops.createEl('button', { text: '↓', cls: 'tsb-mini-button tsb-sort-button tsb-row-down' });
      down.type = 'button';
      down.disabled = index === this.entries.length - 1;
      down.onclick = () => {
        this.syncEntriesFromInputs();
        [this.entries[index], this.entries[index + 1]] = [this.entries[index + 1], this.entries[index]];
        this.mobileExpandedRowIndex = index + 1;
        if (this.followTimeMode) this.applyFollowTimes();
        this.render();
      };
      const clear = ops.createEl('button', { text: 'クリア', cls: 'tsb-mini-button tsb-row-clear' });
      clear.type = 'button';
      clear.onclick = () => {
        date.value = todayISO();
        priority.value = '';
        if (time) time.value = '';
        if (timeHour) timeHour.value = '';
        if (timeMinute) timeMinute.value = '00';
        hours.value = '';
        minutes.value = '';
        content.value = '';
        productiveButton.dataset.active = '0';
        productiveButton.removeClass('is-active');
        // tsb-half-productivity-editor-v01024
        semiProductiveButton.dataset.active = '0';
        semiProductiveButton.removeClass('is-active');
        unproductiveButton.dataset.active = '0';
        unproductiveButton.removeClass('is-active');
        allDayButton.dataset.active = '0';
        allDayButton.removeClass('is-active');
        this.entries[index].tasks = [];
        renderTaskEditor();
        this.syncEntriesFromInputs();
        if (this.followTimeMode) this.applyFollowTimes();
        this.refreshInputsFromEntries();
        this.updatePreview();
      };
      const del = ops.createEl('button', { text: '削除', cls: 'tsb-mini-button tsb-danger tsb-row-delete' });
      del.type = 'button';
      del.onclick = () => {
        this.syncEntriesFromInputs();
        this.entries.splice(index, 1);
        if (!this.entries.length) this.entries.push({ date: todayISO(), priority: '', productive: false, unproductive: false, allDay: false, time: '', duration: '', content: '', tasks: [] });
        this.mobileExpandedRowIndex = Math.min(index, this.entries.length - 1);
        if (this.followTimeMode) this.applyFollowTimes();
        this.render();
      };
      if (mobileMode) {
        const addAfter = ops.createEl('button', { text: '予定追加', cls: 'tsb-mini-button tsb-mobile-row-add-button tsb-mobile-inline-add-v01032' });
        addAfter.type = 'button';
        addAfter.onclick = (event) => {
          event.preventDefault();
          event.stopPropagation();
          this.insertEntryAfter(index);
        };
      }

      const onAnyRowChange = (changedField) => {
        this.syncEntriesFromInputs();
        if (this.followTimeMode) {
          if (changedField === 'time' && index > 0) this.applyPreviousDurationFromStart(index);
          else this.applyFollowTimes(index + 1);
          this.refreshInputsFromEntries();
        }
        this.updatePreview();
      };

      productiveButton.onclick = () => {
        const next = productiveButton.dataset.active !== '1';
        productiveButton.dataset.active = next ? '1' : '0';
        productiveButton.toggleClass('is-active', next);
        if (next) {
          unproductiveButton.dataset.active = '0';
          unproductiveButton.removeClass('is-active');
          // tsb-half-productivity-editor-v01024
          semiProductiveButton.dataset.active = '0';
          semiProductiveButton.removeClass('is-active');
        }
        onAnyRowChange();
      };

      // tsb-half-productivity-editor-v01024
      semiProductiveButton.onclick = () => {
        const next = semiProductiveButton.dataset.active !== '1';
        semiProductiveButton.dataset.active = next ? '1' : '0';
        semiProductiveButton.toggleClass('is-active', next);
        if (next) {
          productiveButton.dataset.active = '0';
          productiveButton.removeClass('is-active');
          unproductiveButton.dataset.active = '0';
          unproductiveButton.removeClass('is-active');
        }
        onAnyRowChange();
      };

      unproductiveButton.onclick = () => {
        const next = unproductiveButton.dataset.active !== '1';
        unproductiveButton.dataset.active = next ? '1' : '0';
        unproductiveButton.toggleClass('is-active', next);
        if (next) {
          productiveButton.dataset.active = '0';
          productiveButton.removeClass('is-active');
          // tsb-half-productivity-editor-v01024
          semiProductiveButton.dataset.active = '0';
          semiProductiveButton.removeClass('is-active');
        }
        onAnyRowChange();
      };

      allDayButton.onclick = () => {
        this.syncEntriesFromInputs();
        const next = allDayButton.dataset.active !== '1';
        this.entries[index].allDay = next;
        this.mobileExpandedRowIndex = index;
        this.render();
      };

      const normalizeHoursInput = () => {
        const raw = String(hours.value || '').trim().toLowerCase().replace('時間', 'h');
        if (!raw) return;
        const num = Number(raw.replace(/h/g, ''));
        if (!Number.isFinite(num)) return;
        const h = Math.max(0, Math.trunc(num));
        const fractionalMin = Math.round((Math.max(0, num) - h) * 60);
        const hasCompletedDecimal = /^\d*\.\d+/.test(raw);
        if (hasCompletedDecimal || raw.includes('h')) {
          const currentMin = intFromInput(minutes.value);
          const nextMin = hasCompletedDecimal ? fractionalMin : currentMin;
          hours.value = h ? String(h) : '';
          minutes.value = nextMin ? String(nextMin) : '';
          this.normalizeMinuteOverflow(hours, minutes);
        }
      };

      hours.addEventListener('input', () => {
        normalizeHoursInput();
        onAnyRowChange('duration');
      });
      minutes.addEventListener('input', () => {
        const raw = String(minutes.value || '').trim().toLowerCase().replace('分', 'm');
        if (raw) {
          const n = Number(raw.replace(/min|m/g, ''));
          if (Number.isFinite(n)) minutes.value = String(Math.max(0, Math.round(n)) || '');
        }
        this.normalizeMinuteOverflow(hours, minutes);
        onAnyRowChange('duration');
      });

      [date, priority, content].forEach(input => input.addEventListener('input', onAnyRowChange));
      if (time) time.addEventListener('input', () => onAnyRowChange('time'));
      if (timeHour) timeHour.addEventListener('change', () => onAnyRowChange('time'));
      if (timeMinute) timeMinute.addEventListener('change', () => onAnyRowChange('time'));

      row.querySelectorAll('button,input,select,textarea').forEach(control => {
        control.addEventListener('click', event => event.stopPropagation());
        control.addEventListener('touchstart', event => event.stopPropagation(), { passive: true });
      });
      row.querySelectorAll('input,select,textarea').forEach(control => {
        this.trackComposition(control);
        const queueAutosave = (event) => {
          if (this.isComposingEvent(event)) return;
          this.scheduleAutosave();
        };
        control.addEventListener('change', queueAutosave);
        control.addEventListener('blur', queueAutosave);
      });

      // tsb-half-productivity-editor-v01024
      this.rowInputs.push({ date, priority, time, timeHour, timeMinute, hours, minutes, productiveButton, semiProductiveButton, unproductiveButton, allDayButton, content, entryIndex: index });
    });
    this.applyPendingFocus();
  }

  entryEndTime(entry) {
    const duration = durationToMinutes(entry && entry.duration);
    if (!entry || !entry.time || !duration) return entry && entry.time ? normalizeTime(entry.time) : '';
    return addMinutesToTime(entry.time, duration);
  }

  applyFollowTimes(fromIndex = 1) {
    if (!this.followTimeMode || !Array.isArray(this.entries)) return;
    for (let i = Math.max(1, fromIndex); i < this.entries.length; i++) {
      const prev = this.entries[i - 1];
      const end = this.entryEndTime(prev);
      if (end) this.entries[i].time = end;
    }
  }

  applyPreviousDurationFromStart(index) {
    if (!this.followTimeMode || index <= 0 || !this.entries[index - 1] || !this.entries[index]) return;
    const prev = this.entries[index - 1];
    const next = this.entries[index];
    const minutes = diffTimeForwardMinutes(prev.time, next.time);
    prev.duration = minutesToDuration(minutes);
  }

  getTimeFromRow(row) {
    if (row.time) return normalizeTime(row.time.value || '');
    if (row.timeHour) return combineTimeParts(row.timeHour.value, row.timeMinute ? row.timeMinute.value : '00');
    return '';
  }

  setTimeToRow(row, timeValue) {
    const t = normalizeTime(timeValue || '');
    if (row.time) {
      row.time.value = t;
      return;
    }
    if (row.timeHour) {
      const parts = timeParts(t);
      row.timeHour.value = parts.hour || '';
      if (row.timeMinute) {
        ensureMinuteOption(row.timeMinute, parts.minute);
        row.timeMinute.value = parts.minute || '00';
      }
    }
  }

  refreshInputsFromEntries() {
    if (!this.rowInputs) return;
    this.rowInputs.forEach((row, index) => {
      const entry = this.entries[index] || {};
      row.date.value = toIsoDate(entry.date) || todayISO();
      row.priority.value = ['!!!', '!!', '!'].includes(String(entry.priority || '')) ? entry.priority : '';
      this.setTimeToRow(row, entry.time || '');
      const parts = durationParts(entry.duration || '');
      row.hours.value = parts.hours ? String(parts.hours) : '';
      row.minutes.value = parts.minutes ? String(parts.minutes) : '';
      const normalized = normalizeEntry(entry);
      if (row.productiveButton) {
        row.productiveButton.dataset.active = normalized.productive ? '1' : '0';
        row.productiveButton.toggleClass('is-active', !!normalized.productive);
      }
      // tsb-half-productivity-editor-v01024
      if (row.semiProductiveButton) {
        row.semiProductiveButton.dataset.active = normalized.semiProductive ? '1' : '0';
        row.semiProductiveButton.toggleClass('is-active', !!normalized.semiProductive);
      }
      if (row.unproductiveButton) {
        row.unproductiveButton.dataset.active = normalized.unproductive ? '1' : '0';
        row.unproductiveButton.toggleClass('is-active', !!normalized.unproductive);
      }
      if (row.allDayButton) {
        row.allDayButton.dataset.active = normalized.allDay ? '1' : '0';
        row.allDayButton.toggleClass('is-active', !!normalized.allDay);
      }
      row.content.value = entry.content || '';
    });
  }

  normalizeMinuteOverflow(hoursInput, minutesInput) {
    const h = intFromInput(hoursInput.value);
    const m = intFromInput(minutesInput.value);
    const carry = Math.floor(m / 60);
    const rest = m % 60;
    if (m >= 60) {
      hoursInput.value = String(h + carry);
      minutesInput.value = rest ? String(rest) : '';
    }
  }

  syncEntriesFromInputs(preserveTasks = true) {
    if (!this.rowInputs) return;
    const existing = this.entries || [];
    this.entries = this.rowInputs.map((row, index) => {
      const hours = intFromInput(row.hours ? row.hours.value : '');
      const minutes = intFromInput(row.minutes ? row.minutes.value : '');
      const timeValue = this.getTimeFromRow(row);
      const current = existing[index] || {};
      const allDay = !!(row.allDayButton && row.allDayButton.dataset.active === '1');
      return {
        date: row.date.value || todayISO(),
        priority: ['!!!', '!!', '!'].includes(row.priority ? row.priority.value : '') ? row.priority.value : '',
        // tsb-half-productivity-editor-v01024
        productive: !!(row.productiveButton && row.productiveButton.dataset.active === '1'),
        semiProductive: !!(row.semiProductiveButton && row.semiProductiveButton.dataset.active === '1'),
        unproductive: !!(row.unproductiveButton && row.unproductiveButton.dataset.active === '1'),
        allDay,
        time: allDay && current.time && !timeValue ? normalizeTime(current.time) : normalizeTime(timeValue),
        duration: allDay && current.duration && !hours && !minutes ? normalizeDuration(current.duration) : minutesToDuration((hours * 60) + minutes),
        content: row.content.value || '',
        tasks: preserveTasks ? (Array.isArray(current.tasks) ? current.tasks : []) : (current.tasks || [])
      };
    });
  }

  updatePreview() {
    this.syncEntriesFromInputs();
    if (this.followTimeMode) this.applyFollowTimes();
    if (!this.previewEl) return;
    renderSchedule(this.previewEl, this.entries, this.plugin.settings, this.previewPreset, { showHeader: !!this.headerEnabled, title: this.headerTitle, syncId: this.syncId, planned: this.plannedMode, relativeDate: this.relativeDateMode, showLeftDatePill: this.showLeftDatePill !== false, taskSort: this.taskSortMode, productiveBg: this.productiveBg, unproductiveBg: this.unproductiveBg, disableMobileBlockWidth: true });
  }
}

class TimeScheduleDiffModal extends Modal {
  constructor(app, plugin, editor, preferredMode, explicitBlock) {
    super(app);
    this.plugin = plugin;
    this.editor = editor;
    this.currentBlock = explicitBlock || (editor ? findCurrentDiffBlock(editor) : null);
    this.mode = preferredMode || (this.currentBlock ? 'edit' : 'new');
    const parsed = this.currentBlock ? parseDiffBlock(this.currentBlock.source) : { date: todayISO(), scope: 'file' };
    this.date = parsed.date || todayISO();
    this.scope = parsed.scope === 'vault' ? 'vault' : 'file';
    this.view = parsed.view === 'daily' ? 'daily' : '';
    this.leftSyncId = cleanMetaValue(parsed.leftSyncId);
    this.rightSyncId = cleanMetaValue(parsed.rightSyncId);
    this.leftSourcePath = normalizeVaultSourcePath(parsed.leftSourcePath);
    this.rightSourcePath = normalizeVaultSourcePath(parsed.rightSourcePath);
    this.leftTitle = cleanMetaValue(parsed.leftTitle);
    this.rightTitle = cleanMetaValue(parsed.rightTitle);
    this.leftShowDatePill = parsed.leftShowDatePill;
    this.rightShowDatePill = parsed.rightShowDatePill;
    this.sourcePath = getActiveMarkdownSourcePath(app);
  }

  onOpen() {
    this.modalEl.addClass('tsb-diff-modal');
    this.render();
  }

  render() {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.createEl('h2', { text: this.mode === 'edit' ? 'Edit timex difference' : 'Insert timex difference' });

    const form = contentEl.createDiv({ cls: 'tsb-diff-form' });
    const dateWrap = form.createDiv({ cls: 'tsb-field-inline' });
    dateWrap.createEl('label', { text: 'Date' });
    const dateInput = dateWrap.createEl('input', { type: 'date' });
    dateInput.value = this.date || todayISO();
    dateInput.onchange = () => {
      this.date = dateInput.value || todayISO();
      this.updatePreview();
    };

    const scopeWrap = form.createDiv({ cls: 'tsb-field-inline' });
    scopeWrap.createEl('label', { text: 'Scope' });
    const scopeSelect = scopeWrap.createEl('select');
    [['file', 'このmd'], ['vault', 'vault全体']].forEach(([value, label]) => {
      const opt = scopeSelect.createEl('option', { value, text: label });
      if (value === this.scope) opt.selected = true;
    });
    scopeSelect.onchange = () => {
      this.scope = scopeSelect.value === 'vault' ? 'vault' : 'file';
      this.updatePreview();
    };

    const viewWrap = form.createDiv({ cls: 'tsb-field-inline' });
    viewWrap.createEl('label', { text: 'View' });
    const viewSelect = viewWrap.createEl('select');
    [['', '通常'], ['daily', 'daily compare']].forEach(([value, label]) => {
      const opt = viewSelect.createEl('option', { value, text: label });
      if (value === this.view) opt.selected = true;
    });
    viewSelect.onchange = () => {
      this.view = viewSelect.value === 'daily' ? 'daily' : '';
      this.render();
    };

    if (this.view === 'daily') this.renderDailyCompareSettings(form);

    this.previewEl = contentEl.createDiv({ cls: 'tsb-diff-preview' });
    this.updatePreview();

    const footer = contentEl.createDiv({ cls: 'tsb-footer-actions' });
    const save = footer.createEl('button', { text: this.mode === 'edit' ? '更新する' : '挿入する', cls: 'mod-cta' });
    save.onclick = () => {
      const markdown = buildDiffCodeBlock({
        date: this.date,
        scope: this.scope,
        view: this.view,
        leftSyncId: this.leftSyncId,
        rightSyncId: this.rightSyncId,
        leftSourcePath: this.leftSourcePath,
        rightSourcePath: this.rightSourcePath,
        leftTitle: this.leftTitle,
        rightTitle: this.rightTitle,
        leftShowDatePill: this.leftShowDatePill,
        rightShowDatePill: this.rightShowDatePill
      });
      replaceBlock(this.editor, this.mode === 'edit' ? this.currentBlock : null, markdown);
      new Notice(this.mode === 'edit' ? 'timex diff updated.' : 'timex diff inserted.');
      this.close();
    };
    const cancel = footer.createEl('button', { text: 'キャンセル' });
    cancel.onclick = () => this.close();
  }

  async getDailySourceOptions() {
    // tsb-daily-syncid-dropdown-v0111
    // tsb-cross-file-source-dropdown-v0116
    const markdown = this.editor && typeof this.editor.getValue === 'function' ? this.editor.getValue() : '';
    const sources = this.plugin && typeof this.plugin.getVaultSyncIdSources === 'function'
      ? await this.plugin.getVaultSyncIdSources({ currentPath: this.sourcePath, currentMarkdown: markdown })
      : collectSyncIdSourcesFromMarkdown(markdown, this.sourcePath);
    return sources.map(source => ({
      value: JSON.stringify({ syncId: cleanMetaValue(source.syncId), sourcePath: normalizeVaultSourcePath(source.sourcePath) }),
      syncId: cleanMetaValue(source.syncId),
      sourcePath: normalizeVaultSourcePath(source.sourcePath),
      label: dailyBlockDisplayLabel({ ...source, parsed: { syncId: source.syncId, title: source.title } }, source.index)
    }));
  }

  renderDailyCompareSettings(form) {
    // tsb-daily-compare-settings-editor-v0111
    const section = form.createDiv({ cls: 'tsb-daily-settings-editor-v0111' });
    const description = section.createDiv({ cls: 'setting-item-description', text: 'syncId を読み込み中...' });
    const sourceRows = section.createDiv({ cls: 'tsb-cross-file-source-dropdown-v0116' });
    const addSourceSelect = (sources, label, key, pathKey) => {
      const wrap = sourceRows.createDiv({ cls: 'tsb-field-inline' });
      wrap.createEl('label', { text: label });
      const select = wrap.createEl('select');
      select.createEl('option', { value: '', text: '未選択' });
      sources.forEach(source => {
        const opt = select.createEl('option', { value: source.value, text: source.label });
        if (source.syncId === this[key] && normalizeVaultSourcePath(source.sourcePath) === normalizeVaultSourcePath(this[pathKey])) opt.selected = true;
        if (!this[pathKey] && source.syncId === this[key]) opt.selected = true;
      });
      select.onchange = () => {
        const selected = sources.find(source => source.value === select.value);
        this[key] = selected ? selected.syncId : '';
        this[pathKey] = selected ? selected.sourcePath : '';
        this.updatePreview();
      };
    };
    this.getDailySourceOptions().then(sources => {
      if (!sourceRows.isConnected) return;
      description.setText(sources.length ? 'vault内の syncId から左右の列を選びます。' : 'syncId 付き timeschedule が見つかりません。');
      sourceRows.empty();
      addSourceSelect(sources, 'Left source', 'leftSyncId', 'leftSourcePath');
      addSourceSelect(sources, 'Right source', 'rightSyncId', 'rightSourcePath');
    }).catch(() => {
      description.setText('syncId の読み込みに失敗しました。');
    });

    const addTitleInput = (label, key, fallback) => {
      // tsb-daily-column-title-v0111
      const wrap = section.createDiv({ cls: 'tsb-field-inline' });
      wrap.createEl('label', { text: label });
      const input = wrap.createEl('input', { type: 'text', placeholder: fallback });
      input.value = this[key] || '';
      input.oninput = () => {
        this[key] = cleanMetaValue(input.value);
        this.updatePreview();
      };
    };
    addTitleInput('Left title', 'leftTitle', '予定');
    addTitleInput('Right title', 'rightTitle', '実施');

    const addPillSelect = (label, key) => {
      // tsb-daily-column-date-pill-v0111
      const wrap = section.createDiv({ cls: 'tsb-field-inline' });
      wrap.createEl('label', { text: label });
      const select = wrap.createEl('select');
      [['', '元ブロックに従う'], ['true', '表示'], ['false', '非表示']].forEach(([value, text]) => {
        const opt = select.createEl('option', { value, text });
        if ((value === '' && typeof this[key] !== 'boolean') || (value === 'true' && this[key] === true) || (value === 'false' && this[key] === false)) opt.selected = true;
      });
      select.onchange = () => {
        this[key] = select.value === 'true' ? true : (select.value === 'false' ? false : undefined);
        this.updatePreview();
      };
    };
    addPillSelect('Left date pill', 'leftShowDatePill');
    addPillSelect('Right date pill', 'rightShowDatePill');
  }

  async updatePreview() {
    if (!this.previewEl) return;
    this.previewEl.empty();
    this.previewEl.createDiv({ cls: 'tsb-task-empty', text: '集計中...' });
    try {
      const markdown = this.scope === 'file' && this.editor && typeof this.editor.getValue === 'function' ? this.editor.getValue() : undefined;
      if (this.view === 'daily') {
        const dailyMarkdown = this.editor && typeof this.editor.getValue === 'function' ? this.editor.getValue() : '';
        const result = await collectDailyCompareColumns(this.app, dailyMarkdown, this.date, {
          leftSyncId: this.leftSyncId,
          rightSyncId: this.rightSyncId,
          leftSourcePath: this.leftSourcePath,
          rightSourcePath: this.rightSourcePath,
          leftTitle: this.leftTitle,
          rightTitle: this.rightTitle,
          leftShowDatePill: this.leftShowDatePill,
          rightShowDatePill: this.rightShowDatePill
        }, this.sourcePath, () => this.plugin.getVaultSyncIdSources({ currentPath: this.sourcePath, currentMarkdown: dailyMarkdown }));
        renderDailyCompare(this.previewEl, result, { settings: this.plugin.settings, expandedState: this.plugin.taskExpandedState, blockKey: `preview:daily:${this.date}` });
        return;
      }
      const result = await calculateDiffTotals(this.app, { date: this.date, scope: this.scope, markdown });
      renderDiffBox(this.previewEl, result);
    } catch (e) {
      this.previewEl.empty();
      this.previewEl.createDiv({ cls: 'tsb-sync-error', text: '差分を集計できませんでした。' });
    }
  }
}

class TimeScheduleSettingTab extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display() {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.createEl('h2', { text: 'Time Schedule Blocks' });

    new Setting(containerEl)
      .setName('Color preset')
      .setDesc('Default color preset used by new schedules and previews.')
      .addDropdown(drop => {
        Object.entries(PRESETS).forEach(([key, preset]) => drop.addOption(key, preset.label));
        drop.setValue(this.plugin.settings.preset || 'softBlue');
        drop.onChange(async value => {
          this.plugin.settings.preset = value;
          await this.plugin.saveSettings();
          this.display();
        });
      });

    new Setting(containerEl)
      .setName('Show date badge')
      .setDesc('Show only the day number as a square badge when a line has a date.')
      .addToggle(toggle => toggle
        .setValue(!!this.plugin.settings.showDateBadge)
        .onChange(async value => {
          this.plugin.settings.showDateBadge = value;
          await this.plugin.saveSettings();
        }));

    new Setting(containerEl)
      .setName('Compact rows')
      .setDesc('Reduce row height and spacing.')
      .addToggle(toggle => toggle
        .setValue(!!this.plugin.settings.compact)
        .onChange(async value => {
          this.plugin.settings.compact = value;
          await this.plugin.saveSettings();
        }));

    new Setting(containerEl)
      .setName('Group by date')
      .setDesc('Add a small date heading when schedules include multiple dates.')
      .addToggle(toggle => toggle
        .setValue(!!this.plugin.settings.groupByDate)
        .onChange(async value => {
          this.plugin.settings.groupByDate = value;
          await this.plugin.saveSettings();
        }));


    new Setting(containerEl)
      .setName('Simple time mode default')
      .setDesc('Builder default: select minutes from 00 / 15 / 30 / 45.')
      .addToggle(toggle => toggle
        .setValue(!!this.plugin.settings.simpleTimeMode)
        .onChange(async value => {
          this.plugin.settings.simpleTimeMode = value;
          await this.plugin.saveSettings();
        }));

    new Setting(containerEl)
      .setName('Follow previous end time default')
      .setDesc('Builder default: new/following rows start from the previous row end time.')
      .addToggle(toggle => toggle
        .setValue(!!this.plugin.settings.followTimeMode)
        .onChange(async value => {
          this.plugin.settings.followTimeMode = value;
          await this.plugin.saveSettings();
        }));

    containerEl.createEl('h3', { text: 'モバイル/SP編集ポップアップ' });
    const addMobileNumberSetting = (key, name, desc, min, max, step, unit) => {
      new Setting(containerEl)
        .setName(name)
        .setDesc(desc)
        .addText(text => {
          text.inputEl.type = 'number';
          text.inputEl.min = String(min);
          text.inputEl.max = String(max);
          text.inputEl.step = String(step);
          text.inputEl.setAttribute('inputmode', 'numeric');
          text.setValue(String(clampNumber(this.plugin.settings[key], min, max, DEFAULT_SETTINGS[key])));
          text.inputEl.insertAdjacentText('afterend', ` ${unit}`);
          text.onChange(async value => {
            const next = clampNumber(value, min, max, DEFAULT_SETTINGS[key]);
            this.plugin.settings[key] = next;
            if (String(next) !== String(value)) text.setValue(String(next));
            await this.plugin.saveSettings();
          });
        });
    };
    addMobileNumberSetting('mobilePopupDensityPercent', 'SP編集ポップアップ密度', 'Obsidian Mobileの編集ポップアップ全体の密度です。', 80, 110, 1, '%');
    addMobileNumberSetting('mobilePopupControlHeightPx', 'SP操作ボタン高さ px', 'モバイル編集ポップアップ内の操作ボタン高さです。', 34, 48, 1, 'px');
    addMobileNumberSetting('mobilePopupCardPaddingPx', 'SPカード余白 px', 'モバイル編集カード内側の余白です。', 4, 12, 1, 'px');

    containerEl.createEl('h3', { text: 'モバイル/SP表示幅' });
    new Setting(containerEl)
      .setName('SP表示幅')
      .setDesc('iPhoneの閲覧/プレビューでTime Schedule Blocksだけ横幅を広げます。')
      .addDropdown(drop => {
        drop.addOption('standard', '標準');
        drop.addOption('wide', '広め');
        drop.addOption('full', '全幅');
        drop.addOption('custom', 'カスタム');
        drop.setValue(normalizeMobileBlockWidthMode(this.plugin.settings.mobileBlockWidthMode));
        drop.onChange(async value => {
          this.plugin.settings.mobileBlockWidthMode = normalizeMobileBlockWidthMode(value);
          await this.plugin.saveSettings();
        });
      });
    addMobileNumberSetting('mobileBlockSideMarginPx', 'SP表示幅 左右余白 px', '広め/カスタム時の左右余白です。', 0, 48, 1, 'px');

    containerEl.createEl('h3', { text: '表示フォントサイズ' });
    const addRenderFontSizeSetting = (key, name, desc, min, max) => {
      // tsb-render-font-size-settings-v01034
      new Setting(containerEl)
        .setName(name)
        .setDesc(desc)
        .addText(text => {
          text.inputEl.type = 'number';
          text.inputEl.min = String(min);
          text.inputEl.max = String(max);
          text.inputEl.step = '1';
          text.inputEl.setAttribute('inputmode', 'numeric');
          text.setValue(String(clampNumber(this.plugin.settings[key], min, max, DEFAULT_SETTINGS[key])));
          text.inputEl.insertAdjacentText('afterend', ' px');
          text.onChange(async value => {
            const next = clampNumber(value, min, max, DEFAULT_SETTINGS[key]);
            this.plugin.settings[key] = next;
            if (String(next) !== String(value)) text.setValue(String(next));
            await this.plugin.saveSettings();
          });
        });
    };
    addRenderFontSizeSetting('desktopScheduleTitleFontSizePx', 'PC予定タイトル px', 'PC表示の予定タイトル文字サイズです。', 11, 24); // tsb-render-title-font-size-setting-v01034
    addRenderFontSizeSetting('desktopTaskTextFontSizePx', 'PCタスク文字 px', 'PC表示のタスク文字サイズです。', 10, 22); // tsb-render-task-font-size-setting-v01034
    addRenderFontSizeSetting('mobileScheduleTitleFontSizePx', 'SP予定タイトル px', 'SP表示の予定タイトル文字サイズです。', 10, 22); // tsb-render-sp-font-size-setting-v01034
    addRenderFontSizeSetting('mobileTaskTextFontSizePx', 'SPタスク文字 px', 'SP表示のタスク文字サイズです。', 10, 20); // tsb-render-sp-font-size-setting-v01034

    containerEl.createEl('h3', { text: 'Custom colors' });
    containerEl.createDiv({ cls: 'setting-item-description', text: 'Custom is used only when Color preset is set to Custom.' });
    const keys = [
      ['blockBg', 'Block background'],
      ['rowBg', 'Row background'],
      ['border', 'Border'],
      ['dateBg', 'Date badge background'],
      ['dateText', 'Date badge text'],
      ['timeBg', 'Time badge background'],
      ['timeText', 'Time badge text'],
      ['durationBg', 'Duration badge background'],
      ['durationText', 'Duration badge text'],
      ['text', 'Main text']
    ];
    keys.forEach(([key, label]) => {
      new Setting(containerEl)
        .setName(label)
        .addText(text => {
          text.inputEl.type = 'color';
          text.setValue(this.plugin.settings.customColors[key] || DEFAULT_SETTINGS.customColors[key]);
          text.onChange(async value => {
            this.plugin.settings.customColors[key] = value;
            await this.plugin.saveSettings();
          });
        });
    });
  }
}

module.exports = class TimeScheduleBlocksPlugin extends Plugin {
  async getVaultSyncIdSources(options = {}) {
    // tsb-vault-syncid-discovery-v0116
    const currentPath = normalizeVaultSourcePath(options.currentPath);
    const currentMarkdown = typeof options.currentMarkdown === 'string' ? options.currentMarkdown : '';
    const now = Date.now();
    if (!this.vaultSyncIdSourceCache || now - this.vaultSyncIdSourceCache.createdAt > 30000) {
      const sources = [];
      const files = this.app && this.app.vault && this.app.vault.getMarkdownFiles ? this.app.vault.getMarkdownFiles() : [];
      for (const file of files) {
        if (!isVaultMarkdownContentFile(file)) continue;
        try {
          const markdown = this.app.vault.cachedRead ? await this.app.vault.cachedRead(file) : await this.app.vault.read(file);
          if (!String(markdown || '').includes('```timeschedule')) continue;
          sources.push(...collectSyncIdSourcesFromMarkdown(markdown, file.path));
        } catch (e) {
          // Keep discovery quiet; individual source resolution reports compact states.
        }
      }
      this.vaultSyncIdSourceCache = { createdAt: now, sources };
    }
    let sources = this.vaultSyncIdSourceCache.sources || [];
    if (currentPath && currentMarkdown) {
      sources = sources.filter(source => normalizeVaultSourcePath(source.sourcePath) !== currentPath)
        .concat(collectSyncIdSourcesFromMarkdown(currentMarkdown, currentPath));
    }
    return sources;
  }

  async onload() {
    await this.loadSettings();
    this.taskExpandedState = this.taskExpandedState || new Map();
    this.scheduleCollapsedState = this.scheduleCollapsedState || new Map();

    this.registerMarkdownCodeBlockProcessor('timeschedule', (source, el, ctx) => {
      const parsed = parseBlock(source);
      const entries = parsed.entries;
      const initialSectionInfo = ctx && typeof ctx.getSectionInfo === 'function' ? ctx.getSectionInfo(el) : null;
      const blockKey = `${ctx && ctx.sourcePath ? ctx.sourcePath : 'unknown'}:${parsed.syncId || (initialSectionInfo && typeof initialSectionInfo.lineStart === 'number' ? `line-${initialSectionInfo.lineStart}` : source.slice(0, 80))}`;
      const persistEntries = (nextEntries) => {
        const view = this.app.workspace.getActiveViewOfType(MarkdownView);
        const activeEditor = this.app.workspace.activeEditor && this.app.workspace.activeEditor.editor ? this.app.workspace.activeEditor.editor : null;
        const editor = activeEditor || (view && view.editor ? view.editor : null);
        if (!editor) return false;
        let block = null;
        const sectionInfo = ctx && typeof ctx.getSectionInfo === 'function' ? ctx.getSectionInfo(el) : null;
        if (sectionInfo && typeof sectionInfo.lineStart === 'number' && typeof sectionInfo.lineEnd === 'number') {
          block = { start: sectionInfo.lineStart, end: sectionInfo.lineEnd, source };
        }
        if (!block) block = findMatchingTimeScheduleBlock(editor, source);
        if (!block) return false;
        // tsb-half-productive-v01024
        const markdown = buildCodeBlock(nextEntries, { showHeader: parsed.showHeader, title: parsed.title, preset: parsed.preset, productiveBg: parsed.productiveBg, semiProductiveBg: parsed.semiProductiveBg, unproductiveBg: parsed.unproductiveBg, syncId: parsed.syncId, planned: parsed.planned, relativeDate: parsed.relativeDate, showLeftDatePill: parsed.showLeftDatePill, taskSort: parsed.taskSort });
        replaceBlock(editor, block, markdown);
        return true;
      };
      // tsb-half-productivity-render-v01024
      renderSchedule(el, entries, this.settings, parsed.preset || undefined, {
        showHeader: parsed.showHeader,
        title: parsed.title,
        planned: parsed.planned,
        relativeDate: parsed.relativeDate,
        showLeftDatePill: parsed.showLeftDatePill,
        taskSort: parsed.taskSort,
        productiveBg: parsed.productiveBg,
        semiProductiveBg: parsed.semiProductiveBg,
        unproductiveBg: parsed.unproductiveBg,
        syncId: parsed.syncId,
        blockKey,
        expandedState: this.taskExpandedState,
        collapsedState: this.scheduleCollapsedState,
        sourcePath: ctx && ctx.sourcePath ? ctx.sourcePath : '',
        editButton: true,
        onTaskToggle: (entryIndex, taskPath, checked) => {
          const next = cloneEntries(entries);
          const task = next[entryIndex] && next[entryIndex].tasks ? getTaskByPath(next[entryIndex].tasks, Array.isArray(taskPath) ? taskPath : [taskPath]) : null;
          if (!task) return;
          task.done = checked;
          if (!persistEntries(next)) new Notice('チェック状態を保存できませんでした。編集モードで更新してください。');
        },
        onEdit: () => {
          const view = this.app.workspace.getActiveViewOfType(MarkdownView);
          const activeEditor = this.app.workspace.activeEditor && this.app.workspace.activeEditor.editor ? this.app.workspace.activeEditor.editor : null;
          const editor = activeEditor || (view && view.editor ? view.editor : null);
          if (!editor) {
            new Notice('編集できるMarkdownエディタを開いてください。');
            return;
          }
          let block = null;
          const sectionInfo = ctx && typeof ctx.getSectionInfo === 'function' ? ctx.getSectionInfo(el) : null;
          if (sectionInfo && typeof sectionInfo.lineStart === 'number' && typeof sectionInfo.lineEnd === 'number') {
            block = { start: sectionInfo.lineStart, end: sectionInfo.lineEnd, source };
          }
          if (!block) block = findMatchingTimeScheduleBlock(editor, source);
          if (!block) {
            new Notice('編集対象のブロック位置を特定できませんでした。/time の既存編集を使ってください。');
            return;
          }
          new TimeScheduleBuilderModal(this.app, this, editor, 'edit', block).open();
        }
      });
    });

    this.registerMarkdownCodeBlockProcessor('timeschedule-sync', async (source, el) => {
      el.empty();
      const sync = parseSyncBlock(source);
      if (!sync.path || !sync.id) {
        el.createDiv({ cls: 'tsb-sync-error', text: '同期元が見つかりません: path と id を指定してください。' });
        return;
      }
      const file = this.app.vault.getAbstractFileByPath(sync.path);
      if (!file) {
        el.createDiv({ cls: 'tsb-sync-error', text: '同期元が見つかりません。' });
        return;
      }
      try {
        const markdown = await this.app.vault.read(file);
        const found = findTimeScheduleBlockById(markdown, sync.id);
        if (!found) {
          el.createDiv({ cls: 'tsb-sync-error', text: '同期元が見つかりません。' });
          return;
        }
        // tsb-half-productivity-render-v01024
        renderSchedule(el, found.parsed.entries, this.settings, found.parsed.preset || undefined, {
          showHeader: found.parsed.showHeader,
          title: found.parsed.title,
          planned: found.parsed.planned,
          relativeDate: found.parsed.relativeDate,
          showLeftDatePill: found.parsed.showLeftDatePill,
          taskSort: found.parsed.taskSort,
          productiveBg: found.parsed.productiveBg,
          semiProductiveBg: found.parsed.semiProductiveBg,
          unproductiveBg: found.parsed.unproductiveBg,
          blockKey: `${sync.path}:${sync.id}`,
          expandedState: this.taskExpandedState,
          collapsedState: this.scheduleCollapsedState,
          editButton: true,
          onEdit: () => {
            new Notice('同期元で編集してください。');
            this.app.workspace.openLinkText(sync.path, '', false);
          }
        });
      } catch (e) {
        el.createDiv({ cls: 'tsb-sync-error', text: '同期元を読み込めませんでした。' });
      }
    });

    this.registerMarkdownCodeBlockProcessor('timeschedule-diff', async (source, el, ctx) => {
      const options = parseDiffBlock(source);
      try {
        // tsb-daily-preserve-existing-diff-v0110
        const sourcePath = ctx && ctx.sourcePath ? ctx.sourcePath : '';
        const dailyDate = options.view === 'daily' ? resolveDailyCompareDate(options, sourcePath) : '';
        if (dailyDate && sourcePath) {
          const file = this.app.vault.getAbstractFileByPath(sourcePath);
          const markdown = file ? await this.app.vault.cachedRead(file) : '';
          const collected = await collectDailyCompareColumns(this.app, markdown, dailyDate, options, sourcePath, () => this.getVaultSyncIdSources({ currentPath: sourcePath, currentMarkdown: markdown }));
          const editDailyBlock = (planned) => {
            const editor = getActiveMarkdownEditorForPath(this.app, sourcePath);
            if (!editor) {
              new Notice('編集できる同じMarkdownエディタを開いてください。');
              return;
            }
            const block = findDailyTimeScheduleBlock(editor, dailyDate, planned);
            if (!block) {
              new Notice('編集対象のブロック位置を特定できませんでした。/time の既存編集を使ってください。');
              return;
            }
            new TimeScheduleBuilderModal(this.app, this, editor, 'edit', block).open();
          };
          const editBySyncId = (column) => {
            const columnPath = normalizeVaultSourcePath(column && column.sourcePath);
            if (columnPath && columnPath !== normalizeVaultSourcePath(sourcePath)) {
              // tsb-cross-file-read-only-v0116
              new Notice('別ファイルの比較元はこの画面では編集できません。同期元を開きます。');
              this.app.workspace.openLinkText(columnPath, '', false);
              return;
            }
            const syncId = cleanMetaValue(column && column.syncId);
            const editor = getActiveMarkdownEditorForPath(this.app, sourcePath);
            if (!editor) {
              new Notice('編集できる同じMarkdownエディタを開いてください。');
              return;
            }
            const block = findUniqueTimeScheduleBlockBySyncId(editor, syncId);
            if (!block) {
              new Notice('編集対象の同期IDを安全に特定できませんでした。');
              return;
            }
            new TimeScheduleBuilderModal(this.app, this, editor, 'edit', block).open();
          };
          const editSettings = () => {
            const editor = getActiveMarkdownEditorForPath(this.app, sourcePath);
            if (!editor) {
              new Notice('編集できる同じMarkdownエディタを開いてください。');
              return;
            }
            const sectionInfo = ctx && typeof ctx.getSectionInfo === 'function' ? ctx.getSectionInfo(el) : null;
            const block = sectionInfo && typeof sectionInfo.lineStart === 'number' && typeof sectionInfo.lineEnd === 'number'
              ? { start: sectionInfo.lineStart, end: sectionInfo.lineEnd, source }
              : findCurrentDiffBlock(editor);
            if (!block) {
              new Notice('比較設定のブロック位置を特定できませんでした。');
              return;
            }
            new TimeScheduleDiffModal(this.app, this, editor, 'edit', block).open();
          };
          const leftColumn = collected.columns && collected.columns[0] ? collected.columns[0] : {};
          const rightColumn = collected.columns && collected.columns[1] ? collected.columns[1] : {};
          const explicitColumns = !!(cleanMetaValue(options.leftSyncId) || cleanMetaValue(options.rightSyncId));
          renderDailyCompare(el, collected, {
            settings: this.settings,
            expandedState: this.taskExpandedState,
            blockKey: `${sourcePath}:daily:${dailyDate}`,
            onEditSettings: editSettings,
            onEditLeft: () => explicitColumns ? editBySyncId(leftColumn) : editDailyBlock(true),
            onEditRight: () => explicitColumns ? editBySyncId(rightColumn) : editDailyBlock(false),
            onEditPlanned: () => editDailyBlock(true),
            onEditActual: () => editDailyBlock(false),
            onCopyPlannedToActual: explicitColumns ? undefined : () => {
              // tsb-daily-copy-actual-v0110
              const editor = getActiveMarkdownEditorForPath(this.app, sourcePath);
              const sectionInfo = ctx && typeof ctx.getSectionInfo === 'function' ? ctx.getSectionInfo(el) : null;
              if (!editor || !sectionInfo || typeof sectionInfo.lineEnd !== 'number') {
                new Notice('予定から実施へのコピーは、この表示コンテキストでは利用できません。');
                return;
              }
              if ((rightColumn.entries || []).length) {
                new Notice('既存の実施ブロックがあるためコピーしません。');
                return;
              }
              const copied = cloneEntriesForActual(leftColumn.entries || []);
              const markdownBlock = buildCodeBlock(copied, { planned: false });
              editor.replaceRange(`\n${markdownBlock}\n`, { line: sectionInfo.lineEnd + 1, ch: 0 });
              new Notice('予定を実施としてコピーしました。');
            }
          });
          return;
        }
        const result = await calculateDiffTotals(this.app, { date: options.date, scope: options.scope, sourcePath: ctx && ctx.sourcePath ? ctx.sourcePath : '' });
        renderDiffBox(el, result, {
          onEdit: () => {
            const view = this.app.workspace.getActiveViewOfType(MarkdownView);
            const activeEditor = this.app.workspace.activeEditor && this.app.workspace.activeEditor.editor ? this.app.workspace.activeEditor.editor : null;
            const editor = activeEditor || (view && view.editor ? view.editor : null);
            if (!editor) {
              new Notice('編集できるMarkdownエディタを開いてください。');
              return;
            }
            const sectionInfo = ctx && typeof ctx.getSectionInfo === 'function' ? ctx.getSectionInfo(el) : null;
            const block = sectionInfo && typeof sectionInfo.lineStart === 'number' && typeof sectionInfo.lineEnd === 'number'
              ? { start: sectionInfo.lineStart, end: sectionInfo.lineEnd, source }
              : findCurrentDiffBlock(editor);
            new TimeScheduleDiffModal(this.app, this, editor, 'edit', block).open();
          }
        });
      } catch (e) {
        el.empty();
        el.createDiv({ cls: 'tsb-sync-error', text: 'timeschedule-diff を集計できませんでした。' });
      }
    });

    this.addCommand({
      id: 'open-time-schedule-builder',
      name: 'Time Schedule: Open builder',
      editorCallback: (editor) => new TimeScheduleBuilderModal(this.app, this, editor, 'new').open()
    });

    this.addCommand({
      id: 'edit-current-time-schedule-block',
      name: 'Time Schedule: Edit current block',
      editorCallback: (editor) => {
        const block = findCurrentTimeScheduleBlock(editor);
        if (!block) {
          new Notice('timeschedule ブロック内にカーソルを置いてから実行してください。');
          return;
        }
        new TimeScheduleBuilderModal(this.app, this, editor, 'edit').open();
      }
    });

    this.addCommand({
      id: 'time-schedule-builder-new-or-edit',
      name: 'Time Schedule: Builder new/edit',
      editorCallback: (editor) => new TimeScheduleBuilderModal(this.app, this, editor).open()
    });

    this.addCommand({
      id: 'manage-time-schedule-blocks',
      name: 'Time Schedule: Manage existing blocks',
      editorCallback: (editor) => new TimeScheduleBuilderModal(this.app, this, editor, 'edit').open()
    });

    this.addCommand({
      id: 'restore-saved-time-schedule',
      name: 'Time Schedule: Restore saved schedule',
      editorCallback: (editor) => {
        const modal = new TimeScheduleBuilderModal(this.app, this, editor, 'new');
        const latest = this.getScheduleSnapshots()[0];
        modal.open();
        if (latest) modal.restoreSnapshot(latest);
      }
    });

    this.addCommand({
      id: 'timex-insert-difference-box',
      name: 'timex: Insert difference box',
      editorCallback: (editor) => new TimeScheduleDiffModal(this.app, this, editor, 'new').open()
    });

    this.addCommand({
      id: 'timex-edit-difference-box',
      name: 'timex: Edit difference box',
      editorCallback: (editor) => {
        const block = findCurrentDiffBlock(editor);
        if (!block) {
          new Notice('timeschedule-diff ブロック内にカーソルを置いてから実行してください。');
          return;
        }
        new TimeScheduleDiffModal(this.app, this, editor, 'edit', block).open();
      }
    });

    this.addCommand({
      id: 'insert-sample-time-schedule-block',
      name: 'Insert time schedule block',
      editorCallback: (editor) => {
        const d = todayISO();
        const sample = [
          { date: d, priority: '!!!', productive: false, unproductive: false, time: '05:00', duration: '2h', content: '起床＆整理→腹筋&ぷら下がり→コールドシャワー→発信作成', tasks: [{ text: '水を飲む', done: false, pinned: false, behavior: 'move' }] },
          { date: d, priority: '!!', productive: true, unproductive: false, time: '07:55', duration: '5h30m', content: 'スタバ(400×4)', tasks: [{ text: '最重要タスクから着手', done: false, pinned: true, behavior: 'fixed' }] },
          { date: d, priority: '!', time: '13:30', duration: '5h', content: '帰宅簡易飯→オランダ屋/家' },
          { date: d, priority: '', time: '19:15', duration: '', content: '帰宅飯→皿洗い→5分てんちゃん' },
          { date: d, priority: '!!', productive: true, unproductive: false, time: '20:30', duration: '2h30m', content: '仕事再開', tasks: [] },
          { date: d, priority: '', time: '23:00', duration: '', content: '風呂→トゲ考振り返り評価→就寝' }
        ];
        editor.replaceRange(`${buildCodeBlock(sample, { showHeader: true, title: '今日の予定', preset: this.settings.preset || 'softBlue' })}\n`, editor.getCursor());
      }
    });

    this.addSettingTab(new TimeScheduleSettingTab(this.app, this));
  }

  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
    this.settings.mobilePopupDensityPercent = clampNumber(this.settings.mobilePopupDensityPercent, 80, 110, DEFAULT_SETTINGS.mobilePopupDensityPercent);
    this.settings.mobilePopupControlHeightPx = clampNumber(this.settings.mobilePopupControlHeightPx, 34, 48, DEFAULT_SETTINGS.mobilePopupControlHeightPx);
    this.settings.mobilePopupCardPaddingPx = clampNumber(this.settings.mobilePopupCardPaddingPx, 4, 12, DEFAULT_SETTINGS.mobilePopupCardPaddingPx);
    this.settings.mobileBlockWidthMode = normalizeMobileBlockWidthMode(this.settings.mobileBlockWidthMode);
    this.settings.mobileBlockSideMarginPx = getMobileBlockSideMarginPx(this.settings);
    Object.assign(this.settings, getRenderFontSizeSettings(this.settings));
    this.settings.defaultShowHeader = !!this.settings.defaultShowHeader;
    this.settings.defaultHeaderTitle = cleanMetaValue(this.settings.defaultHeaderTitle);
    this.settings.defaultPlannedMode = !!this.settings.defaultPlannedMode;
    this.settings.defaultRelativeDateMode = !!this.settings.defaultRelativeDateMode;
    this.settings.defaultProductiveBg = normalizeProductiveBg(this.settings.defaultProductiveBg);
    // tsb-half-productive-v01024
    this.settings.defaultSemiProductiveBg = normalizeSemiProductiveBg(this.settings.defaultSemiProductiveBg);
    this.settings.defaultUnproductiveBg = normalizeUnproductiveBg(this.settings.defaultUnproductiveBg);
    this.settings.defaultTaskSortMode = normalizeTaskSortMode(this.settings.defaultTaskSortMode);
    Object.assign(this.settings, getRenderFontSizeSettings(this.settings));
    this.settings.taskFilterIncomplete = this.settings.taskFilterIncomplete !== false;
    this.settings.taskFilterCompleted = this.settings.taskFilterCompleted !== false;
    this.settings.customColors = Object.assign({}, DEFAULT_SETTINGS.customColors, this.settings.customColors || {});
    this.settings.scheduleSnapshots = normalizeScheduleSnapshots(this.settings.scheduleSnapshots);
  }

  async saveSettings() {
    this.settings.defaultHeaderTitle = cleanMetaValue(this.settings.defaultHeaderTitle);
    this.settings.defaultProductiveBg = normalizeProductiveBg(this.settings.defaultProductiveBg);
    // tsb-half-productive-v01024
    this.settings.defaultSemiProductiveBg = normalizeSemiProductiveBg(this.settings.defaultSemiProductiveBg);
    this.settings.defaultUnproductiveBg = normalizeUnproductiveBg(this.settings.defaultUnproductiveBg);
    this.settings.defaultTaskSortMode = normalizeTaskSortMode(this.settings.defaultTaskSortMode);
    this.settings.taskFilterIncomplete = this.settings.taskFilterIncomplete !== false;
    this.settings.taskFilterCompleted = this.settings.taskFilterCompleted !== false;
    this.settings.scheduleSnapshots = normalizeScheduleSnapshots(this.settings.scheduleSnapshots);
    await this.saveData(this.settings);
  }

  getScheduleSnapshots() {
    this.settings.scheduleSnapshots = normalizeScheduleSnapshots(this.settings.scheduleSnapshots);
    return this.settings.scheduleSnapshots;
  }

  async saveScheduleSnapshot(snapshot) {
    const snapshots = this.getScheduleSnapshots();
    const savedAt = new Date().toISOString();
    const label = `${cleanMetaValue(snapshot.label) || 'Saved schedule'} ${savedAt.slice(5, 16).replace('T', ' ')}`;
    const next = {
      snapshotId: generateSnapshotId(),
      savedAt,
      label,
      entries: cloneEntries(snapshot.entries || []),
      options: {
        showHeader: !!(snapshot.options && snapshot.options.showHeader),
        title: cleanMetaValue(snapshot.options && snapshot.options.title),
        preset: snapshot.options && PRESETS[snapshot.options.preset] ? snapshot.options.preset : '',
        productiveBg: normalizeProductiveBg(snapshot.options && snapshot.options.productiveBg),
        // tsb-half-productive-v01024
        semiProductiveBg: normalizeSemiProductiveBg(snapshot.options && snapshot.options.semiProductiveBg),
        unproductiveBg: normalizeUnproductiveBg(snapshot.options && snapshot.options.unproductiveBg),
        planned: !!(snapshot.options && snapshot.options.planned),
        relativeDate: !!(snapshot.options && snapshot.options.relativeDate),
        showLeftDatePill: !(snapshot.options && snapshot.options.showLeftDatePill === false)
      },
      originalSyncId: cleanMetaValue(snapshot.originalSyncId)
    };
    this.settings.scheduleSnapshots = [next, ...snapshots].slice(0, 20);
    await this.saveSettings();
  }

  async deleteScheduleSnapshot(snapshotId) {
    // tsb-saved-state-delete-v01023
    const id = cleanMetaValue(snapshotId);
    this.settings.scheduleSnapshots = this.getScheduleSnapshots().filter(snapshot => snapshot.snapshotId !== id);
    await this.saveSettings();
  }
};
