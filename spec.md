# LUMIÈRE

## Current State
The app has a single authentication flow via Internet Identity (II). The user icon in the nav triggers II login for everyone. After login, the app checks `isCallerAdmin()` to determine if the user is an admin. There is no dedicated login page -- auth is triggered inline from the nav. The admin dashboard is accessed by navigating to the "admin" page after II login.

## Requested Changes (Diff)

### Add
- **User Login Page** (`/login`): A dedicated, branded login page for regular users. Features Internet Identity login (passkeys, Google, Apple). Visual style: warm, welcoming, matches LUMIÈRE gold-on-dark brand aesthetic. Shown when unauthenticated user tries to access a protected route or clicks login.
- **Admin Login Page** (`/admin/login`): A completely separate login page for the admin. Features username + password fields. Visual style: dark, secure, authoritative -- clearly different from the user login page (e.g., monochrome/slate palette, lock icon, "SECURE ACCESS" branding). Uses Internet Identity under the hood for actual auth, but the credentials UI layered on top validates against hardcoded admin credentials checked via backend, then proceeds to II login. After II login, verifies the principal has admin role; if not, shows "Access Denied".
- **Route-based navigation**: `currentPage` state extended to support `"login"` and `"admin-login"` pages. Navigation to these pages happens when unauthenticated users click login (goes to `/login`) or when someone navigates to admin (goes to `/admin/login`).

### Modify
- **App.tsx**: Add `"login"` and `"admin-login"` page states. Redirect unauthenticated users trying to access `"orders"` or `"admin"` to the appropriate login page. After successful login, redirect back to the intended page.
- **Navigation.tsx**: The login button in the nav now navigates to the user login page instead of triggering II directly. The admin nav link navigates to `/admin/login` if not authenticated.
- **AuthContext.tsx**: Add `loginIntent` state to remember where to redirect after login.

### Remove
- Inline II login trigger from the nav user button (replaced by dedicated login pages).

## Implementation Plan
1. Create `src/frontend/src/pages/UserLoginPage.tsx` -- branded LUMIÈRE login with II button, gold/dark style.
2. Create `src/frontend/src/pages/AdminLoginPage.tsx` -- secure admin login with username/password fields + II button, dark slate/monochrome style with lock icon and "SECURE ACCESS" label.
3. Update `App.tsx` to add `"login"` and `"admin-login"` page states, render the new pages, and handle post-login redirects.
4. Update `Navigation.tsx` so the user icon navigates to `"login"` (unauthenticated) and admin link navigates to `"admin-login"` (unauthenticated).
5. Update `AuthContext.tsx` to support `loginIntent` (where to redirect after successful login).
