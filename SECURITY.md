# SmartPark Security Policy

[Report a vulnerability privately on GitHub](https://github.com/msudipto/SmartPark/security/advisories/new)

Please keep security reports out of public issues, pull requests, and discussions. Use the private report to share details and coordinate disclosure with the maintainers.

## Supported versions

Security fixes go to the [`main` branch](https://github.com/msudipto/SmartPark/tree/main). This covers the Expo mobile app, Node.js API, parking sensor firmware, and GitHub Actions workflows. If you found a problem in an older build, include its version or commit so the maintainers can check whether it affects `main`.

## What to include

- Identify the affected component and, if known, the commit, APK build, or firmware version.
- Describe what you expected, what happened, and who could be affected.
- Include the minimum steps needed to reproduce the problem safely. Mention whether you used sample data, a test database, or a device you control.
- Remove credentials, Wi-Fi passwords, payment details, device identifiers, and personal data from logs and screenshots.

## Safe testing and follow-up

Test only on systems you own or have permission to test. Use sample parking data and Stripe test mode. Avoid live payments, changes to real reservations, and interruptions to deployed sensors.

If you encounter exposed credentials or someone else's data, stop testing. Report the file path or location privately without copying the sensitive values.

Use the private GitHub thread for follow-up questions and updates. Please coordinate with the maintainers before publishing technical details.
