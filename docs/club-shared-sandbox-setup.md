# Shared Club sandbox — preview only

The existing Bosphoras Property Desk Supabase project is used. Do not create a second project, expose the private schema via PostgREST, copy the production service-role key, or modify the production gate.

## Database

1. `club-shared-sandbox-schema.sql` creates the private RLS-protected schema and NOLOGIN runtime role.
2. `club-shared-sandbox-role.sql` creates a separate NOLOGIN connection role, inherits only the sandbox runtime privileges, and limits concurrent connections.
3. `club-shared-sandbox-check.sql` and `club-shared-sandbox-role-check.sql` are rollback-only synthetic checks. Do not execute against a different project.
4. Only after the Vercel secret can be securely installed, provision a random credential for the dedicated login role and enable LOGIN. Do not use the postgres password, grant other memberships, modify public schema permissions, or log credentials. Verify TLS and actual pooler connectivity.

The transaction pooler endpoint for this project is `aws-1-eu-west-3.pooler.supabase.com:6543`. Use the scoped login user `club_sandbox_login.udbzytlmcnljlegmolcx`. The adapter enforces the configured project and user and rejects parameters that could alter TLS. No query name/prepared statement is used.

## Vercel

Set these only for Preview branch `preview-club-ux-20261225`:

| Key | Status / purpose |
| --- | --- |
| CLUB_TEST_ENABLED | false until the test integration is verified |
| CLUB_TEST_SHARED_PROPERTY_DESK | true |
| CLUB_TEST_SUPABASE_URL | existing project URL |
| CLUB_TEST_SUPABASE_PUBLISHABLE_KEY | same project's publishable key, not its service role key |
| CLUB_TEST_SHARED_USER_IDS | explicit allowlist of approved, already-confirmed test identities |
| CLUB_TEST_SANDBOX_DATABASE_URL | Vercel Secret, dedicated role connection string |
| CLUB_TEST_CODE_SECRET | Vercel Secret, randomly generated >=32 characters |
| CLUB_TEST_STRIPE_ENABLED | false until sandbox webhook / config verified |
| CLUB_TEST_STRIPE_SECRET_KEY | Vercel Secret, restricted Stripe sandbox key |
| CLUB_TEST_STRIPE_WEBHOOK_SECRET | Vercel Secret, signing secret for Sandbox only |

Do not define CLUB_TEST_SUPABASE_SECRET for this shared preview. The code refuses such a configuration. Do not set any of these on Production or other branches. The Club preview signup remains closed to avoid inserting shared Auth users and triggering Property Desk onboarding. Use only an explicitly approved existing test identity.

## Payment test

Register a Stripe Sandbox-only endpoint for the stable preview branch host at /api/club/stripe/webhook. Confirm that Stripe can reach it without widening protection of other deployments. Subscribe only to the checkout session completed, expired, async payment succeeded/failed, and charge refunded events implemented by the handler. The handler validates signatures, environment, order, currency and amount. Allow payment tests only when both the branch-specific configuration and the private `club_sandbox.club_runtime_gate` sales flag are ready; the production gate remains unchanged. Verify an actual test payment, webhook activation, return to itinerary, member-only price and refund. Disable the test sales flag if reconciliation fails.

## Current boundary

Schema and login-role inheritance tests are successful. The dedicated login role now has a randomly generated credential provisioned via a SCRAM-SHA-256 verifier, and LOGIN is enabled. A database privilege audit confirmed no superuser, role creation, database creation, RLS bypass, or access to public tables. Both production and sandbox sales gates remain closed. The Vercel branch-specific Secret variables for the database URL and Club code secret have been created, along with the four initial configuration variables listed above. No credential values are recorded here. Build tests verify adapter behavior with mock queries, not actual remote pooler connectivity; verify connection and TLS before enabling the sandbox. The Stripe Sandbox restricted key was not created; the signing secret and endpoint are still pending. An end-to-end Stripe Sandbox membership still requires these secrets, deployment, an explicitly approved existing test identity and an actual signed webhook. No live payment or membership has been activated.
