[← ZERO HOUR](../README.md) / Field guide

# Your first shift

**Goal:** protect clinical services while containing the breach. Keep facility integrity above zero and finish required tasks before their deadlines. The main clock is simulated hospital time. The red countdown shows the time left to act.

![Night shift desktop with live events and camera](media/desktop.jpg)

## First minute

1. Enable **First Shift Guided Hints** on the login screen. The practice cards let you copy a fingerprint, inspect a connection, try a simulated block and select a node. Click a card to stay on that topic. Esc begins the shift early.
2. Choose **Shift brief**. Select an objective to focus the relevant application. The clock keeps running while you read.
3. Open SIEM, select the repeated failed logins and inspect the event. Check the host, parent process and destination before choosing a verdict. **Investigate** leaves the decision open.
4. When the HR alert arrives, compare its file fingerprint with the sample on the host. In Comms, verify unexpected maintenance requests through a trusted contact.

## From alert to action

| Tool | What to look for |
| --- | --- |
| **Alt+1 · SIEM Sentinel** | Filter by severity. Select an event for process lineage, command, addresses and SHA-256. Click the digest to copy it or use Open in HashScan. |
| **Alt+2 · SEC-Term** | Select a runbook entry to insert it. Check the host in the prompt, then press Enter. Up and Down recall commands. Tab completes names. |
| **Alt+3 · HashScan** | Paste a digest, scan it and compare the family and destination with the alert. Detonate the simulated sample for a five-second behavior timeline. |
| **Alt+4 · Comms & CCTV** | Read each sender’s request. Verify its authority. When the motion alarm activates, use the biometric lock before the visitor reaches the rack. |
| **Alt+5 · NetMap 3D** | Drag to orbit and scroll to zoom. Select a node or use the dropdown. Check subnet membership before isolating it. An isolated response host remains reachable through its response console. |
| **Alt+6 · DarkNet Intel** | Read the leak listings, forum timeline and hidden thread for leads. Cross-check claims against the event log. |
| **Aegis Co-Pilot** | Dock its window and compare suggestions against raw evidence. A compromised assistant can give dangerous advice. |
| **WireTrace** | Pause the capture and filter by protocol, IP or port. Select a row to inspect both hexadecimal bytes and readable text. |
| **StrikeSuite** | Track the current case, deploy a simulated decoy, review evidence and complete the recovery steps. |

### Terminal practice

Use these examples inside the game's **SEC-Term**. The simulation has its own hosts and files.

```text
ssh ws-hr-04
ps aux
netstat -tunap
sha256sum /tmp/svchost_upd.bin
```

The sample appears after the HR alert. Match the suspicious process, file and peer. Open HashScan and scan the captured digest. The hash and the scan count separately. In the runbook, select the matching process action and the **iptables** entry for the verified source. Check the destination host before pressing Enter. Blocking an unrelated clinical service can end the shift.

### Staying in control

- **Ctrl+L** clears the focused console. **Esc** closes the shift brief, inspector or settings. **F11** toggles desktop fullscreen.
- Drag title bars to move apps. Double-click a title bar to maximize. Drag the bottom-right grip to resize.
- A high CPU reading alone is insufficient evidence. Check the signed change ticket. Closing an alert does not stop a process.
- The critical timer takes priority over optional reviews. Night 1 ends at 06:00 if all required work is complete. Retry resets the incident.

<details>
<summary>Optional S-rank and Pen-Test walkthrough</summary>

In Night 1, finish all seven required tasks and open **Bonus · Counter-strike** before handover. In Pen-Test, accept the scope for corp-fin-staging instead. Review the inventory in StrikeSuite. Open WireTrace and filter by `protocol:C2-BEACON port:9443`. Select **Escrow exchange**, pin the receipt and return to StrikeSuite. Recover the escrow key and revoke the test replica. Pen-Test adds a final step to generate and save the report. Night 1 awards 150 bonus credits on a successful S-rank handover.

</details>

[Case files and endings →](STORY.md)

