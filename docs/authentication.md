# Authentication Guide

AgriVision AI uses Supabase Auth for user management, supporting both traditional email/password and Google OAuth.

## 1. Email/Password Authentication
- **Signup**: Users can create accounts via the `/signup` page.
- **Login**: Users authenticate via the `/login` page.
- **Session**: Managed by `AuthContext` using `supabase.auth.onAuthStateChange`.

## 2. Google OAuth Authentication
Implemented using Supabase's OAuth provider. The frontend triggers the flow via `supabase.auth.signInWithOAuth({ provider: 'google' })`.

### Supabase Dashboard Configuration
To enable Google Login, configure the following in the [Supabase Dashboard](https://supabase.com/dashboard):
1. Go to **Authentication** $\rightarrow$ **Providers**.
2. Enable **Google**.
3. Enter the **Client ID** and **Client Secret** obtained from the Google Cloud Console.

### Google Cloud Console Configuration
1. Create a project in the [Google Cloud Console](https://console.cloud.google.com/).
2. Configure the **OAuth consent screen**.
3. Create **OAuth 2.0 Client IDs** (Web application).
4. **Authorized JavaScript origins**: 
   - Local: `http://localhost:5173` (or your Vite dev port)
   - Production: `https://your-app-domain.com`
5. **Authorized redirect URIs**:
   - Copy the **Callback URL** from the Supabase Dashboard $\rightarrow$ Authentication $\rightarrow$ Providers $\rightarrow$ Google.
   - It typically looks like: `https://[your-project-ref].supabase.co/auth/v1/callback`

## 3. Technical Architecture
- **Auth Provider**: `AuthContext.tsx` wraps the application and provides `user`, `session`, and auth methods.
- **Route Guard**: `ProtectedRoute.tsx` ensures only authenticated users access the dashboard and features.
- **Redirection**: After OAuth, Supabase redirects the user back to the application root (or the configured redirect URI), where `onAuthStateChange` detects the session.

## 4. Environment Variables
The following public variables are used in the frontend:
- `VITE_SUPABASE_URL`: Your Supabase project URL.
- `VITE_SUPABASE_ANON_KEY` (or `VITE_SUPABASE_PUBLISHABLE_KEY`): Your Supabase anon key.

**Warning**: Never store `SUPABASE_SERVICE_ROLE_KEY` or `GOOGLE_CLIENT_SECRET` in the frontend or Git.
