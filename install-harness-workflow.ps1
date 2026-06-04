param(
    [Parameter(Mandatory=$true)]
    [string]$TargetPath,

    [switch]$Force,
    [switch]$Validate
)

$ErrorActionPreference = "Stop"
$SourceRoot = $PSScriptRoot
$TargetRoot = (Resolve-Path -LiteralPath $TargetPath -ErrorAction SilentlyContinue)
if (-not $TargetRoot) {
    New-Item -ItemType Directory -Force -Path $TargetPath | Out-Null
    $TargetRoot = Resolve-Path -LiteralPath $TargetPath
}
$TargetRoot = $TargetRoot.Path

function Copy-Safe([string]$Source, [string]$Destination) {
    $parent = Split-Path -Parent $Destination
    if ($parent) { New-Item -ItemType Directory -Force -Path $parent | Out-Null }
    if ((Test-Path -LiteralPath $Destination) -and (-not $Force)) {
        Write-Host "Skip existing: $Destination"
        return
    }
    Copy-Item -LiteralPath $Source -Destination $Destination -Force:$Force
    Write-Host "Installed: $Destination"
}

Copy-Safe (Join-Path $SourceRoot "AGENTS.md") (Join-Path $TargetRoot "AGENTS.md")
Copy-Safe (Join-Path $SourceRoot "README.md") (Join-Path $TargetRoot "README.md")

$docFiles = Get-ChildItem -LiteralPath (Join-Path $SourceRoot "docs") -Recurse -File
foreach ($file in $docFiles) {
    $relative = $file.FullName.Substring((Join-Path $SourceRoot "docs").Length).TrimStart("\")
    Copy-Safe $file.FullName (Join-Path $TargetRoot ("docs\" + $relative))
}

$scriptFiles = Get-ChildItem -LiteralPath (Join-Path $SourceRoot "scripts") -File -ErrorAction SilentlyContinue
foreach ($file in $scriptFiles) {
    Copy-Safe $file.FullName (Join-Path $TargetRoot ("scripts\" + $file.Name))
}

New-Item -ItemType Directory -Force -Path (Join-Path $TargetRoot ".agents\skills") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $TargetRoot "docs\features") | Out-Null

Write-Host ""
Write-Host "Harness workflow installed into: $TargetRoot"
Write-Host "External skills were not installed. Use scripts\install-skills.ps1 after user approval."

if ($Validate) {
    $validator = Join-Path $TargetRoot "scripts\validate-docs.ps1"
    if (Test-Path -LiteralPath $validator) {
        & powershell -ExecutionPolicy Bypass -File $validator -Root $TargetRoot
    } else {
        Write-Host "Validator not found: $validator" -ForegroundColor Yellow
    }
}
