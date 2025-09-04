# Auth Starter (Express + SQLite)

## Setup

1. Install dependencies (already installed)
2. Run the server:

```bash
npm run dev
```

Default admin user: `admin@example.com` / `admin123`

## Endpoints

- POST `/auth/register` { email, password, role? = 'user' }
- POST `/auth/login` { email, password }
- POST `/auth/logout`
- GET `/me` (requires session)
- GET `/admin` (requires `admin` role)

Use a client that preserves cookies. For production, set `SESSION_SECRET` and `cookie.secure=true` behind HTTPS.

## Windows PowerShell examples

```powershell
# New session to persist cookies
$s = New-Object Microsoft.PowerShell.Commands.WebRequestSession

# Register (idempotent behavior not guaranteed; re-run will 409 if email exists)
$regBody = @{ email = 'user1@example.com'; password = 'pass123' } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri http://localhost:3000/auth/register -WebSession $s -ContentType 'application/json' -Body $regBody

# Login
$loginBody = @{ email = 'user1@example.com'; password = 'pass123' } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri http://localhost:3000/auth/login -WebSession $s -ContentType 'application/json' -Body $loginBody

# Current user
Invoke-RestMethod -Method Get -Uri http://localhost:3000/me -WebSession $s

# Admin-only endpoint (should be 403 for normal user)
try {
	Invoke-RestMethod -Method Get -Uri http://localhost:3000/admin -WebSession $s -ErrorAction Stop
} catch {
	"admin forbidden: OK"
}

# Login as default admin
$loginAdmin = @{ email = 'admin@example.com'; password = 'admin123' } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri http://localhost:3000/auth/login -WebSession $s -ContentType 'application/json' -Body $loginAdmin

# Admin now succeeds
Invoke-RestMethod -Method Get -Uri http://localhost:3000/admin -WebSession $s
``` 