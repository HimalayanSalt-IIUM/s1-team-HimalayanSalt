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

---

## Entry 004 - Group Orders Feature

- **Name:** Majdi
- **Matric Number:** 2417185
- **Date:** 14 December 2026
- **AI Tool:** ChatGPT
- **Branch:** `feature-group-orders`

### Purpose

To develop a Group Orders feature that allows students
to create a group, invite friends using a group code,
add food to a shared cart, and submit one combined
order through the existing CampusEats order system.

### AI Assistance

- Assisted in planning the Group Orders feature.
- Developed the group creation and joining pages.
- Developed the shared cart and real-time updates.
- Assisted with Firestore data structure and transactions.
- Implemented group membership and cart ownership checks.
- Added host-only checkout validation.
- Added cart summary and price validation.
- Integrated Group Orders with the existing vendor page.
- Simplified the feature to reduce unnecessary complexity.
- Developed 24 automated tests for Group Orders.
- Assisted with security rule debugging and Git commands.

### Human Verification

- Reviewed and integrated the generated code.
- Checked the Group Orders user interface locally.
- Ran automated tests: 49 out of 49 tests passed,
  including 24 Group Orders tests.
- Ran lint: 0 errors and 1 existing warning.
- Completed the production build successfully.
- Compiled Firestore security rules with 0 errors
  and 0 warnings using Firebase CLI dry-run.
- Reviewed compatibility with existing individual
  orders and Ratings and Reviews.
- Removed the temporary Firebase Emulator setup.
- Verified that no additional dependencies were introduced.

### Remaining Limitations

- Final functional testing with the shared Firebase
  project is still pending.
- Updated checkout security rules require runtime testing.
- Current menu prices are rechecked on the client
  during checkout.
- Offline support will be completed for Version 1.1.
- The production build reports a large bundle warning.
- Final deployment is pending team review and approval.