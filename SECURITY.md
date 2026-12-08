# Security Policy

## Supported versions

The project is pre-release (0.1.x). Only the latest version receives security fixes.

## Reporting a vulnerability

Do not open a public issue. Use GitHub's private vulnerability reporting: open the Security tab of the repository and click "Report a vulnerability".

Include the steps to reproduce, the affected version and the impact. The goal is to respond within 7 days.

## Known limitations

- There is no authentication or encryption yet.
- The server listens on all interfaces by default. On untrusted networks, set `LOCALDROP_HOST` to a specific address.
