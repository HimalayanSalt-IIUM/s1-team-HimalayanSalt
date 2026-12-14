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

## Entry 003 - Ratings and Reviews Feature

- **Name:** Aniq
- **Matric Number:** 2418979
- **Date:** 14 December 2026
- **AI Tool:** Claude
- **Branch:** `feature-ratings`

### Purpose

To build the Ratings and Reviews feature. After an order is collected, the student gives a star rating and a short review. Reviews are stored in the Firestore `reviews` collection. Only the student who collected the order can review it, once per order.

### AI Assistance

- Wrote the review service, hooks, star rating input, review form, order review panel and shop reviews list.
- Used the order ID as the review document ID so the rules can enforce one review per order.
- Wrote the `reviews` security rules: the order must exist, belong to the student and be Collected; the rating must be a whole number from 1 to 5; the comment is at most 280 characters; reviews cannot be edited.
- Added one line to `OrdersPage.jsx` and one line to `VendorPage.jsx` to show the feature.
- Wrote 14 automated tests in `src/__tests__/ratings.test.jsx`.

### Human Verification

- Automated checks: 25 of 25 tests passed, lint reported 0 errors, and the production build succeeded.
- Manually tested on local website. Collected an order and submitted a review; tried to review an uncollected order; tried to review twice; checked the shop page shows the average.

### Remaining Limitations

The `reviews` rules have not yet been tested in the Firebase Rules Playground or emulator. Guests who are not signed in cannot read reviews. Reviews cannot be edited or deleted by students.

## Entry 004 - Vendor Insights Feature

- **Name:** Izzat Rosli
- **Matric Number:** 2411761
- **Date:** 15 December 2026
- **AI Tool:** Claude Code
- **Branch:** `feature-vendor-insights`

### Purpose

To build the Vendor Insights feature. A shop's vendor opens a vendor-only Insights page and sees, for Today, the last 7 days or all time, the number of orders, total sales, items sold, the top 5 best sellers and the busiest pickup hours. It reads only the vendor's own orders, and the numbers update live.

### AI Assistance

- Helped plan the feature: a separate `/insights` page that works out the numbers in the browser from the vendor's existing orders, with no new Firestore data.
- Supplied the code and tests for each step, which I pasted in, ran and committed myself one task at a time: `insightsLogic.js`, `useVendorInsights.js`, `InsightsPage.jsx`, `insights.css`, the route, the dashboard link and the rule comment.
- Reviewed the finished code and added protection against old orders with missing items or totals.

### Human Verification

### Human Verification

- Pasted and committed each task myself; watched every test fail before the code and pass after. Full suite: 50/50 passing.
- Fixed the insights route so only vendors can open it, and fixed the invisible "View insights" button.
- Tested as a student: placed an order and saw the vendor's insights update live; opening /insights as a student redirected me away.
- Claude checked the vendor view in my browser (totals, best sellers, busy hours, period buttons).

### Remaining Limitations

Offline support (Workbox caching route) is planned for v1.1. Busy hours count only orders with a valid pickup time.