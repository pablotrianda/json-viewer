# Security policy

## Supported versions

Only the latest commit on `main` receives security fixes. This is a client-side application without a backend.

## Reporting a vulnerability

Do not open a public issue with security details.

Preferred: use GitHub's private vulnerability reporting from the repository's **Security** tab (**Report a vulnerability**). If that option is not available on this private repository, contact the maintainer [@pablotrianda](https://github.com/pablotrianda) through GitHub without posting details publicly.

Include affected version or commit, reproduction steps, impact, and any suggested fix.

You can expect an initial response within a few days. This is a small project, so timelines are best effort.

## Scope

In scope:

- Cross-site scripting (XSS) or HTML injection through JSON content, file names, or persisted data.
- Content Security Policy bypasses or insecure defaults in `nginx.conf`.
- Exposure of locally stored data to third-party scripts or origins.
- Dependency vulnerabilities with a practical impact.

Out of scope:

- The fact that JSON content is stored unencrypted in `localStorage` by design. Do not use the app with secrets on a shared device.
- Denial of service with extremely large JSON files, except when it can be triggered remotely.
- Vulnerabilities in the browser or in GitHub itself.

## Handling data

The app processes JSON entirely in the browser. Never attach real secrets, tokens, or personal data to a report. Use a minimal synthetic example instead.
