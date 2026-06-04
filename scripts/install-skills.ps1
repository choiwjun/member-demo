param(
    [Parameter(Mandatory=$true)]
    [ValidateSet(
        "qiscus-integration-skills",
        "sdlc-studio",
        "wireframe-skill",
        "claude-wireframe-skill",
        "figma-suite",
        "claude-design-auditor-skill",
        "pm-skills-ko",
        "impeccable",
        "karpathy-guidelines"
    )]
    [string]$Skill,

    [string]$Root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path,
    [switch]$Yes
)

$ErrorActionPreference = "Stop"

$repos = @{
    "qiscus-integration-skills" = "https://github.com/Qiscus-Integration/integration-skills.git"
    "sdlc-studio" = "https://github.com/DarrenBenson/sdlc-studio.git"
    "wireframe-skill" = "https://github.com/yhassy/wireframe-skill.git"
    "claude-wireframe-skill" = "https://github.com/Magdoub/claude-wireframe-skill.git"
    "figma-suite" = "https://github.com/robukh/figma-suite.git"
    "claude-design-auditor-skill" = "https://github.com/Ashutos1997/claude-design-auditor-skill.git"
    "pm-skills-ko" = "https://github.com/lucas-flatwhite/pm-skills-ko.git"
    "impeccable" = "https://github.com/pbakaus/impeccable.git"
    "karpathy-guidelines" = "https://github.com/forrestchang/andrej-karpathy-skills.git"
}

$skillsRoot = Join-Path $Root ".agents\skills"
$target = Join-Path $skillsRoot $Skill
New-Item -ItemType Directory -Force -Path $skillsRoot | Out-Null

if (Test-Path -LiteralPath $target) {
    Write-Host "Skill already exists: $target"
    exit 0
}

$repo = $repos[$Skill]
Write-Host "Skill '$Skill' is missing."
Write-Host "Repository: $repo"
Write-Host "Target: $target"
Write-Host "This will download external code into the project-local .agents/skills folder."
Write-Host "The -Yes switch may be used only after explicit user approval in the current conversation."

if (-not $Yes) {
    $answer = Read-Host "Install this skill? Type YES to continue"
    if ($answer -ne "YES") {
        Write-Host "Install cancelled. Use documented fallback."
        exit 2
    }
} else {
    Write-Host "Proceeding with -Yes. Confirm this was explicitly approved by the user." -ForegroundColor Yellow
}

git clone --depth 1 $repo $target

$license = Get-ChildItem -LiteralPath $target -File -Filter "LICENSE*" -ErrorAction SilentlyContinue | Select-Object -First 1
$readme = Get-ChildItem -LiteralPath $target -File -Filter "README*" -ErrorAction SilentlyContinue | Select-Object -First 1
$skillFile = Get-ChildItem -LiteralPath $target -Recurse -File -Filter "SKILL.md" -ErrorAction SilentlyContinue | Select-Object -First 1

Write-Host "Installed: $target"
if ($license) { Write-Host "License found: $($license.FullName)" } else { Write-Host "Warning: no LICENSE file found." -ForegroundColor Yellow }
if ($readme) { Write-Host "README found: $($readme.FullName)" } else { Write-Host "Warning: no README file found." -ForegroundColor Yellow }
if ($skillFile) { Write-Host "SKILL.md found: $($skillFile.FullName)" } else { Write-Host "Warning: no SKILL.md found; this repo may need adaptation." -ForegroundColor Yellow }
