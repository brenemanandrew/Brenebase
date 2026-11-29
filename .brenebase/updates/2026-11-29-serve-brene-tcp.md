---
project: brenebase
by: Claude (cloud session)
date: 2026-11-29
branch: main
title: Brene relay over Tailscale serve as plain TCP
---
## Done
- serve-brene now switches off the web share on 8768 and forwards TCP 8768 to 127.0.0.1:8767. The web share answered "404 page not found" when reached by the PC's Tailscale address.

## Tested
- Andrew's phone reached andrews-pc:8768 over Tailscale (the 404 came from Tailscale on the PC), so the path through Tailscale works.
- node test.mjs 69/69.

## Not tested
- The TCP share on the PC.

## Fixed
- 404 page not found at 100.64.228.99:8768.

## Open

## Settings changed
- Tailscale serve on andrews-pc: TCP 8768 -> 127.0.0.1:8767 (replaces the web share).
