# AI Usage Log — HimalayanSalt

This document records the use of AI tools during the development of the CampusEats group project.

## Entry 001 - Shared Base Application Migration

- **Name:** Majdi
- **Matric Number:** 2417185
- **Date:** 14 December 2026
- **AI Tool:** ChatGPT
- **Branch:** `fix-upgrade-base`

### Purpose

To upgrade the Week 5 starter application into a shared Firebase-based application for all group members.

### Original Code Source

https://github.com/majdiahmadi/campuseats-2417185

The existing individual CampusEats application was reused as the group project's base application.

### AI Assistance

- Reviewed the base application migration.
- Provided Git commands and migration guidance.
- Assisted with shared Firebase configuration.
- Improved Firestore menu security rules.
- Updated the homepage to support daily specials from all approved vendors.
- Assisted with dependency security checks and troubleshooting.
- Guided application testing and Firestore rules deployment.

### Human Verification

- Installed project dependencies.
- Ran the npm security audit: 0 vulnerabilities reported.
- Ran automated tests: 11 out of 11 tests passed.
- Completed the production build successfully.
- Verified the Firebase project configuration.
- Compiled and deployed Firestore security rules.
- Checked that local environment files were excluded from Git.

### Remaining Limitations

Full role-based security testing and individual feature integration are still pending. The production build also reports a large JavaScript bundle warning.

---

Each group member must add their own AI usage entries for their individual contributions.

## Entry 002 - Shop Integration and Reusable Importer

- **Name:** Majdi
- **Matric Number:** 2417185
- **Date:** 14 December 2026
- **AI Tool:** ChatGPT
- **Branch:** `shop-2417185`

### Purpose

To integrate Jackal's Corner into the shared CampusEats application and develop a reusable shop importer for all group members.

### AI Assistance

- Guided the extraction of existing shop and menu data.
- Assisted in developing the reusable shop importer.
- Updated the SeedPage to support individual JSON files.
- Added shop ownership and duplicate prevention checks.
- Reviewed admin-only route protection.
- Guided Firestore integration and end-to-end order testing.

### Human Verification

- Imported Jackal's Corner with 10 menu items.
- Assigned the correct vendor owner.
- Approved the shop through the admin dashboard.
- Tested vendor dashboard and menu management.
- Completed all eight end-to-end ordering checks.

### Remaining Limitations

Full unauthorized-access testing and automated shop importer tests are still pending.