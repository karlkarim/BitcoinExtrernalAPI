# Security maintenance

Dependencies and lockfiles were refreshed on 2026-12-10. Installed dependency folders and IDE caches are excluded from Git. Dependabot security updates are enabled.

The dependency audit reported 0 vulnerable packages after this pass. No known vulnerabilities were reported in the audited dependency graph. This is not a full application security assessment.

Requires Node.js 22 or newer. The abandoned request package was replaced with native fetch. Input validation, request timeouts, redirect rejection, plain-text output and upstream error handling are covered by npm test. Price-service responses were mocked in the test; availability of the legacy external Coindesk API is not guaranteed.
