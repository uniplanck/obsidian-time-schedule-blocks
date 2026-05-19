# Changelog

## 0.7.1

- Fixed priority badge placement before duration in right metadata.
- Improved child task toggles, hidden task restore, pinned behavior, and builder stability.
- Kept compact duration labels such as `2h30m` and `45m`.

## 0.7.0

- Added per-row work tracking with a 💼 toggle.
- Header now shows total work scheduled time as `仕事予定時間 hh:mm` when work rows exist.
- Added child tasks for each schedule row. Click a schedule row to expand/collapse its tasks.
- Added task checkbox behavior: move completed tasks down, hide completed tasks, or keep tasks fixed.
- Added hidden task restore list inside the builder popup.
- Added drag-and-drop reordering for schedule rows and child tasks.
- Added 26:00-style date rollover support for start/end time display and manual input.
- Stored color preset per block with `@preset=...` so edited colors update reliably.

## 0.6.0

- Added simple quarter-minute time mode.
- Added follow previous end time mode.
- Added row sort controls.
- Redesigned header as a compact box title.
- Settings button now appears on box hover.
- Moved priority marks to the right metadata area before duration.
- Changed duration labels from `min` to `m`.
- Fixed duplicate variable syntax issue from previous generated bundle.
