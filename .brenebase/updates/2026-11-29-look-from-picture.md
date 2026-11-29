---
project: brenebase
by: Claude (cloud session)
date: 2026-11-29
branch: main
title: Brene relay reads a character's look from a picture; picture reader shown and fetched on the PC tab
---
## Done
- pc/brene-relay/look.mjs: POST /look/read sends a picture to the vision model in LM Studio (type vlm, ttl 120 s) and returns fixed traits (hair, skin, eyes, build, height, bust, waist, hips, face, makeup, clothing words). GET /look/reader says whether one is installed. Pictures up to 16 MB on that route only.
- PC agent reports the picture reader (installed model, downloading, failed) and fetches it by itself a minute after start when LM Studio has none (VISION_AUTO=off stops that).
- PC tab: Picture reader row shows ready / downloading / failed / not installed.

## Tested
- look.test.mjs 16/16 (stand-in LM Studio): traits, data URL, ttl, no person, no picture, 5 MB picture, no reader installed.
- node test.mjs 69/69; relay 26, story 84, library 38.

## Not tested
- The real vision model on the PC (Qwen2.5-VL 7B) and how well it reads looks.

## Broken

## Open
- VaM computer still cannot reach the relay over Tailscale, so From a picture cannot be used from VaM yet.

## Settings changed
- New optional env VISION_AUTO (off stops the automatic download), VISION_MODEL (pick a reader).
