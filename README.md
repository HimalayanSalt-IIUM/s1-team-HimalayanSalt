# s1-team-HimalayanSalt · Section 1 · Group 02

CampusEats for IIUM: one app, every member's shop.

Live: Pending deployment

## Members

| Matric | Role | Shop | Feature | Branch | Folder |
|---|---|---|---|---|---|
| 2412921 | Setup Lead | HeyDessert | Allergen and Halal Info | feature-allergens | src/features/allergens |
| 2417185 | Member | Jackal's Corner | Group Orders | feature-group-orders | src/features/group-orders |
| 2411761 | Member | Palas Coffee | Vendor Insights | feature-vendor-insights | src/features/vendor-insights |
| 2418979 | Member | Kafe Zubair | Ratings and Reviews | feature-ratings | src/features/ratings |
| 2417591 | Member | TBC | Opening Hours and Sold Out | feature-opening-hours | src/features/opening-hours |

## Features

| Feature | Problem it solves |
|---|---|
| Allergen and Halal Info | Helps students make informed food choices. |
| Group Orders | Allows students to order food together. |
| Vendor Insights | Helps vendors understand sales and demand. |
| Ratings and Reviews | Helps students evaluate shops and food. |
| Opening Hours and Sold Out | Helps students check shop and food availability. |

## Run it

1. Clone the group repository.
2. Run `npm install`.
3. Create `.env.local` using the shared Firebase configuration.
4. Run `npm run dev`.

## Test accounts

Admin, vendor and student test accounts will be added when configured. Passwords are shared privately.

## Tech

React 19, Vite, React Router, Context API and Firebase.

Base application: CampusEats Week 5 Starter.

## Releases

- v1.0: All shops and features with Firestore data and security rules.
- v1.1: Installable PWA with offline support.

## AI use

See `AI_USAGE.md` for individual AI usage records.

## Offline behaviour (v1.1)
| What | Handled by | Strategy / behaviour | Owner |
|---|---|---|---|
| App shell (HTML, JS, CSS, icons) | Precache | Precache | Setup lead |
| Page URLs (/shop/:id, /orders) | navigateFallback | index.html | Setup lead |
| /__/auth/ (Google sign-in) | Denylist | Network only | Setup lead |
| Menu photos | menu-images | CacheFirst | Setup lead |
| Firestore data | Firestore cache | Cached reads, queued writes | Setup lead |
| Ratings labels | ratings-data | StaleWhileRevalidate | 2418979 |
| Ratings screen | Firestore cache | Saved copy, reviews queued | 2418979 |
