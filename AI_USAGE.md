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

Full role-based security testing and individual feature integration were still pending at this stage. The production build also reported a large JavaScript bundle warning.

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

---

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
- **Date:** 14–18 December 2026
- **AI Tool:** ChatGPT
- **Branch:** `feature-group-orders`
- **Pull Request:** #6

### Purpose

To develop a Group Orders feature that allows students to create a group, invite friends using a group code, add food to a shared cart, and submit one combined order through the existing CampusEats order system.

The feature allows multiple students to order food together from the same restaurant without creating separate orders.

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
- Assisted in resolving merge conflicts with the latest main branch.
- Reused the existing Opening Hours and Sold Out helper functions.
- Improved the responsive layout of group cart buttons.
- Guided manual testing using multiple student accounts.
- Guided Firestore Rules Playground testing.
- Assisted with organizing and naming screenshot evidence.
- Assisted with documenting implementation and testing results.

### Human Verification

#### Development and Automated Testing

- Reviewed and integrated the generated code.
- Checked the Group Orders user interface locally.
- Ran automated tests: 49 out of 49 tests passed, including 24 Group Orders tests.
- Ran lint: 0 errors and 1 existing warning.
- Completed the production build successfully.
- Ran npm audit: 0 vulnerabilities reported.
- Compiled Firestore security rules successfully with no compilation errors or warnings.
- Removed the temporary Firebase Emulator setup.
- Verified that no additional dependencies were introduced by the final Group Orders implementation.

#### Integration with Other Features

- Merged the latest main branch into the Group Orders feature branch.
- Resolved conflicts in `firestore.rules` and `VendorPage.jsx`.
- Preserved the existing Ratings and Reviews feature.
- Preserved the Opening Hours and Sold Out feature.
- Tested sold-out item restrictions through the Group Orders interface.
- Tested restaurant closure and scheduled opening hours.
- Fixed the layout of the Remove button in the shared cart.
- Verified that the integrated application passed all existing automated tests.

#### Functional Testing

- Created a Group Order using a student account.
- Generated and copied a group invitation code.
- Joined the group using a second student account.
- Added food items from both student accounts.
- Verified real-time synchronization of the shared cart.
- Tested quantity increases, quantity decreases and item removal.
- Verified that members could edit their own items through the interface.
- Verified that only the host was shown the checkout form.
- Submitted the shared cart as one combined order.
- Verified that both accounts displayed the submitted group status.
- Verified that the submitted order appeared in the host's My Orders page.
- Verified that the vendor received the combined order.
- Tested the order status workflow from Received to Collected.
- Verified compatibility with the existing Ratings and Reviews interface.

#### Firestore Database Verification

- Deployed the updated Firestore security rules to the shared Firebase project.
- Verified that the group document was stored in the `groupOrders` collection.
- Verified that two student memberships were stored in the `members` subcollection.
- Verified that shared cart items were stored in the `items` subcollection.
- Verified that the submitted order was stored in the existing `orders` collection.
- Verified the relationship between the group and the final order.
- Compared the stored order total with the student and vendor interfaces.
- Collected screenshots of the Firestore documents.

#### Security Rules Testing

The following access control scenarios were tested using the Firebase Rules Playground:

| Test Scenario | Expected Result | Actual Result |
|---|---|---|
| Unauthenticated user reads a group | Denied | Denied |
| Authenticated group member reads a group | Allowed | Allowed |
| Authenticated non-member reads a group | Denied | Denied |

Checkout price validation was also tested using a temporarily modified local client.

| Test Scenario | Expected Result | Actual Result |
|---|---|---|
| Checkout with a modified order total | Denied | Denied |
| Checkout with the correct order total | Allowed | Allowed |

The original checkout code was restored after testing. The temporary modification was not intended for inclusion in the repository.

#### Git Collaboration

- Developed the feature on a separate Git branch.
- Created Pull Request #6 for review by group members.
- Received two approving reviews.
- Updated the feature branch with the latest changes from main.
- Resolved merge conflicts while preserving other members' contributions.
- Committed and pushed integration changes and the CSS fix.
- Verified that the local working tree was clean after pushing.

#### Testing Evidence

Screenshots were collected for the following activities:

- Group Orders entry page.
- Group creation and invitation code.
- Joining a group using a second student account.
- Host and member interfaces.
- Shared cart and real-time synchronization.
- Group order submission.
- Student My Orders page.
- Vendor dashboard.
- Firestore security rules testing.
- Firestore group documents.
- Group membership documents.
- Shared cart item documents.
- Final submitted order document.
- GitHub pull request and collaboration.

Screenshot evidence is retained for the individual report.

### Remaining Limitations

- Scheduled opening hours are checked using the client's local time.
- Current menu availability and prices are rechecked by the checkout service.
- Firestore checkout rules validate the stored group cart summary rather than rechecking every menu item during checkout.
- Selected access control and checkout security scenarios were tested, but exhaustive security testing has not been performed.
- Offline support will be completed for Version 1.1.
- The production build still reports a large JavaScript bundle warning.
- Final integration into main and website deployment remain subject to team review and approval.

---

## Entry 005 - Vendor Insights Feature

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

- Pasted and committed each task myself; watched every test fail before the code and pass after. Full suite: 50/50 passing.
- Fixed the insights route so only vendors can open it, and fixed the invisible "View insights" button.
- Tested as a student: placed an order and saw the vendor's insights update live; opening /insights as a student redirected me away.
- Claude checked the vendor view in my browser (totals, best sellers, busy hours, period buttons).

### Remaining Limitations

A vendor must open Insights online once before it works offline, and again after an update that changes the page. Busy hours count only orders with a valid pickup time.

### Version 1.1 Update: Offline Support (26 December 2026)

- **Branch:** `feature-vendor-insights-offline`
- **AI Assistance:** Claude Code supplied the offline message, the `useOnline.js` hook, two tests and the Workbox caching route, and helped me troubleshoot the offline test. I pasted in and committed the code myself.
- **Human Verification:** Full suite 76/76 passing. Logged in as my vendor, set DevTools to Offline and saw the offline message with my saved orders.
- **How it works:** Workbox caches the page's JS and CSS (Cache First). The orders come from Firestore's offline cache.

---

## Entry 006 - PWA Base and Group Orders Offline Support

- **Name:** Majdi
- **Matric Number:** 2417185
- **Date:** 18–19 December 2026
- **AI Tool:** ChatGPT
- **Branch:** `feature-pwa-base`
- **Target Version:** v1.1

### Purpose

To upgrade the shared CampusEats application into a Progressive Web App (PWA) and provide offline support for the Group Orders feature.

Students can install CampusEats on their devices and view previously loaded group orders, shared cart items and restaurant menus without an internet connection.

### AI Assistance

- Assisted with the PWA configuration using Vite and Workbox.
- Assisted with application icons and web app manifest configuration.
- Configured service worker generation and application caching.
- Assisted with Firestore offline persistence.
- Improved offline handling in the Group Orders pages.
- Added an offline warning to inform students about connection limitations.
- Disabled group creation, joining, cart changes and checkout while offline.
- Preserved access to previously cached group order data.
- Assisted with browser cache and service worker troubleshooting.
- Guided manual PWA installation and offline testing.
- Assisted with organizing screenshot evidence.
- Provided Git commands and commit organization guidance.

### Human Verification

#### Automated Testing

- Ran the full automated test suite: 74 out of 74 tests passed.
- Verified that all 24 Group Orders tests passed.
- Ran lint: 0 errors and 1 existing warning.
- Completed the production build successfully.
- Verified that the service worker and Workbox files were generated.
- Verified that 21 entries were included in the precache.
- Ran npm audit: 0 vulnerabilities reported.

#### PWA Testing

- Installed CampusEats as a Progressive Web App.
- Tested the production build using the local preview server.
- Used browser developer tools to simulate an offline connection.
- Verified that previously loaded restaurant listings remained accessible offline.
- Verified that previously loaded restaurant menus remained accessible offline.
- Tested service worker registration and cache storage.
- Cleared old service workers and caches when troubleshooting.

#### Group Orders Offline Testing

- Opened an existing group order while online.
- Loaded restaurant menu items and shared cart data.
- Switched the browser network connection to offline mode.
- Reloaded the group order page.
- Verified that previously cached group order information remained accessible.
- Verified that the cached shared cart displayed its items and total.
- Verified that the offline warning appeared.
- Verified that cart modification buttons were disabled while offline.
- Verified that group checkout was disabled while offline.

The Group Orders feature uses a read-only offline approach. Students can view previously cached information, but group order changes require an internet connection.

#### Git Collaboration

- Created the PWA feature branch from the updated main branch.
- Preserved the existing group members' features.
- Separated the implementation into three commits.
- Included the matric number in each commit message.
- Verified that the local working tree was clean.

| Commit | Description |
|---|---|
| `0c3689b` | Implement PWA base and Firestore offline persistence |
| `9efe3b6` | Add offline support for Group Orders |
| `7c0138c` | Add PWA and Group Orders offline testing evidence |

#### Testing Evidence

The following screenshots are stored in `docs/evidence/`:

- `pwa-installed-app.png`
- `pwa-offline-vendors.png`
- `pwa-offline-menu.png`
- `2417185-group-cart.png`
- `2417185-group-orders-offline-menu.png`

### Remaining Limitations

- Offline access depends on previously cached application data.
- Creating or joining a group requires an internet connection.
- Shared cart changes and checkout require an internet connection.
- Group order changes are not queued for offline submission.
- Cached information may not reflect the latest server data until the connection is restored.
- Additional checkout security regression testing is required.
- The production build still reports a large JavaScript bundle warning.
- Additional manifest, final offline cart and reconnection evidence is pending.
- Pull request review, merging and production deployment are pending.

---

## Entry 007 - Opening Hours and Sold Out Feature

- **Name:** Hasif Fahmi
- **Matric Number:** 2417591
- **Date:** 22 December 2026
- **AI Tool:** Claude
- **Branch:** `shop-2417591`

### Purpose

To build the Opening Hours and Sold Out feature for Selera Kampung. The shop's vendor sets opening and closing time and marks menu items as sold out. Students see the changes live. The fields used are `openHours` (shop) and `soldOut` (menu item).

### AI Assistance

- Explored the project structure and explained how the existing code worked.
- Wrote the helper functions that read and format opening hours, work out Open now / Closed (including shops that close after midnight), and check if an item is sold out.
- Wrote the Firestore functions, the clock hook that refreshes every minute, the status badge and the vendor's opening-hours form.
- Kept the older `available` field equal to the opposite of `soldOut`, so the cart, Daily Special and existing data keep working.
- Guided the edits to VendorCard, VendorPage, DashboardPage, MenuItemCard, MenuManager, CartProvider, SpecialManager, vendors.js and shopImporter.js.
- Added Firestore rules checks: `openHours` must be text of 60 characters or fewer, and `isOpen`, `soldOut` and `available` must be true/false.
- Helped fix import errors, a file name capitalisation problem, and Git push permission errors.

### Human Verification

- Created the feature files and applied the code changes by hand.
- Ran the website locally with `npm run dev` and tested the feature as the vendor and as a student.
- Checked that opening hours and sold-out items change for students without refreshing the page.

### Remaining Limitations

The updated `firestore.rules` have not been tested in the Firebase emulator. Opening hours use the time on the student's device. A closed shop still allows items to be added to the cart.