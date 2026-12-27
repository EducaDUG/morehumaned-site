# Packet Post, version 2 (2026-12-26)

Replaces the flat tree-and-envelopes version, which Diego rejected: matching colours taught nothing.

- **Concepts considered:** fly as the data (picked), sort packets by hand inside a giant router, build a city network, rescue a lost packet, firewall defence.
- **Format and camera:** 3D flight inside the network, chase view behind the lead packet, the other packets of the photo following.
- **Hands-on moments:** steer into a tunnel after reading its address, dodge noise, rebuild the photo by sequence number.
- **Concepts, one per level:** packets and addresses, address ranges, default route, broken links and second paths, congestion and checksums, longest match.
- **How learning drives play:** the tunnel labels are the router's table. There is no colour to match.
- **Scaffolding:** level 1 pulses the right tunnel on the first two routers. A wrong tunnel explains why, costs one hop (time to live) and loops back. Out of hops, a fresh copy is sent. No fail state.
- **Simplifications:** real routers forward each packet on its own and packets of one photo may take different paths. The request to resend stands for what TCP does. Addresses are examples.
- **Not done:** narration (ElevenLabs credits are out), test on a real phone.

## 2026-12-27: lesson level
Level 1 (lesson.js) teaches from zero before any flying: the address, cutting into numbered packets, being the router, rebuilding the photo. Flights are levels 2 to 7, with the next action always on screen.
