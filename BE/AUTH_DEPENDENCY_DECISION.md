# Auth Dependency Decision

**Task:** INT-01  
**Owner:** Dũng  
**Date:** 2026-12-12

## 1. Approved packages

The team approved the use of `bcryptjs` and `jsonwebtoken`.

| Package      | Pinned version | License      | Purpose                           |
| ------------ | -------------: | ------------ | --------------------------------- |
| bcryptjs     |          3.0.3 | BSD-3-Clause | Password hashing and verification |
| jsonwebtoken |          9.0.3 | MIT          | JWT signing and verification      |

## 2. Compatibility review

- Project runtime: Node.js 22.11.0.
- `jsonwebtoken` declares Node.js >=12.
- `bcryptjs` is implemented in JavaScript and does not declare a Node.js engine restriction in its inspected package metadata.
- Both packages are pinned to exact versions.
- No additional authentication package or testing framework is introduced.

## 3. Security review

- The selected versions are the latest releases found during the INT-01 review on 2026-12-12.
- Public advisory checks did not identify a known advisory for these selected versions at review time.
- Run `npm audit` against the actual project dependency tree after installation.
- This review is not a guarantee that future vulnerabilities will not be discovered.

## 4. Installation record

Command:

```bash
npm install --save-exact bcryptjs@3.0.3 jsonwebtoken@9.0.3
```

Expected files changed:

- `BE/package.json`
- `BE/package-lock.json`

## 5. Scope

This task installs and records approved dependencies only.

It does not implement authentication routes, password handling, JWT middleware, default accounts, or changes to the User schema.
