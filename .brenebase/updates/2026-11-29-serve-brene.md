---
project: brenebase
by: Claude (cloud session)
date: 2026-11-29
branch: main
title: Brene relay shared over Tailscale serve (port 8768), no firewall prompt
---
## Done
- PC agent action serve-brene: tailscale serve --bg --http 8768 http://127.0.0.1:8767, run by itself 20 s after the agent starts (Windows), and from a "Share over Tailscale" button on the PC tab. No admin and no firewall rule needed.
- Brene in VaM tries andrews-pc:8768 (name and 100.64.228.99) before the direct port.

## Tested
- node test.mjs 69/69; agent syntax checked; Brene compiles against stand-ins.

## Not tested
- tailscale serve on the PC (Serve may need enabling once in the Tailscale admin page; the note would show the link).

## Broken
- The firewall button's UAC prompt can only be answered at the PC.

## Open

## Settings changed
- Tailscale serve on andrews-pc: tailnet port 8768 -> 127.0.0.1:8767.
