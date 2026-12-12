# Mobile environment

Only `EXPO_PUBLIC_*` variables. Validated with Zod in `src/lib/config/public-env.ts` at import time.

```bash
cp .env.example .env
# edit EXPO_PUBLIC_API_URL to your machine / staging / production API
```

| Key | Required |
|-----|----------|
| `EXPO_PUBLIC_API_URL` | Yes — must include `/api/v1` |
| `EXPO_PUBLIC_TENANT_ID` | Yes — same as backend `DEFAULT_TENANT_ID` |
| `EXPO_PUBLIC_EMAIL_DOMAIN` | Yes — same as backend `{TENANT}_EMAIL_DOMAIN` |
| `EXPO_PUBLIC_CAMPUS_DISPLAY_NAME` | No |

Store builds bake these in at compile time (EAS). Changing the API URL requires a new build.

Secrets (JWT, ChangePay, DB, SMTP) live only on the Nest backend — see `supercampus_backend/docs/ENV.md`.
