---
project: brenebase
by: Claude (cloud session)
date: 2026-11-28
branch: main
title: PC agent now looks after the Brene relay (VaM) and the VITURE helper
---
## Done
- Brene relay now lives here: pc/brene-relay (relay, story, library, hands page, start-brene.bat), Margo pictures in pc/story, tests in pc/brene-relay/test. The Brenelandtest copy was removed.
- Server serves those folders through /pc-files and the manifest, so the PC agent self-updates them.
- PC agent: new helpers "Brene relay (VaM)" on port 8767 (starts at login 8 s after the worker, restarts when its files change) and "VITURE glasses helper" on port 8766 (manual start, path from VITURE_BAT or C:\Viture\start-viture.bat).
- PC tab: rows for both with start/stop and log.
- Relay reads the local Wizra persona from BRENAI_DIR when set.

## Tested
- node test.mjs: 69/69.
- Relay 26, story 84, library 38 passed from the new folder.

## Not tested
- Agent self-update and autostart of the relay on Andrew's PC.
- VITURE start from the PC tab.

## Broken

## Open
- Relay still needs BRENAI_PIN (or BRENAI_PASSWORD) in the PC environment to sign in to Brenai.

## Settings changed
- New optional PC env vars: BRENAI_DIR, VITURE_BAT.
