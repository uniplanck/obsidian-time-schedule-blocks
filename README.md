# Time Schedule Blocks

Visual schedule blocks for Obsidian.

## v0.11.6

- Daily compare sources can be selected by `syncId` from other markdown files in the same vault.
- Cross-file selections are stored with `leftSourcePath=...` / `rightSourcePath=...` alongside `leftSyncId` / `rightSyncId`; older notes with only syncId still work.
- Duplicate syncIds are not auto-picked; daily compare shows a compact warning instead.
- Cross-file sources are read-only from the compare view. The edit button opens the source note instead of mutating it.

## v0.11.5

- Daily compare top header (`予定 / 実施`, date, `比較設定`) can collapse or expand the whole comparison body while keeping the header visible.

## v0.11.4

- Daily compare 予定 / 実施 column headers can collapse or expand each column body while keeping headers, totals, and edit buttons visible.

## v0.11.3

- Fixes rendered task badge alignment by giving the left indicator a fixed slot shared by the empty circle and count badge.
- Hides the right-side task count while keeping duration, productivity labels, child task UI, and open/close controls visible.

## v0.11.2

- The left child task indicator now shows the incomplete child task count instead of a solid dot.
- `0` incomplete tasks show an empty circle; `1` or more show a number badge, capped as `9+`.
- Nested incomplete child tasks are included recursively, while completed tasks are not counted.

## v0.11.1

- Daily compare can directly select left/right columns by `syncId`:
  - `leftSyncId=...`
  - `rightSyncId=...`
- The compare settings editor lists syncId sources from the current note and labels them by block header/title when available, with syncId shown as fallback/secondary text.
- Column titles can be overridden with `leftTitle=...` and `rightTitle=...`.
- Left date pills can be controlled per compare column with `leftShowDatePill=true|false` and `rightShowDatePill=true|false`; when omitted, the source block setting is used.
- Extended times such as `24:30` and `26:00` remain on the source logical day for daily compare inclusion.

Example:

````
```timeschedule-diff
date=2026-05-27
scope=file
view=daily
leftSyncId=plan-20260527
rightSyncId=actual-20260528
leftTitle=予定
rightTitle=実施
leftShowDatePill=false
rightShowDatePill=true
```
````

## v0.11.0

- Adds `timeschedule-diff` `view=daily` for daily planned/actual comparison.
- `@planned=true` blocks are planned items; `@planned` missing or `@planned=false` blocks are actual items.
- Daily compare renders PC as 2 columns and SP/mobile as stacked columns.

## v0.10.41

- Changes the per-block left date pill/frame setting to a button-style toggle.

## v0.10.40

- Adds a per-block editor setting to show/hide the rendered left date pill/frame.

## v0.10.39

- Hides the rendered header actual/executed time display, keeping only productivity planned totals.

## v0.10.38

- Removes the rendered header planned-total display and fixes productivity header totals to count only explicit productivity states.

## v0.10.37

- Makes SP editor productivity controls one row and removes the rendered task "非表示" label.

## v0.10.36

- Opens rendered child task descendants recursively when a schedule row or task row is opened.

## v0.10.34

- Hides all-day labels in rendered rows, aligns child-task markers, adds remaining task counts, and adds PC/SP rendered font-size settings.

## v0.10.33

- Hardens SP/mobile rendered width containment and compacts /time editor cards and child task editor.

## v0.10.32

- Repairs iPhone editor width/scroll, makes editor child tasks discoverable, compacts mobile schedule cards, and restores rendered header totals.

## v0.10.31

- Added a transparent native hit button to rendered nested task rows so child tasks can open and close their own child panels without covering checkboxes.

## v0.10.30

- Polished the native full-row child-task hit button so it stays transparent and removed the visible right-side child-task fallback button.

## v0.10.29

- Switches render child-task row tap to a native full-row hit button because listener/proxy approaches were unreliable in real Obsidian.

## v0.10.28

- Binds child-task row tap to the visible rendered card/wrapper while retaining the explicit button fallback.

## v0.10.27

- Restores previous-feeling render row tap by proxying row taps to the working explicit child-task button.

## v0.10.26

- Added a visible render-view child-task toggle button because row-tap behavior was unreliable in real Obsidian.

## v0.10.25

- render-view child-task tap toggle hardfix

## v0.10.24

- Added a third productivity state: **半生産** (half productive) in addition to 生産 (productive) and 非生産 (unproductive).
- The duration of half-productive tasks is split equally (50/50) between the productive and unproductive totals, without double-counting the total duration.
- Parse `halfProductive_` / `semiProductive_` / `半生産_` tokens in Markdown blocks.
- Added support for "半生産背景" (half-productive background) settings and CSS styles.
- Restored delegated tap/click open-close for rendered schedule rows with child task panels.

## v0.10.23

- Removed the `/time` editor Preview pane, stabilized modal height with internal scrolling, aligned background controls, and cleaned up compact row / child-task editing UI.
- Added saved-state deletion and row whitespace click/tap for opening child tasks without a visible child-task button.
- Focus on row inputs and child-task checkboxes no longer changes compact row geometry.
- Restored rendered view child task display, including inline expand/collapse behavior.
- Header/display settings now persist immediately when changed.
- Incomplete and completed task visibility both default to ON.

## v0.10.22

- Repaired desktop `/time` layout width: the right Preview pane now appears only at safer wide modal widths, stays bounded, and schedule cards wrap controls without horizontal overflow.
- Reduced `/time` schedule card height with compact normal rows, focus-expanded editing labels, compact meta/status chips, and tighter operation controls.

## v0.10.21

- Consolidated the `/time` editor layout with desktop edit/preview panes, compact advanced settings, card-like schedule rows, and easier save/close access.
- Expanded short editor labels such as 生産 / 非生産 / 子タスク / 相対 / 予定 while keeping the existing mobile editor flow.

## v0.10.20

- Added block-level 生産背景 / 非生産背景 presets in the `/time` 詳細設定 controls.
- Productive and unproductive schedule rows can now use independent readable background colors.
- `なし` disables the row background while preserving the existing productive/unproductive markers.

## v0.10.19

- Added manual-mode task/subtask drag handles for sibling reorder and parent-child moves.
- Rejected drops that would exceed the existing 3-level task nesting limit.
- Disabled task drag/drop with a visible note when task sort mode is not manual.

## v0.10.18

- Added task/subtask priority markers (`!`, `!!`, `!!!`) with compact editor controls.
- Added task display sort modes: manual, created, kana, and priority.
- Kept manual task order intact while non-manual sort modes only change display order.

## v0.10.17

- Made 未完了表示 / 完了表示 independent with a safe non-empty fallback.
- Added blur/change autosave for edited schedule and task fields, with IME-safe Enter handling.
- Added Enter/Shift+Enter creation focus and stable 今日/+1/+10 badge widths.

## v0.10.16

- Added mobile bottom sheet controls for date, start time, and duration.
- Added all-day schedule entries with compact mobile editor toggles and date-only rendering.
- Tightened mobile cards, added per-card 予定追加, and reinforced mobile width classes after reopen.

## v0.10.15

- Added mobile 表示幅 controls for rendered Time Schedule Blocks: 標準 / 広め / 全幅 plus px margin.
- Default mobile display is 広め with a small side margin, applied only to Time Schedule Blocks.
- Optional note CSS class: add `cssclasses: tsb-mobile-page-tight` in frontmatter to tighten the note page padding on that note only.

## v0.10.14

- Added 表示サイズ quick controls inside mobile 詳細設定 for the `/time` edit popup.
- The control uses the existing SP popup density setting, persists changes, and updates the open popup.
- Kept header/meta controls and 予定を追加 controls available on mobile.

## v0.10.13

- Added `SP編集ポップアップ密度` with a 90% default for a more compact mobile editor popup.
- Added optional mobile popup control height and card padding numeric settings.
- Left desktop editor, rendered `/time` output, and `/timex` behavior unchanged.

## v0.10.11

- Restored mobile 詳細設定 with header/meta controls below the compact 状態保存 / 保存状態なし / 復元 row.
- Kept compact mobile cards and cleaned the expanded card order for date/start, duration/priority, status, title, and actions.
- Left desktop and `/timex` behavior unchanged.

## v0.10.10

- Collapsed mobile 詳細設定 by default and kept its controls compact when opened.
- Repaired mobile card density so start time, duration labels, status, and operations stay readable without clipping.
- Left desktop and `/timex` behavior unchanged.

## v0.10.9

- Tightened the mobile expanded card layout so date, start time, duration, priority, status, and actions use compact rows without clipping.
- Moved desktop-meta builder controls into a compact mobile 詳細設定 section above the cards.
- Kept mobile Preview collapsed by default with an expanded height around 32dvh.

## v0.10.8

- Compacted the separate mobile `/time` editor into grouped rows for date, time, duration, priority, status, and actions.
- Mobile now exposes the existing header, sync ID, option toggles, task display mode, mode, target, and color controls in a compact top area.
- Mobile Preview still starts collapsed and expands to a smaller scrollable area.

## v0.10.7

- Rebuilt the mobile `/time` editor as a separate full-width card list instead of reusing the desktop grid rows.
- Mobile cards show row number, date/today, start time, duration, title, and productive/unproductive state in the summary.
- Mobile Preview starts collapsed and opens in its own scroll area without covering inputs or footer actions.

## v0.10.6

- Reworked the mobile `/time` editor so rows are full-width cards, not compressed desktop grid rows.
- Expanded mobile cards now use labeled vertical groups for date, start, duration, priority, status/task toggles, title, and actions.
- Mobile Preview remains collapsed by default and footer actions stay reachable by vertical scrolling.

## v0.10.5

- Rebuilt the mobile `/time` editor rows as tappable summary cards that expand into one full-width editor at a time.
- Mobile Preview stays collapsed by default and opens below the editor without covering inputs.

## v0.10.4

- Fixed the iPhone edit modal touch/input handling so row fields and action buttons are actually tappable/editable.
- Mobile preview is collapsible and opens at a practical scrollable height around 260px / 34dvh.

## v0.10.3

- Fixed iPhone builder popup scrolling with a viewport-safe scroll body and reachable footer buttons.
- Added explicit `保存` / `閉じる` buttons.
- Added `状態保存` / `復元`; restored schedules are inserted as a new `timeschedule` block with a new `@syncId`.

## v0.10.2

- Improved mobile and touch UI for the builder popup, rendered schedule rows, and `timex` difference cards.

## v0.10.1

- `timeschedule-diff` now separates 生産 and 非生産, with 生産 emphasized.
- Schedule rows now use `●` / `○` before content to show whether child tasks exist.
- Duration badges keep a fixed right-aligned width for cleaner row alignment.

## v0.10.0

- Schedule rows and child task rows now open/close child tasks by row click.
- Added `/timex` commands and `timeschedule-diff` blocks for planned vs actual productive/unproductive differences.
- Builder child tasks now have bulk behavior controls: 完了↓ / 固定 / 非表示.
- Builder can switch between 未完了表示 and 完了表示 so hidden completed tasks remain recoverable.

## v0.9.0

- Added nested child tasks up to 3 levels in rendered blocks and the builder.
- Header/summary area now collapses and expands the schedule body by click.
- Added per-block planned labels (`@planned=true`) for 生産予定時間 / 非生産予定時間.
- Added per-block relative date badges (`@relativeDate=true`) for 今日 / 明日 / 昨日 / +2 / -2.
- Child task checkbox changes keep the task panel open.

## v0.8.0

- Fixed child task input/add/delete persistence.
- Added sync IDs and read-only `timeschedule-sync` display blocks.
- Replaced work tracking with exclusive productive/unproductive totals.
- Improved follow-time reverse duration updates and non-quarter minute handling.

## v0.7.2

- Child task controls are now add, edit, complete, delete, pin, and reorder.
- Fixed child task add/delete persistence and completed-task ordering.
- Existing old hidden task markers are read as normal tasks and are not saved again.

## v0.7.1

- Fixed priority badges so they render in the right metadata area before duration.
- Stabilized child task editing, pinned tasks, and rendered block task toggles.
- Kept duration display in compact `2h30m` / `45m` format.

## v0.7.0

- Header title appears as a compact box title.
- Header shows `仕事予定時間 hh:mm` when rows are marked as work with 💼.
- Builder has icon-only modes:
  - `⏱` simple time mode: minute choices are 00 / 15 / 30 / 45.
  - `🔗` follow mode: following rows start at the previous row end time.
- Each row can have child tasks. Click the schedule row in preview/reading view to reveal tasks.
- Child tasks support checkbox completion, completed-task move-down, fixed tasks, and drag sorting.
- Schedule rows support drag sorting and up/down buttons.
- Times can use rollover notation such as `26:00`.
- Color preset is stored per block with `@preset=...` to avoid stale color display after editing.

## Example

```timeschedule
@header=on
@title=今日の予定
@syncId=tsb-example
@preset=softBlue
@productiveBg=green
@unproductiveBg=red
@planned=true
@relativeDate=true
25/05/19-07:55｜!!_productive_5h30m_スタバ作業
  - [ ] @fixed 最重要タスクから着手
    - [ ] 資料を開く
  - [ ] 返信処理
25/05/19-26:00｜!_30m_明日の準備
```

```timeschedule-sync
path: relative/path/to/file.md
id: tsb-example
```

```timeschedule-diff
date=2026-05-19
scope=file
```

Daily planned/actual compare:

```timeschedule-diff
view=daily
date=2026-05-27
```

In daily compare, `@planned=true` timeschedule blocks appear under 予定, while blocks with `@planned` missing or `@planned=false` appear under 実施. Desktop renders 予定 / 実施 in 2 columns; mobile stacks 予定 then 実施.
