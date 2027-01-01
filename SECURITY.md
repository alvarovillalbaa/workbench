# Security and privacy

This project is in private preview. Report sensitive issues to the maintainer using GitHub private vulnerability reporting if enabled or a previously agreed private channel. Avoid public issues for sensitive details. Include the commit, browser, expected behavior, minimal synthetic reproduction and affected storage boundary. Omit real journals, credentials, locations and device identifiers.

Serve only the public directory on loopback. Keep the same origin for a notebook. Exports contain unencrypted notes, images and drafts. Protect them separately and check the recipient before sharing. After an unexpected write, stop capturing, preserve a private copy and repeat only with a fresh browser profile. Removing a local record does not revoke exported copies. The web demo uses a temporary in-memory model and no device APIs.
