---
project: brenebase
by: Claude (cloud session)
date: 2026-11-29
branch: main
title: Brene relay reachable over Tailscale
---
## Done
- brene-relay --tailnet (or BRENE_TAILNET=1): listens on all addresses; requests from this PC and from Tailscale addresses (100.64.0.0/10, fd7a:115c:a1e0::/48) are let in without a key; anything else gets 403 (or needs the --lan key).
- PC agent starts the Brene relay with --tailnet (helpers can now carry args).

## Tested
- node test.mjs 69/69; relay 26, story 84, library 38.
- Started with --tailnet here: 200 from 127.0.0.1, 403 from another address; Tailscale address check on sample addresses.

## Not tested
- A real Tailscale device reaching the PC. Windows Firewall may ask to allow Node the first time.

## Broken

## Open
- Library tiles need the relay beside VaM (it reads the VaM folder).

## Settings changed
- New optional env BRENE_TAILNET.
