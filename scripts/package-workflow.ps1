param(
    [string]$Root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path,
    [string]$OutputPath,
    [switch]$Validate,
    [switch]$Force
)

$ErrorActionPreference = "Stop"

$Root = (Resolve-Path -LiteralPath $Root).Path

if (-not $OutputPath) {
    $parent = Split-Path -Parent $Root
    $name = Split-Path -Leaf $Root
    $OutputPath = Join-Path $parent "$name.zip"
}

if ($Validate) {
    $validator = Join-Path $Root "scripts\validate-docs.ps1"
    if (-not (Test-Path -LiteralPath $validator -PathType Leaf)) {
        throw "Validator not found: $validator"
    }
    & powershell -ExecutionPolicy Bypass -File $validator -Root $Root
}

if ((Test-Path -LiteralPath $OutputPath) -and (-not $Force)) {
    throw "Output already exists: $OutputPath. Use -Force to overwrite."
}

$parentOut = Split-Path -Parent $OutputPath
if ($parentOut) {
    New-Item -ItemType Directory -Force -Path $parentOut | Out-Null
}

$items = Get-ChildItem -LiteralPath $Root -Force | Where-Object {
    $_.FullName -ne $OutputPath -and $_.Extension -ne ".zip"
}

Compress-Archive -LiteralPath $items.FullName -DestinationPath $OutputPath -Force:$Force

Write-Host "Packaged workflow: $OutputPath" -ForegroundColor Green
