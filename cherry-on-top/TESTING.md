# Testing guide

Tools: **Jest** (runs the tests), **React Testing Library** (tests components like a user), **user-event** (typing and clicking), **jest-dom** (readable checks).

```
npm test                 # run everything once
npm run test:watch       # re-run while you edit
npm run test:coverage    # show how much code the tests touch
```

## What is tested (29 test files, 179 tests)

| Kind | Where | Examples |
|---|---|---|
| **Unit tests** (one function) | `src/__tests__/utils` | mobile and email rules, the 2-day date rule, loyalty counting (4th, 9th, 14th order), reading a Google Maps location, delivery charge, time slots, dashboard numbers |
| **Hook and store tests** | `src/__tests__/hooks` | `useDebounce` (fake timers), `useLocalStorage`, `useFetch` (loading, error, retry), the Zustand cart |
| **UI tests** (one component) | `src/__tests__/components` | InputField, Modal (Esc, backdrop), QuantityCounter, ProductCard, ReviewCard, Navbar, ErrorBoundary, ProtectedRoute, LuckyWheel, UpiPay, login and signup logic |
| **Integration tests** (a whole page with fake server data) | `src/__tests__/pages` | Menu search, filter and sort; Signup rules and duplicate accounts; Cart; Product page to cart; baker dashboard; performance demo |
| **Mini project: tested dashboard component set** | `src/components/dashboard` + `src/__tests__/dashboard` | StatCard, StatusPill, OrderRow, RecentOrders, StatusBreakdown |

## How the tests work
- `jest.config.cjs`: uses a fake browser (jsdom). `src/__mocks__/config.js` replaces `config.js` because Jest cannot read `import.meta.env`.
- The server is never started. Each test replaces `fetch` with a fake that returns the data it needs.
- Queries are by role and label (`getByRole`, `getByLabelText`), the way a real user finds things, not by CSS class.
- Tests do not depend on each other: `localStorage` is cleared after every test (`src/setupTests.js`).

## How we know the tests are useful
Three bugs were inserted on purpose (lucky draw after 3 orders, search matching any word, the date rule changed to 1 day). The tests failed each time, and passed again after the bugs were removed.

## Not covered
Checkout, most baker pages and the lucky draw popup flow are not unit-tested (they were checked by hand and with an end-to-end run against a real json-server). Coverage is about 40 percent, mostly rules, hooks, shared components and the main pages.
