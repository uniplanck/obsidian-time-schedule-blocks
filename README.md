# Time Schedule Blocks

Visual schedule blocks for Obsidian.

## v0.7.1

- Fixed priority badges so they render in the right metadata area before duration.
- Stabilized child task editing, hidden task restore, pinned tasks, and rendered block task toggles.
- Kept duration display in compact `2h30m` / `45m` format.

## v0.7.0

- Header title appears as a compact box title.
- Header shows `仕事予定時間 hh:mm` when rows are marked as work with 💼.
- Builder has icon-only modes:
  - `⏱` simple time mode: minute choices are 00 / 15 / 30 / 45.
  - `🔗` follow mode: following rows start at the previous row end time.
- Each row can have child tasks. Click the schedule row in preview/reading view to reveal tasks.
- Child tasks support checkbox completion, completed-task move-down, completed-task hiding, fixed tasks, hidden-task restore, and drag sorting.
- Schedule rows support drag sorting and up/down buttons.
- Times can use rollover notation such as `26:00`.
- Color preset is stored per block with `@preset=...` to avoid stale color display after editing.

## Example

```timeschedule
@header=on
@title=今日の予定
@preset=softBlue
25/05/19-07:55｜!!_work_5h30m_スタバ作業
  - [ ] @fixed 最重要タスクから着手
  - [ ] 返信処理
25/05/19-26:00｜!_30m_明日の準備
```
