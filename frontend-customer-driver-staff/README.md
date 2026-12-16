# Customer, Driver, and Staff Frontend

This Next.js App Router application contains the customer booking experience and the driver and staff portals. The backend is maintained separately in `../BusRoutes-Nodejs`.

## Project layout

```text
app/          Routes, layouts, loading UI, and route-level components
components/   Shared UI components, grouped by portal where useful
features/     Feature logic, hooks, state, and notifications
services/     HTTP client and backend endpoint definitions
types/        Shared API and domain types
public/       Static assets served by Next.js
```

Keep URL entry points in `app/`. Put reusable UI in `components/`, behavior and state in `features/`, network setup in `services/`, and shared data shapes in `types/`. Route groups such as `(driver)` and `(staff)` organize routes without adding those group names to the URL.

## Development

```bash
npm install
npm run dev
```

Use `npm run build` to create a production build and `npm run lint` to run ESLint.
