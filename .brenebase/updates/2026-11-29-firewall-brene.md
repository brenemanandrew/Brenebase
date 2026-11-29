---
project: brenebase
by: Claude (cloud session)
date: 2026-11-29
branch: main
title: PC tab button to open the Brene relay to Tailscale devices in Windows Firewall
---
## Done
- PC agent action firewall-brene: adds the inbound rule "Brene relay (Tailscale)" (TCP 8767, remote 100.64.0.0/10, all profiles) with netsh; if Windows refuses without admin, it raises a UAC prompt on the PC. Checks first whether the rule exists.
- PC tab: "Let Tailscale devices in (firewall)" under the Brene relay row.

## Tested
- node test.mjs 69/69; agent file syntax checked.

## Not tested
- On the PC (netsh, UAC prompt).

## Broken
- VaM on the NucBox cannot reach the relay on andrews-pc yet.

## Open

## Settings changed
- Windows Firewall rule "Brene relay (Tailscale)" once Andrew taps the button.
