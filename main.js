const { Plugin, PluginSettingTab, Setting, Modal, Notice, MarkdownView } = require('obsidian');

const DEFAULT_SETTINGS = {
  preset: 'softBlue',
  showDateBadge: true,
  compact: true,
  groupByDate: false,
  defaultUseToday: true,
  simpleTimeMode: false,
  followTimeMode: false,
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

function toIsoDate(input) {
  if (!input) return '';
  const s = String(input).trim();
  let m = s.match(/^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})$/);
  if (m) return `${m[1]}-${pad2(m[2])}-${pad2(m[3])}`;
  m = s.match(/^(\d{2})[-\/](\d{1,2})[-\/](\d{1,2})$/);
  if (m) return `20${m[1]}-${pad2(m[2])}-${pad2(m[3])}`;
  return s;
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
  const v = String(value || '').trim();
  return ['move', 'hide', 'fixed', 'pinned'].includes(v) ? (v === 'pinned' ? 'fixed' : v) : 'move';
}

function sortTasksForDisplay(tasks) {
  const list = Array.isArray(tasks) ? tasks.slice() : [];
  return [
    ...list.filter(t => !t.hidden && (t.behavior === 'fixed' || t.pinned)),
    ...list.filter(t => !t.hidden && t.behavior !== 'fixed' && !t.pinned && !t.done),
    ...list.filter(t => !t.hidden && t.behavior !== 'fixed' && !t.pinned && t.done)
  ];
}

function normalizeTask(task) {
  const pinned = !!(task && (task.pinned || task.behavior === 'fixed'));
  return {
    text: escapeTaskText(task && task.text ? task.text : ''),
    done: !!(task && task.done),
    hidden: !!(task && task.hidden),
    pinned,
    behavior: pinned ? 'fixed' : normalizeTaskBehavior(task && task.behavior)
  };
}

function cloneEntries(entries) {
  return (entries || []).map(e => ({
    date: e.date || '',
    time: e.time || '',
    duration: e.duration || '',
    priority: e.priority || '',
    work: !!e.work,
    content: e.content || '',
    tasks: (e.tasks || []).map(normalizeTask)
  }));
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
  let work = false;

  let m = left.match(/^(\d{2,4}[\/\-]\d{1,2}[\/\-]\d{1,2})\s*[- ]\s*(\d{1,3}:\d{1,2})$/);
  if (m) {
    date = toIsoDate(m[1]);
    time = normalizeTime(m[2]);
  } else {
    m = left.match(/^(\d{1,3}:\d{1,2})$/);
    if (m) time = normalizeTime(m[1]);
    else time = left;
  }

  const priorityMatch = right.match(/^(!!!|!!|!)(?:[_\s]+|$)(.*)$/);
  if (priorityMatch) {
    priority = priorityMatch[1];
    right = String(priorityMatch[2] || '').trim();
  }

  const workMatch = right.match(/^(work|仕事|💼)(?:[_\s]+|$)(.*)$/i);
  if (workMatch) {
    work = true;
    right = String(workMatch[2] || '').trim();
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

  return { date, time, duration, priority, work, content: right, tasks: [] };
}

function parseBlock(source) {
  const meta = { showHeader: false, title: '', preset: '' };
  const entries = [];
  let currentEntry = null;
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

    const taskMatch = rawLine.match(/^\s{2,}-\s*\[( |x|X)\]\s*(?:(@fixed|@hide|@hidden|@hideDone)\s+)?(.+)$/);
    if (taskMatch && currentEntry) {
      const tag = String(taskMatch[2] || '').toLowerCase();
      currentEntry.tasks = currentEntry.tasks || [];
      currentEntry.tasks.push({
        text: escapeTaskText(taskMatch[3]),
        done: /x/i.test(taskMatch[1]),
        hidden: tag === '@hidden',
        pinned: tag === '@fixed',
        behavior: tag === '@fixed' ? 'fixed' : (tag === '@hide' || tag === '@hidedone' || tag === '@hidden' ? 'hide' : 'move')
      });
      return;
    }

    const parsed = parseScheduleLine(line);
    if (parsed) {
      currentEntry = parsed;
      entries.push(parsed);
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

function taskToLine(task) {
  const t = normalizeTask(task);
  if (!t.text) return '';
  const box = t.done ? 'x' : ' ';
  const tag = t.hidden ? '@hidden ' : (t.pinned || t.behavior === 'fixed' ? '@fixed ' : (t.behavior === 'hide' ? '@hideDone ' : ''));
  return `  - [${box}] ${tag}${t.text}`;
}

function entryToLine(entry) {
  const date = isoToLineDate(entry.date);
  const time = normalizeTime(entry.time || '');
  const duration = normalizeDuration(entry.duration || '');
  const priority = ['!!!', '!!', '!'].includes(String(entry.priority || '').trim()) ? String(entry.priority).trim() : '';
  const work = !!entry.work;
  const content = String(entry.content || '').trim();
  if (!time && !content && !(entry.tasks || []).length) return '';
  const left = date ? `${date}-${time || '00:00'}` : (time || '00:00');
  const prefix = `${priority ? `${priority}_` : ''}${work ? 'work_' : ''}${duration ? `${duration}_` : ''}`;
  const right = `${prefix}${content || '予定'}`;
  const lines = [`${left}｜${right}`];
  (entry.tasks || []).map(taskToLine).filter(Boolean).forEach(line => lines.push(line));
  return lines.join('\n');
}

function entriesToSource(entries, blockOptions = {}) {
  const lines = [];
  if (blockOptions.showHeader) {
    lines.push('@header=on');
    const title = cleanMetaValue(blockOptions.title);
    if (title) lines.push(`@title=${title}`);
  }
  const preset = blockOptions.preset && PRESETS[blockOptions.preset] ? blockOptions.preset : '';
  if (preset) lines.push(`@preset=${preset}`);
  const body = entries.map(entryToLine).filter(Boolean);
  return [...lines, ...body].join('\n');
}

function buildCodeBlock(entries, blockOptions = {}) {
  const source = entriesToSource(entries, blockOptions);
  return `\`\`\`timeschedule\n${source}\n\`\`\``;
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

function renderSchedule(container, entries, settings, presetOverride, options = {}) {
  container.empty();
  container.addClass('tsb-schedule');
  container.toggleClass('tsb-compact', !!settings.compact);
  applyColorVars(container, settings, presetOverride);

  if (options.editButton && typeof options.onEdit === 'function') {
    const chrome = container.createDiv({ cls: 'tsb-box-actions' });
    const editBtn = chrome.createEl('button', { text: '設定', cls: 'tsb-edit-button' });
    editBtn.onclick = (event) => {
      event.preventDefault();
      event.stopPropagation();
      options.onEdit();
    };
  }

  const valid = (entries || []).filter(e => normalizeTime(e.time) || String(e.content || '').trim() || (e.tasks || []).length);
  const workMinutes = valid.reduce((sum, entry) => sum + (entry.work ? durationToMinutes(entry.duration) : 0), 0);

  if (options.showHeader || workMinutes > 0) {
    const header = container.createDiv({ cls: 'tsb-header' });
    if (options.showHeader) {
      header.createSpan({ cls: 'tsb-header-title', text: cleanMetaValue(options.title) || 'スケジュール' });
    }
    if (workMinutes > 0) {
      header.createSpan({ cls: 'tsb-work-summary', text: `仕事予定時間 ${minutesToHHMM(workMinutes)}` });
    }
  }

  if (!valid.length) {
    const empty = container.createDiv({ cls: 'tsb-empty', text: 'No schedule items yet.' });
    return empty;
  }

  let previousDateKey = '';
  valid.forEach((entry, entryIndex) => {
    const dateKey = toIsoDate(entry.date || '');
    if (settings.groupByDate && dateKey && dateKey !== previousDateKey) {
      const group = container.createDiv({ cls: 'tsb-date-heading' });
      group.setText(dateKey.replace(/^(\d{4})-(\d{2})-(\d{2})$/, '$2/$3'));
      previousDateKey = dateKey;
    }

    const priority = ['!!!', '!!', '!'].includes(String(entry.priority || '').trim()) ? String(entry.priority).trim() : '';
    const rowWrap = container.createDiv({ cls: 'tsb-row-wrap' });
    const row = rowWrap.createDiv({ cls: `tsb-row ${priority ? `tsb-priority-${priority.length}` : ''} ${entry.work ? 'tsb-work-row' : ''}` });
    if ((entry.tasks || []).some(t => !t.hidden)) row.addClass('tsb-has-tasks');
    if (settings.showDateBadge && entry.date) {
      row.createSpan({ cls: 'tsb-date-badge', text: isoToDay(entry.date) });
    }
    const timeWrap = row.createSpan({ cls: 'tsb-time-wrap' });
    timeWrap.createSpan({ cls: 'tsb-time-badge', text: displayTimeRange(entry) });
    row.createSpan({ cls: 'tsb-content', text: String(entry.content || '予定').trim() });
    const meta = row.createDiv({ cls: 'tsb-right-meta' });
    if (entry.work) meta.createSpan({ cls: 'tsb-work-badge', text: '仕事' });
    if (priority) {
      meta.createSpan({ cls: `tsb-priority-badge tsb-priority-badge-${priority.length}`, text: priority });
    }
    if (entry.duration) {
      meta.createSpan({ cls: 'tsb-duration-badge', text: normalizeDuration(entry.duration) });
    }

    const allTasks = entry.tasks || [];
    const visibleTasks = sortTasksForDisplay(allTasks);
    const hiddenTasks = allTasks.map((task, taskIndex) => ({ task, taskIndex })).filter(x => x.task.hidden);
    if (visibleTasks.length || hiddenTasks.length) {
      const tasksEl = rowWrap.createDiv({ cls: 'tsb-tasks is-collapsed' });
      const toggle = meta.createEl('button', { text: '▾', cls: 'tsb-task-toggle' });
      toggle.type = 'button';
      toggle.setAttribute('title', '子タスクを開閉');
      const toggleTasks = () => {
        const collapsed = !tasksEl.hasClass('is-collapsed');
        tasksEl.toggleClass('is-collapsed', collapsed);
        toggle.setText(collapsed ? '▾' : '▴');
      };
      toggle.onclick = (event) => {
        event.preventDefault();
        event.stopPropagation();
        toggleTasks();
      };
      row.onclick = (event) => {
        if (event.target && event.target.closest && event.target.closest('button,input,a')) return;
        toggleTasks();
      };
      visibleTasks.forEach((task) => {
        const originalIndex = allTasks.indexOf(task);
        const taskRow = tasksEl.createDiv({ cls: `tsb-task ${task.done ? 'is-done' : ''} ${task.behavior === 'fixed' || task.pinned ? 'is-fixed' : ''}` });
        const cb = taskRow.createEl('input', { type: 'checkbox' });
        cb.checked = !!task.done;
        cb.onchange = (event) => {
          event.stopPropagation();
          if (typeof options.onTaskToggle === 'function') {
            options.onTaskToggle(entryIndex, originalIndex, !!cb.checked);
          }
        };
        taskRow.createSpan({ cls: 'tsb-task-text', text: task.text });
        if (task.behavior === 'fixed' || task.pinned) taskRow.createSpan({ cls: 'tsb-task-tag', text: '固定' });
        if (task.behavior === 'hide') taskRow.createSpan({ cls: 'tsb-task-tag', text: '完了で非表示' });
      });
      if (hiddenTasks.length) {
        const hiddenWrap = tasksEl.createDiv({ cls: 'tsb-render-hidden is-collapsed' });
        const hiddenToggle = tasksEl.createEl('button', { text: '非表示タスクを表示', cls: 'tsb-mini-button tsb-hidden-toggle' });
        hiddenToggle.type = 'button';
        hiddenToggle.onclick = (event) => {
          event.preventDefault();
          event.stopPropagation();
          const collapsed = !hiddenWrap.hasClass('is-collapsed');
          hiddenWrap.toggleClass('is-collapsed', collapsed);
          hiddenToggle.setText(collapsed ? '非表示タスクを表示' : '非表示タスクを隠す');
        };
        hiddenTasks.forEach(({ task, taskIndex }) => {
          const hr = hiddenWrap.createDiv({ cls: 'tsb-hidden-task' });
          hr.createSpan({ text: task.text || '無題タスク' });
          const restore = hr.createEl('button', { text: '戻す', cls: 'tsb-mini-button' });
          restore.type = 'button';
          restore.onclick = (event) => {
            event.preventDefault();
            event.stopPropagation();
            if (typeof options.onTaskRestore === 'function') options.onTaskRestore(entryIndex, taskIndex);
          };
        });
      }
    }
  });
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
  } else {
    const cursor = editor.getCursor();
    editor.replaceRange(`${markdown}\n`, cursor);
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
    this.headerEnabled = parsed ? !!parsed.showHeader : false;
    this.headerTitle = parsed ? cleanMetaValue(parsed.title) : '';
    this.previewPreset = parsed && parsed.preset ? parsed.preset : (plugin.settings.preset || 'softBlue');
    this.simpleTimeMode = !!plugin.settings.simpleTimeMode;
    this.followTimeMode = !!plugin.settings.followTimeMode;
  }

  defaultEntries() {
    const d = todayISO();
    return [
      { date: d, priority: '', work: false, time: currentTimeHHMM(), duration: '', content: '', tasks: [] },
      { date: d, priority: '', work: false, time: '', duration: '', content: '', tasks: [] },
      { date: d, priority: '', work: false, time: '', duration: '', content: '', tasks: [] }
    ];
  }

  onOpen() {
    this.modalEl.addClass('tsb-wide-modal');
    this.render();
  }

  render() {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass('tsb-builder-modal');

    contentEl.createEl('h2', { text: this.mode === 'edit' ? 'Edit time schedule' : 'Create time schedule' });

    const toolbar = contentEl.createDiv({ cls: 'tsb-builder-toolbar' });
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
        this.previewPreset = parsed.preset || this.previewPreset;
      } else {
        this.entries = this.defaultEntries();
        this.headerEnabled = false;
        this.headerTitle = '';
        this.previewPreset = this.plugin.settings.preset || 'softBlue';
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
        this.previewPreset = parsed.preset || this.previewPreset;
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
    };
    titleInput.addEventListener('input', () => {
      this.headerTitle = titleInput.value || '';
      this.updatePreview();
    });
    this.headerToggleInput = headerToggle;
    this.headerTitleInput = titleInput;

    const iconToggles = toolbar.createDiv({ cls: 'tsb-icon-toggles' });
    const simpleTimeBtn = iconToggles.createEl('button', { text: '⏱', cls: `tsb-icon-toggle ${this.simpleTimeMode ? 'is-active' : ''}` });
    simpleTimeBtn.setAttribute('title', '簡易時間設定: 分を00/15/30/45から選ぶ');
    simpleTimeBtn.onclick = async () => {
      this.syncEntriesFromInputs();
      this.simpleTimeMode = !this.simpleTimeMode;
      if (this.simpleTimeMode) {
        this.entries.forEach(e => { if (e.time) e.time = quantizeTimeToQuarter(e.time); });
      }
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

    const help = contentEl.createDiv({ cls: 'tsb-builder-help' });
    help.setText('日付は今日が既定。⏱で00/15/30/45。🔗で下行の開始を上行の終了に連動。💼で仕事時間に集計。時刻は26:00のような日付繰越にも対応。');

    this.table = contentEl.createDiv({ cls: 'tsb-form-table' });
    this.renderRows();

    const actions = contentEl.createDiv({ cls: 'tsb-builder-actions' });
    const addBtn = actions.createEl('button', { text: '+ 行を追加' });
    addBtn.onclick = () => {
      this.syncEntriesFromInputs();
      if (this.followTimeMode) this.applyFollowTimes();
      const prev = this.entries[this.entries.length - 1] || null;
      const inheritedStart = this.followTimeMode && prev ? this.entryEndTime(prev) : '';
      this.entries.push({ date: todayISO(), priority: '', work: false, time: inheritedStart, duration: '', content: '', tasks: [] });
      if (this.followTimeMode) this.applyFollowTimes();
      this.render();
    };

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
      if (!this.entries.length) this.entries = [{ date: todayISO(), priority: '', work: false, time: '', duration: '', content: '', tasks: [] }];
      this.render();
    };

    const clearAllBtn = actions.createEl('button', { text: '全行クリア', cls: 'tsb-danger' });
    clearAllBtn.onclick = () => {
      this.entries = [{ date: todayISO(), priority: '', work: false, time: '', duration: '', content: '', tasks: [] }];
      this.render();
    };

    contentEl.createEl('h3', { text: 'Preview' });
    this.previewEl = contentEl.createDiv({ cls: 'tsb-modal-preview' });
    this.updatePreview();

    const footer = contentEl.createDiv({ cls: 'tsb-footer-actions' });
    const saveBtn = footer.createEl('button', { text: this.mode === 'edit' ? '更新する' : '挿入する', cls: 'mod-cta' });
    saveBtn.onclick = async () => {
      this.syncEntriesFromInputs();
      if (this.followTimeMode) this.applyFollowTimes();
      const sourceEntries = this.entries
        .map(e => ({ ...e, tasks: (e.tasks || []).map(normalizeTask).filter(t => t.text) }))
        .filter(e => normalizeTime(e.time) || String(e.content || '').trim() || (e.tasks || []).length);
      if (!sourceEntries.length) {
        new Notice('予定が空です。時刻か内容を入力してください。');
        return;
      }
      this.plugin.settings.preset = this.previewPreset;
      await this.plugin.saveSettings();
      const markdown = buildCodeBlock(sourceEntries, { showHeader: !!this.headerEnabled, title: this.headerTitle, preset: this.previewPreset });
      replaceBlock(this.editor, this.mode === 'edit' ? this.currentBlock : null, markdown);
      new Notice(this.mode === 'edit' ? 'Time schedule updated.' : 'Time schedule inserted.');
      this.close();
    };

    const cancelBtn = footer.createEl('button', { text: 'キャンセル' });
    cancelBtn.onclick = () => this.close();
  }

  renderRows() {
    this.table.empty();
    const header = this.table.createDiv({ cls: 'tsb-form-header' });
    ['日付', '開始', 'h', 'm', '内容', '優先', '仕事', '子', '操作'].forEach(text => header.createDiv({ text }));

    this.rowInputs = [];
    this.entries.forEach((entry, index) => {
      entry.tasks = Array.isArray(entry.tasks) ? entry.tasks.map(normalizeTask) : [];
      const row = this.table.createDiv({ cls: 'tsb-form-row' });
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
        if (this.followTimeMode) this.applyFollowTimes();
        this.render();
      });

      const date = row.createEl('input', { type: 'date' });
      date.value = toIsoDate(entry.date) || todayISO();

      let time = null;
      let timeHour = null;
      let timeMinute = null;
      const displayTime = this.simpleTimeMode ? quantizeTimeToQuarter(entry.time || '') : normalizeTime(entry.time || '');
      const disabledByFollow = this.followTimeMode && index > 0;
      if (this.simpleTimeMode) {
        const tw = row.createDiv({ cls: 'tsb-time-select-wrap' });
        const parts = timeParts(displayTime);
        timeHour = tw.createEl('select');
        timeHour.createEl('option', { value: '', text: '--' });
        for (let h = 0; h <= 30; h++) {
          const value = pad2(h);
          const opt = timeHour.createEl('option', { value, text: value });
          if (value === parts.hour) opt.selected = true;
        }
        tw.createSpan({ cls: 'tsb-time-sep', text: ':' });
        timeMinute = tw.createEl('select');
        ['00', '15', '30', '45'].forEach(value => {
          const opt = timeMinute.createEl('option', { value, text: value });
          if (value === parts.minute) opt.selected = true;
        });
        timeHour.disabled = disabledByFollow;
        timeMinute.disabled = disabledByFollow;
      } else {
        time = row.createEl('input', { type: 'text', placeholder: '09:00 / 26:00' });
        time.value = displayTime;
        time.inputMode = 'numeric';
        time.disabled = disabledByFollow;
      }

      const parts = durationParts(entry.duration || '');
      const hours = row.createEl('input', { type: 'text', placeholder: '2' });
      hours.inputMode = 'decimal';
      hours.value = parts.hours ? String(parts.hours) : '';

      const minutes = row.createEl('input', { type: 'text', placeholder: '30' });
      minutes.inputMode = 'numeric';
      minutes.value = parts.minutes ? String(parts.minutes) : '';

      const contentWrap = row.createDiv({ cls: 'tsb-content-and-tasks' });
      const content = contentWrap.createEl('input', { type: 'text', placeholder: 'シャワー→予定作成' });
      content.value = entry.content || '';

      const priority = row.createEl('select');
      [
        ['', 'なし'],
        ['!!!', '!!!'],
        ['!!', '!!'],
        ['!', '!']
      ].forEach(([value, label]) => {
        const opt = priority.createEl('option', { value, text: label });
        if (value === String(entry.priority || '')) opt.selected = true;
      });

      const workButton = row.createEl('button', { text: '💼', cls: `tsb-icon-toggle tsb-work-toggle ${entry.work ? 'is-active' : ''}` });
      workButton.setAttribute('title', 'この行を仕事時間として集計');
      workButton.type = 'button';
      workButton.dataset.active = entry.work ? '1' : '0';

      const taskToggle = row.createEl('button', { text: '▾', cls: 'tsb-icon-toggle tsb-task-editor-toggle' });
      taskToggle.type = 'button';
      taskToggle.setAttribute('title', '子タスク編集を開閉');

      const taskPanel = this.table.createDiv({ cls: 'tsb-task-panel is-collapsed' });
      const taskList = taskPanel.createDiv({ cls: 'tsb-task-editor-list' });
      const hiddenList = taskPanel.createDiv({ cls: 'tsb-hidden-task-list' });
      const renderTaskEditor = () => {
        taskList.empty();
        hiddenList.empty();
        const tasks = this.entries[index].tasks || [];
        tasks.forEach((task, taskIndex) => {
          if (task.hidden) return;
          const taskRow = taskList.createDiv({ cls: 'tsb-task-editor-row' });
          taskRow.setAttribute('draggable', 'true');
          taskRow.addEventListener('dragstart', (event) => {
            event.dataTransfer.setData('text/plain', String(taskIndex));
            event.dataTransfer.effectAllowed = 'move';
          });
          taskRow.addEventListener('dragover', (event) => event.preventDefault());
          taskRow.addEventListener('drop', (event) => {
            event.preventDefault();
            const from = Number(event.dataTransfer.getData('text/plain'));
            if (!Number.isFinite(from) || from === taskIndex) return;
            const [moved] = tasks.splice(from, 1);
            tasks.splice(taskIndex, 0, moved);
            renderTaskEditor();
            this.updatePreview();
          });
          const done = taskRow.createEl('input', { type: 'checkbox' });
          done.checked = !!task.done;
          done.onchange = () => { task.done = !!done.checked; this.updatePreview(); };
          const taskInput = taskRow.createEl('input', { type: 'text', placeholder: '子タスク' });
          taskInput.value = task.text || '';
          taskInput.addEventListener('input', () => { task.text = taskInput.value || ''; this.updatePreview(); });
          const behavior = taskRow.createEl('select');
          [['move', '完了↓'], ['hide', '完了で非表示'], ['fixed', '固定']].forEach(([value, label]) => {
            const opt = behavior.createEl('option', { value, text: label });
            if (normalizeTaskBehavior(task.behavior) === value) opt.selected = true;
          });
          behavior.onchange = () => {
            task.behavior = normalizeTaskBehavior(behavior.value);
            task.pinned = task.behavior === 'fixed';
            this.updatePreview();
          };
          const hide = taskRow.createEl('button', { text: '隠す', cls: 'tsb-mini-button' });
          hide.type = 'button';
          hide.onclick = () => { task.hidden = true; renderTaskEditor(); this.updatePreview(); };
          const del = taskRow.createEl('button', { text: '×', cls: 'tsb-mini-button tsb-danger' });
          del.type = 'button';
          del.onclick = () => { tasks.splice(taskIndex, 1); renderTaskEditor(); this.updatePreview(); };
        });

        const hiddenTasks = tasks.map((task, taskIndex) => ({ task, taskIndex })).filter(x => x.task.hidden);
        if (hiddenTasks.length) {
          hiddenList.createDiv({ cls: 'tsb-hidden-title', text: '非表示リスト' });
          hiddenTasks.forEach(({ task, taskIndex }) => {
            const hr = hiddenList.createDiv({ cls: 'tsb-hidden-task' });
            hr.createSpan({ text: task.text || '無題タスク' });
            const restore = hr.createEl('button', { text: '戻す', cls: 'tsb-mini-button' });
            restore.type = 'button';
            restore.onclick = () => { tasks[taskIndex].hidden = false; renderTaskEditor(); this.updatePreview(); };
          });
        }
      };
      renderTaskEditor();

      taskToggle.onclick = () => {
        const collapsed = !taskPanel.hasClass('is-collapsed');
        taskPanel.toggleClass('is-collapsed', collapsed);
        taskToggle.setText(collapsed ? '▾' : '▴');
      };

      const addTaskBtn = taskPanel.createEl('button', { text: '+ 子タスク', cls: 'tsb-mini-button' });
      addTaskBtn.type = 'button';
      addTaskBtn.onclick = () => {
        this.syncEntriesFromInputs(false);
        this.entries[index].tasks = this.entries[index].tasks || [];
        this.entries[index].tasks.push({ text: '', done: false, hidden: false, pinned: false, behavior: 'move' });
        renderTaskEditor();
        this.updatePreview();
      };

      const ops = row.createDiv({ cls: 'tsb-row-ops' });
      const up = ops.createEl('button', { text: '↑', cls: 'tsb-mini-button tsb-sort-button' });
      up.disabled = index === 0;
      up.onclick = () => {
        this.syncEntriesFromInputs();
        [this.entries[index - 1], this.entries[index]] = [this.entries[index], this.entries[index - 1]];
        if (this.followTimeMode) this.applyFollowTimes();
        this.render();
      };
      const down = ops.createEl('button', { text: '↓', cls: 'tsb-mini-button tsb-sort-button' });
      down.disabled = index === this.entries.length - 1;
      down.onclick = () => {
        this.syncEntriesFromInputs();
        [this.entries[index], this.entries[index + 1]] = [this.entries[index + 1], this.entries[index]];
        if (this.followTimeMode) this.applyFollowTimes();
        this.render();
      };
      const clear = ops.createEl('button', { text: 'クリア', cls: 'tsb-mini-button' });
      clear.onclick = () => {
        date.value = todayISO();
        priority.value = '';
        if (time) time.value = '';
        if (timeHour) timeHour.value = '';
        if (timeMinute) timeMinute.value = '00';
        hours.value = '';
        minutes.value = '';
        workButton.dataset.active = '0';
        workButton.removeClass('is-active');
        content.value = '';
        this.entries[index].tasks = [];
        renderTaskEditor();
        this.syncEntriesFromInputs();
        if (this.followTimeMode) this.applyFollowTimes();
        this.refreshInputsFromEntries();
        this.updatePreview();
      };
      const del = ops.createEl('button', { text: '削除', cls: 'tsb-mini-button tsb-danger' });
      del.onclick = () => {
        this.syncEntriesFromInputs();
        this.entries.splice(index, 1);
        if (!this.entries.length) this.entries.push({ date: todayISO(), priority: '', work: false, time: '', duration: '', content: '', tasks: [] });
        if (this.followTimeMode) this.applyFollowTimes();
        this.render();
      };

      const onAnyRowChange = () => {
        this.syncEntriesFromInputs();
        if (this.followTimeMode) {
          this.applyFollowTimes();
          this.refreshInputsFromEntries();
        }
        this.updatePreview();
      };

      workButton.onclick = () => {
        const next = workButton.dataset.active !== '1';
        workButton.dataset.active = next ? '1' : '0';
        workButton.toggleClass('is-active', next);
        onAnyRowChange();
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
        onAnyRowChange();
      });
      minutes.addEventListener('input', () => {
        const raw = String(minutes.value || '').trim().toLowerCase().replace('分', 'm');
        if (raw) {
          const n = Number(raw.replace(/min|m/g, ''));
          if (Number.isFinite(n)) minutes.value = String(Math.max(0, Math.round(n)) || '');
        }
        this.normalizeMinuteOverflow(hours, minutes);
        onAnyRowChange();
      });

      [date, priority, content].forEach(input => input.addEventListener('input', onAnyRowChange));
      if (time) time.addEventListener('input', onAnyRowChange);
      if (timeHour) timeHour.addEventListener('change', onAnyRowChange);
      if (timeMinute) timeMinute.addEventListener('change', onAnyRowChange);

      this.rowInputs.push({ date, priority, time, timeHour, timeMinute, hours, minutes, workButton, content, entryIndex: index });
    });
  }

  entryEndTime(entry) {
    const duration = durationToMinutes(entry && entry.duration);
    if (!entry || !entry.time || !duration) return entry && entry.time ? normalizeTime(entry.time) : '';
    return addMinutesToTime(entry.time, duration);
  }

  applyFollowTimes() {
    if (!this.followTimeMode || !Array.isArray(this.entries)) return;
    for (let i = 1; i < this.entries.length; i++) {
      const prev = this.entries[i - 1];
      const end = this.entryEndTime(prev);
      if (end) this.entries[i].time = end;
    }
  }

  getTimeFromRow(row) {
    if (row.time) return normalizeTime(row.time.value || '');
    if (row.timeHour) return combineTimeParts(row.timeHour.value, row.timeMinute ? row.timeMinute.value : '00');
    return '';
  }

  setTimeToRow(row, timeValue) {
    const t = this.simpleTimeMode ? quantizeTimeToQuarter(timeValue || '') : normalizeTime(timeValue || '');
    if (row.time) {
      row.time.value = t;
      return;
    }
    if (row.timeHour) {
      const parts = timeParts(t);
      row.timeHour.value = parts.hour || '';
      if (row.timeMinute) row.timeMinute.value = parts.minute || '00';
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
      if (row.workButton) {
        row.workButton.dataset.active = entry.work ? '1' : '0';
        row.workButton.toggleClass('is-active', !!entry.work);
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
      return {
        date: row.date.value || todayISO(),
        priority: ['!!!', '!!', '!'].includes(row.priority ? row.priority.value : '') ? row.priority.value : '',
        work: !!(row.workButton && row.workButton.dataset.active === '1'),
        time: this.simpleTimeMode ? quantizeTimeToQuarter(timeValue) : normalizeTime(timeValue),
        duration: minutesToDuration((hours * 60) + minutes),
        content: row.content.value || '',
        tasks: preserveTasks ? ((current.tasks || []).map(normalizeTask)) : (current.tasks || [])
      };
    });
  }

  updatePreview() {
    if (!this.previewEl) return;
    this.syncEntriesFromInputs();
    if (this.followTimeMode) this.applyFollowTimes();
    renderSchedule(this.previewEl, this.entries, this.plugin.settings, this.previewPreset, { showHeader: !!this.headerEnabled, title: this.headerTitle });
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
  async onload() {
    await this.loadSettings();

    this.registerMarkdownCodeBlockProcessor('timeschedule', (source, el, ctx) => {
      const parsed = parseBlock(source);
      const entries = parsed.entries;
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
        const markdown = buildCodeBlock(nextEntries, { showHeader: parsed.showHeader, title: parsed.title, preset: parsed.preset });
        replaceBlock(editor, block, markdown);
        return true;
      };
      renderSchedule(el, entries, this.settings, parsed.preset || undefined, {
        showHeader: parsed.showHeader,
        title: parsed.title,
        editButton: true,
        onTaskToggle: (entryIndex, taskIndex, checked) => {
          const next = cloneEntries(entries);
          const task = next[entryIndex] && next[entryIndex].tasks ? next[entryIndex].tasks[taskIndex] : null;
          if (!task) return;
          task.done = checked;
          if (checked && task.behavior === 'hide') task.hidden = true;
          if (task.behavior === 'move') {
            next[entryIndex].tasks = [
              ...next[entryIndex].tasks.filter(t => t.behavior === 'fixed'),
              ...next[entryIndex].tasks.filter(t => t.behavior !== 'fixed' && !t.done),
              ...next[entryIndex].tasks.filter(t => t.behavior !== 'fixed' && t.done)
            ];
          }
          if (!persistEntries(next)) new Notice('チェック状態を保存できませんでした。編集モードで更新してください。');
        },
        onTaskRestore: (entryIndex, taskIndex) => {
          const next = cloneEntries(entries);
          const task = next[entryIndex] && next[entryIndex].tasks ? next[entryIndex].tasks[taskIndex] : null;
          if (!task) return;
          task.hidden = false;
          if (!persistEntries(next)) new Notice('非表示タスクを復元できませんでした。編集モードで更新してください。');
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
      id: 'insert-sample-time-schedule-block',
      name: 'Insert time schedule block',
      editorCallback: (editor) => {
        const d = todayISO();
        const sample = [
          { date: d, priority: '!!!', work: false, time: '05:00', duration: '2h', content: '起床＆整理→腹筋&ぷら下がり→コールドシャワー→発信作成', tasks: [{ text: '水を飲む', done: false, hidden: false, behavior: 'move' }] },
          { date: d, priority: '!!', work: true, time: '07:55', duration: '5h30m', content: 'スタバ(400×4)', tasks: [{ text: '最重要タスクから着手', done: false, hidden: false, behavior: 'fixed' }] },
          { date: d, priority: '!', time: '13:30', duration: '5h', content: '帰宅簡易飯→オランダ屋/家' },
          { date: d, priority: '', time: '19:15', duration: '', content: '帰宅飯→皿洗い→5分てんちゃん' },
          { date: d, priority: '!!', work: true, time: '20:30', duration: '2h30m', content: '仕事再開', tasks: [] },
          { date: d, priority: '', time: '23:00', duration: '', content: '風呂→トゲ考振り返り評価→就寝' }
        ];
        editor.replaceRange(`${buildCodeBlock(sample, { showHeader: true, title: '今日の予定', preset: this.settings.preset || 'softBlue' })}\n`, editor.getCursor());
      }
    });

    this.addSettingTab(new TimeScheduleSettingTab(this.app, this));
  }

  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
    this.settings.customColors = Object.assign({}, DEFAULT_SETTINGS.customColors, this.settings.customColors || {});
  }

  async saveSettings() {
    await this.saveData(this.settings);
  }
};
