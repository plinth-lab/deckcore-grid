# Security policy

Report suspected vulnerabilities privately to **contact@plinth-lab.com**.
Please include the package/version, impact, reproduction steps, and a minimal
example with credentials and personal data removed. Avoid public issues until
maintainers have had an opportunity to investigate and coordinate a fix.

Security fixes target the latest released version. Older releases have no
backport guarantee; upgrade before reporting a problem that is already fixed.

Treat runtime loaders, script URLs and application-provided HTML as trusted
configuration. Keep Vue and peer dependencies updated, and avoid rendering
untrusted markup without sanitization.
