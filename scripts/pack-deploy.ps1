# Pack a GoDaddy deploy bundle after a local production build.
# Usage:  npm run build;  powershell -File scripts/pack-deploy.ps1

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

if (-not (Test-Path ".next")) {
  Write-Error ".next missing. Run npm run build first (on a machine with enough RAM)."
}

$out = Join-Path $root "deploy-bundle"
if (Test-Path $out) { Remove-Item -Recurse -Force $out }
New-Item -ItemType Directory -Path $out | Out-Null

Copy-Item -Recurse ".next" (Join-Path $out ".next")
Copy-Item -Recurse "public" (Join-Path $out "public")
Copy-Item -Recurse "prisma" (Join-Path $out "prisma")
Copy-Item "package.json" $out
Copy-Item "package-lock.json" $out
Copy-Item "next.config.ts" $out
Copy-Item ".npmrc" $out
Copy-Item ".env.production" $out
New-Item -ItemType Directory -Path (Join-Path $out "docs") | Out-Null
Copy-Item "docs\DEPLOY-GODADDY.md" (Join-Path $out "docs")
Copy-Item "docs\SMOKE-CHECKLIST.md" (Join-Path $out "docs")

Write-Host "Deploy bundle ready at: $out"
Write-Host "Upload contents to GoDaddy app root, then: npm install --omit=dev && npx prisma generate && npx prisma migrate deploy && npm run start"
Write-Host "NEVER wipe MEDIA_ROOT / heyday_media_uploads on the server."
