$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
if (!(Test-Path backend)) { composer create-project codeigniter4/appstarter backend '4.6.*'; if ($LASTEXITCODE) { throw 'Composer failed' } }
Copy-Item app/Controllers/* backend/app/Controllers/ -Force
Copy-Item app/Services backend/app/ -Recurse -Force
Copy-Item public/sri backend/public/ -Recurse -Force
$route = 'backend/app/Config/Routes.php'
if (!(Select-String -Path $route -Pattern 'SRI ROUTES' -Quiet)) { Add-Content $route (Get-Content app/Config/SriRoutes.txt -Raw) }
if (!(Test-Path backend/.env)) { Copy-Item env.example backend/.env }
Write-Host 'Configure backend/.env, import database/schema.sql, then run php spark serve inside backend.'
