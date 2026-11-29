# AEGIS

**Live:** [console](https://aegis-web-flax.vercel.app) (demo login on the sign-in page)

AEGIS is a policy and claims console for insurance brokers and underwriters. After
signing in, a broker can browse and filter the policy book, open a policy and its
claims, price a new quote in a four-step wizard, and file a claim. An underwriter
also gets a referral queue where they record accept, refer or decline decisions.

## Stack

- React 19, TypeScript (strict), Vite
- React Router 6
- MUI 6 with a light / dark theme
- Redux Toolkit for the session and filed claims
- React Hook Form + Zod for forms
- Axios with interceptors, served by `axios-mock-adapter`
- Vitest + Testing Library, ESLint

## Running it

```
npm install
npm run dev     # http://localhost:5173
npm test
```

Demo logins: `parmes / agent123` (agent) and `arvind / underwriter123` (underwriter).

`npm run typecheck`, `npm run lint` and `npm run build` are also available.

## Folder map

```
src/
  main.tsx            mock backend, interceptors, providers
  App.tsx             routes, auth and role guards, route error boundary
  routes/             dashboard, policies, policy detail, quote wizard,
                      claim intake, underwriting, login
  claims/             claim intake form, its fields and Zod schema
  shared/
    domain.ts         types and formatters
    data.ts           the seeded policy book and claims
    rating.ts         premium calculation
    http/             axios client, interceptors, fake backend and session
    store/            Redux store, auth and claims slices
    AppShell.tsx      app bar, nav drawer, theme toggle, error toast
```

There is a fake backend (`src/shared/http/mockBackend.ts`) so the app runs with no server, while still exercising real HTTP concerns: latency, 401 refresh, and 422 validation errors.
