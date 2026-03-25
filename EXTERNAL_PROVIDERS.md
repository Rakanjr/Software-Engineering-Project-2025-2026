# External Services & Infrastructure

As part of this project, we utilized two external services **Clerk** and **Convex** to handle authentication and backend data management. 

## 1. Technology Choices

### Clerk (Authentication)
* **Why we used it:** Clerk was chosen to provide robust, modern user authentication. Building secure authentication from scratch is complex and time consuming. Clerk allowed us to implement secure sign-ups, log-ins, and session management easily. This saved significant development time, allowing the team to focus on the core business logic of the application rather than boilerplate authentication.
* **Admin Access Limitation:** The Clerk developer dashboard is secured using strict Two-Factor Authentication (2FA) tied to a personal developer account. Because of this, it is not possible to share a simple username and password for the marking team to access the admin panel. 

### Convex (Backend & Database)
* **Why we used it:** Convex is a modern Backend-as-a-Service (BaaS) that provides a real-time typesafe database. We chose Convex because of its seamless integration with TypeScript, providing end-to-end type safety between our database and frontend. It handles real-time state synchronization automatically, removing the need to write complex WebSocket infrastructure or traditional REST APIs that may consume too much time for our prototype.
* **Admin Access Limitation:** Access to the Convex developer dashboard is strictly gated behind Google Sign-In (OAuth). There are no independent admin credentials that can be generated or shared to grant access to the backend interface.

## 2. Verifying Our Work & Running Locally

Because we cannot provide direct dashboard access, we have set up the repository so that the marking team can easily run the application locally and verify our external integrations. 

As permitted by the milestone instructions, we have uploaded the necessary secret keys directly to GitLab so the project can be run without requiring you to set up your own Clerk or Convex instances.

### Environment Variables Provided
We have included the following `.env` files in the repository:

**In the `web/` directory (`web/.env`):**
```text
VITE_CONVEX_URL=https://bright-coyote-225.eu-west-1.convex.cloud
VITE_CONVEX_SITE_URL=https://bright-coyote-225.eu-west-1.convex.site
VITE_CLERK_PUBLISHABLE_KEY=pk_test_bGl2aW5nLWNoYW1vaXMtNjUuY2xlcmsuYWNjb3VudHMuZGV2JA
CLERK_JWT_ISSUER_DOMAIN=https://living-chamois-65.clerk.accounts.dev
```

**In the backend/ directory (backend/.env.local):**

```text
CONVEX_DEPLOYMENT=dev:bright-coyote-225
CONVEX_URL=https://bright-coyote-225.eu-west-1.convex.cloud
CONVEX_SITE_URL=https://bright-coyote-225.eu-west-1.convex.site
```
