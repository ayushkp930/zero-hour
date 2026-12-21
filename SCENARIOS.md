# ZERO HOUR | Scenario authoring

The browser build loads one scenario for the Night 1 slot. The default is `src/missions/night1_ransomware.json`. Copy it to `src/missions/drill.json`, change its content and visit `http://localhost:5173/?scenario=drill`. Start Shift runs the chosen scenario. Vite discovers JSON files at build time. Rebuild after adding scenarios for distribution. Steam Workshop download and packaging are outside this browser build.

## Time and validation

`src/missions/types.ts` defines version 1 with Zod and inferred TypeScript interfaces. Each scenario is data only. No command in the file is executed on the host. A schema or reference failure in a selected alternate scenario raises an in-game notice and restores Night 1. Broken JSON syntax fails the Vite build.

Times are elapsed play seconds. The clock maps duration linearly onto six simulated hours. With a duration of 420, the acts start at 0, 105, 245 and 385 seconds. A timer catches up against elapsed monotonic time. Minimizing a tool, changing settings or viewing the shift brief does not stop the mission.

- Set a unique id for each host. The first host is SOC-07. The seven map entries are the switch, edge firewall, authentication server, clinical database, camera, vault and workstation, in that order. The firewall uses subnet Perimeter. Hosts with the same subnet name isolate together.
- Each host gets an analyst home, a journal and an endpoint agent at PID 704. Files can override the defaults. Set the sample host, path, inert text body, SHA-256 of that exact UTF-8 body, family and simulated IP. Set matching evidence hashes on the incident records. The player can still use the isolated sample host's out-of-band console.
- Schedule processes with host, pid, name, peer, cpu and malicious. Use a unique PID within each host. The secondary process's destination IP determines when the lateral route appears.
- Sort acts and chat threads by time. First entries begin at zero. Each thread has two choices and a zero-based correct index. An unsafe IT Admin response corrupts Co-Pilot.
- Goals contain a condition key, release time, player-facing hint, optional command text as an empty or populated string, app id and threat flag. Required keys determine victory. The flag selects the subset counted in the response-time metric. Deadlines independently enforce their own required keys.

## Conditions

Events fire once, in file order, after their time gate. The engine checks conditions on ticks and successful actions. All keys in `when` must exist, one of `any` must exist when supplied and none in `unless` may exist. Keys record the first time an action succeeded.

| Action key | Source |
| --- | --- |
| `confirmed:ID`, `dismissed:ID`, `investigate:ID` | SIEM classification or investigation |
| `reply:THREAD:INDEX` | Comms choice |
| `hash:DIGEST` | SEC-Term file digest |
| `scan:DIGEST` | Intel lookup or completed detonation |
| `kill:HOST:PID` | Process removed from the host |
| `deny:HOST:IP` | Local simulated firewall rule |
| `block:IP` | Denial, scoped to the sample host or perimeter for the beacon IP |
| `lock` | Door secured during motion |
| `isolate:HOST` | Terminal isolation or NetMap subnet isolation |
| `bad:ID` | A penalty event with a trap id |

Events can emit an alert, spawn a process, change CPU usage, drop a fixture, create a maintenance exception, start motion, reveal a clue, adjust threat, damage integrity, subtract points, issue a notice or trigger an ending. Alerts append to the source host's journal. Check the supplied scenario for combinations. Authoring within these primitives needs no engine changes. New mechanics or a different map layout require implementation.

## Verification

Run `npm ci` and `npm run dev` in the project root. In a second terminal, run `npm install --prefix tests` and `node tests/mission.mjs` from that same root with Google Chrome installed. The test uses an isolated browser profile and advances virtual browser time between actions. Screenshots go to work. It exercises the two clinical failure triggers, backup penalty, physical and encryption deadlines, retry, the full victory route, settings and Endless high score after reload.

All accounts, files, network traffic and terminal responses belong to the simulation. No threat lookup contacts the scripted IP.
## Counter-ops walkthrough

Choose Ethical Hacking Pen-Test and accept scope in StrikeSuite. Review the inventory for corp-fin-staging. Optionally audit access and deploy a decoy on Staging. Open WireTrace, filter by `protocol:C2-BEACON port:9443`, select Escrow exchange and pin the receipt. Return to StrikeSuite to recover the escrow key, revoke the replica and generate the vulnerability report. Save it from the debrief.

SEC-Term shares the same progress through `survey`, `audit-access`, `deploy-honeypot Staging`, `recover-key` and `counter-op`. The range uses fictional findings and prewritten evidence throughout.

In Night 1 complete all seven required objectives. Open the bonus button before 06:00 and follow the same inventory, evidence, recovery and revocation steps for S-rank. No report is required for the hospital. Standard victory stays available without the bonus.

After installing the browser check dependencies above, run `node tests/range.mjs` to check themes, decoy deployment, packet filtering, report export and desktop layout. Run `node tests/srank.mjs` to exercise the bonus path through handover.

Run `node tests/perf.mjs` to measure eight seconds of NetMap rendering per viewport with SEC-Term, SIEM and Comms open. The test counts WebGL frame clears and records the 95th percentile browser frame interval. Results depend on the display, driver, thermal load and browser.

## Night 2 and campaign tests

Night 2 loads [night2_hearing.json](src/missions/night2_hearing.json) after a Night 1 victory. The original ledger is tracked by a successful file read. The final decision in the Ethics channel must preserve patient privacy. Completing the required evidence chain triggers the campaign debrief immediately.

Run `node tests/finale.mjs` with the development server on port 5173. The test uses an isolated browser profile with Night 2 unlocked. It exercises a missed evidence deadline, retry, the complete evidence route, final victory and the campaign completion marker after reload. The separate `node tests/srank.mjs` test earns the unlock through Night 1.
