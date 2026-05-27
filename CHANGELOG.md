# Changelog

## 0.11.6

- Public beta baseline for BRAT installation and README readiness polish.
- Added daily compare source selection by `syncId` from other markdown files in the vault.
- Added `leftSourcePath` / `rightSourcePath` for cross-file-safe syncId resolution, with duplicate syncId warnings and read-only cross-file edit behavior.

## 0.11.5

- Retargeted daily compare collapse to the top header row (`予定 / 実施`, date, `比較設定`), hiding only the comparison body while keeping the header visible.

## 0.11.4

- Added daily compare header collapse: clicking 予定 or 実施 toggles that column body while keeping the column card, totals, and edit controls visible.

## 0.11.3

- Fixed rendered task badge alignment so the empty circle, numbers, and `9+` share a stable left slot.
- Hid the right-side rendered task count while preserving duration and productivity labels.

## 0.11.2

- Replaced the rendered left child task solid dot with an incomplete child task count badge, including nested incomplete tasks recursively.

## 0.11.1

- Added daily compare column settings for left/right syncId sources, titles, and date pill visibility.
- Kept extended times such as `24:30` and `26:00` on the source logical day in daily compare.
- Reused normal schedule row background behavior inside daily compare columns.

## 0.11.0

- Added `timeschedule-diff` `view=daily` for daily planned/actual comparison.
- Planned entries use existing `@planned=true` timeschedule blocks; actual entries use blocks where `@planned` is missing or false.
- Daily compare shows 予定 / 実施 columns on desktop and stacked columns on mobile.

## 0.10.41

- Changes the per-block left date pill/frame setting to a button-style toggle.

## 0.10.40

- Adds a per-block editor setting to show/hide the rendered left date pill/frame.

## 0.10.39

- Hides the rendered header actual/executed time display, keeping only productivity planned totals.

## 0.10.38

- Removes the rendered header planned-total display and fixes productivity header totals to count only explicit productivity states.

## 0.10.37

- Makes SP editor productivity controls one row and removes the rendered task "非表示" label.

## 0.10.36

- Opens rendered child task descendants recursively when a schedule row or task row is opened.

## 0.10.34

- Hides all-day labels in rendered rows, aligns child-task markers, adds remaining task counts, and adds PC/SP rendered font-size settings.

## 0.10.33

- Hardens SP/mobile rendered width containment and compacts /time editor cards and child task editor.

## 0.10.32

- Repairs iPhone editor width/scroll, makes editor child tasks discoverable, compacts mobile schedule cards, and restores rendered header totals.

## 0.10.31

- Added a transparent native hit button to rendered nested task rows so child tasks can open and close their own child panels without covering checkboxes.

## 0.10.30

- Polished the native full-row child-task hit button so it stays transparent and removed the visible right-side child-task fallback button.

## 0.10.29

- Switches render child-task row tap to a native full-row hit button because listener/proxy approaches were unreliable in real Obsidian.

## 0.10.28

- Binds child-task row tap to the visible rendered card/wrapper while retaining the explicit button fallback.

## 0.10.27

- Restores previous-feeling render row tap by proxying row taps to the working explicit child-task button.

## 0.10.26

- Added a visible render-view child-task toggle button because row-tap behavior was unreliable in real Obsidian.

## 0.10.25

- render-view child-task tap toggle hardfix

## 0.10.24

- Added a third productivity state: **半生産** (half productive / half unproductive).
- The duration of half-productive tasks is split equally (50/50) between the productive and unproductive totals, without double-counting the total duration.
- Parse `halfProductive_` / `semiProductive_` / `半生産_` tokens in Markdown blocks.
- Added support for "半生産背景" (half-productive background) settings and CSS styles.
- Restored delegated tap/click open-close for rendered schedule rows with child task panels.

## 0.10.23

- Removed the `/time` editor Preview pane and let the editor use the full modal width.
- Stabilized modal height, tightened schedule rows and child-task controls, aligned productive/unproductive background selectors, and added saved-state deletion.
- Replaced the visible child-task row button with safe row whitespace click/tap expansion.
- Prevented input and child-task checkbox focus from changing compact row geometry.
- Restored rendered view child task display, persisted header/display settings immediately, and defaulted incomplete/completed visibility to ON.

## 0.10.22

- Repaired the `/time` editor width behavior so the right Preview pane only uses the two-pane layout at safer wide modal widths.
- Bounded the Preview pane and made desktop schedule cards wrap labels, status controls, and operation buttons without horizontal overflow.
- Added a compact-density repair for schedule rows: repeated labels are compressed in the normal state, focused rows expand editing labels, and date/time/status/actions stay in tighter rows.

## 0.10.21

- Reorganized the `/time` editor into a clearer desktop edit pane plus sticky preview pane.
- Grouped lower-frequency display/sync/background controls into a compact settings section.
- Restyled schedule editor rows as cards with clearer labels and less prominent row actions.

## 0.10.20

- Added block-level productive/unproductive background color presets to `/time` 詳細設定.
- Rendered schedules and the builder preview now apply the selected productive/unproductive row backgrounds.
- Added `none` presets so each row background type can be disabled independently.

## 0.10.19

- Added manual-mode task/subtask drag handles for sibling reorder and parent-child moves.
- Rejected drops that would exceed the existing 3-level task nesting limit.
- Disabled task drag/drop with a visible note when task sort mode is not manual.

## 0.10.18

- Added task/subtask priority markers (`!`, `!!`, `!!!`) with compact editor controls.
- Added task display sort modes: manual, created, kana, and priority.
- Kept manual task order intact while non-manual sort modes only change display order.

## 0.10.17

- Made 未完了表示 / 完了表示 independent with a safe non-empty fallback.
- Added blur/change autosave for edited schedule and task fields, with IME-safe Enter handling.
- Added Enter/Shift+Enter creation focus and stable 今日/+1/+10 badge widths.

## 0.10.16

- Added mobile bottom sheet controls for date, start time, and duration.
- Added all-day entries with date-only rendering and excluded all-day rows from work totals.
- Tightened mobile editor density, added per-card 予定追加, and reinforced mobile reopen width classes.

## 0.10.15

- Added iPhone 表示幅 controls inside mobile 詳細設定 for rendered Time Schedule Blocks.
- Defaulted mobile rendered blocks to 広め with a small side margin, without changing global Obsidian note padding.
- Added opt-in `cssclasses: tsb-mobile-page-tight` CSS support for notes that should reduce reading-view padding.

## 0.10.14

- Added an iPhone-accessible 表示サイズ control inside mobile 詳細設定 for the `/time` edit popup.
- Reused the existing mobile popup density setting so quick choices persist and update the open popup.
- Preserved the v0.10.13 compact density behavior and restored mobile header/meta controls.

## 0.10.13

- Added numeric mobile/SP edit popup density settings with a default 90% compact layout.
- Applied the density only to the mobile builder modal through `tsb-mobile-density-setting-v01013`.
- Preserved desktop editor, `/time` output, and `/timex` behavior.

## 0.10.11

- Restored the mobile header/meta controls inside a visible 詳細設定 section below the state controls.
- Kept the v0.10.10 compact mobile card layout while ordering expanded rows as date/start, duration/priority, status, title, and actions.
- Preserved desktop editor and `/timex` behavior.

## 0.10.10

- Collapsed mobile 詳細設定 by default and tightened its expanded controls.
- Repaired mobile editor card readability for start time, duration, status, and operation rows.
- Preserved desktop editor, `/time`, and `/timex` behavior outside the mobile editor UI.

## 0.10.9

- Reduced mobile expanded card height and tightened date, start time, duration, priority, status, and action rows.
- Added compact mobile density classes and a 詳細設定 section for desktop-meta controls.
- Preserved collapsed mobile Preview with an expanded height around 32dvh.

## 0.10.8

- Compacted the separate mobile `/time` card editor with grouped date, time, duration, priority, status, and action rows.
- Exposed the existing desktop builder controls on mobile in a compact top tool area, including header, sync ID, option toggles, task display mode, mode, target, and color.
- Kept mobile Preview collapsed by default with a smaller expanded height.

## 0.10.7

- Rebuilt the Obsidian Mobile `/time` builder with separate `tsb-mobile-card-list` / `tsb-mobile-card` DOM instead of desktop grid rows.
- Added full-width mobile card summaries with row number, date/today, start time, duration, title, and productive/unproductive state.
- Kept mobile Preview collapsed by default with an internal scroll area around 40dvh and normal footer scrolling.

## 0.10.6

- Fixed the Obsidian Mobile `/time` builder so schedule rows become full-width cards instead of a squeezed desktop grid.
- Added a mobile-only vertical card editor with clear groups for date, start, duration, priority, productive/unproductive/task, title, and actions.
- Kept mobile Preview collapsed by default and footer actions reachable through normal vertical scrolling.

## 0.10.5

- Rebuilt mobile builder rows as tappable summary cards with a single expanded full-width editor.
- Stacked all mobile row edit controls at touch-friendly height so inputs are not clipped behind a tiny band.
- Kept mobile Preview collapsed by default and scrollable below the editor when opened.

## 0.10.4

- Fixed the iPhone builder modal touch/input handling so date, time, duration, content, priority, row toggles, and row actions are actually tappable/editable.
- Made the mobile preview collapsible with a practical scrollable height around 260px / 34dvh.

## 0.10.3

- Fixed builder modal scrolling on iPhone with a dedicated scroll body, safe viewport height, and reachable footer controls.
- Compact mobile builder rows so date, time, duration, content, toggles, and row actions stay reachable without horizontal clipping.
- Added explicit `保存` / `閉じる` buttons.
- Added saved schedule snapshots in `data.json` with `状態保存` / `復元`; restore creates a new block with a new sync ID.

## 0.10.2

- Improved mobile and touch layouts for the builder modal, rendered schedules, and timex difference cards.
- Mobile schedule rows now use readable cards with touch-friendly controls and split time fields.

## 0.10.1

- Redesigned `timeschedule-diff` into separate productive and unproductive sections.
- Emphasized the productive section and made unproductive totals visually secondary.
- Replaced the row `tasks` text with subtle `●` / `○` task markers.
- Fixed duration badges to use consistent right-aligned width.

## 0.10.0

- Added row-click schedule and nested child-task toggles without visible toggle buttons.
- Added `timeschedule-diff` and `/timex` commands for planned vs actual productive/unproductive differences.
- Restored child task hidden behavior with bulk panel controls and completed display mode in the builder.

## 0.9.0

- Added nested child tasks up to 3 levels with rendered checkboxes and builder editing.
- Added header click collapse for schedule body.
- Added per-block planned summary labels and relative date badges.
- Preserved open task panels after checkbox changes.

## 0.8.0

- Fixed child task edit/add/delete persistence.
- Added `@syncId` and read-only `timeschedule-sync` rendering.
- Added productive/unproductive exclusive row tracking and totals.
- Improved follow-time reverse duration updates and precise minute handling.

## 0.7.2

- Removed child task hide/restore UI and stopped saving hidden task markers.
- Fixed child task add/delete so existing tasks are preserved.
- Unified child task order: pinned, active, then completed.

## 0.7.1

- Fixed priority badge placement before duration in right metadata.
- Improved child task toggles, pinned behavior, and builder stability.
- Kept compact duration labels such as `2h30m` and `45m`.

## 0.7.0

- Added per-row work tracking with a 💼 toggle.
- Header now shows total work scheduled time as `仕事予定時間 hh:mm` when work rows exist.
- Added child tasks for each schedule row. Click a schedule row to expand/collapse its tasks.
- Added task checkbox behavior: move completed tasks down or keep tasks fixed.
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
