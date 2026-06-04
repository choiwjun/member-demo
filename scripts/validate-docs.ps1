param(
    [string]$Root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
)

$ErrorActionPreference = "Stop"
$failures = New-Object System.Collections.Generic.List[string]

function Require-File([string]$Path) {
    if (-not (Test-Path -LiteralPath $Path -PathType Leaf)) {
        $failures.Add("Missing file: $Path")
    }
}

function Require-Dir([string]$Path) {
    if (-not (Test-Path -LiteralPath $Path -PathType Container)) {
        $failures.Add("Missing directory: $Path")
    }
}

Require-File (Join-Path $Root "AGENTS.md")
Require-File (Join-Path $Root "README.md")
Require-File (Join-Path $Root "docs\GLOBAL_WORKFLOW.md")
Require-File (Join-Path $Root "docs\PROJECT_PIPELINE.md")
Require-File (Join-Path $Root "docs\QUICK_START_WORKFLOW.md")
Require-File (Join-Path $Root "docs\pipeline\PLANNING_FIRST.md")
Require-File (Join-Path $Root "docs\pipeline\BASELINE_APPROVAL.md")
Require-File (Join-Path $Root "docs\pipeline\TRACEABILITY.md")
Require-File (Join-Path $Root "docs\pipeline\INSTALL_SKILLS.md")
Require-File (Join-Path $Root "docs\pipeline\ARTIFACT_STORAGE.md")
Require-File (Join-Path $Root "docs\pipeline\HALLUCINATION_GUARD.md")
Require-File (Join-Path $Root "docs\pipeline\INITIAL_INTAKE.md")
Require-File (Join-Path $Root "docs\pipeline\CLARIFICATION_GATE.md")
Require-File (Join-Path $Root "docs\pipeline\DESIGN_RESEARCH_HANDOFF.md")
Require-File (Join-Path $Root "docs\pipeline\HARNESS_FINAL_DECISION.md")
Require-File (Join-Path $Root "docs\pipeline\PARALLEL_ORCHESTRATION.md")
Require-File (Join-Path $Root "docs\pipeline\STAGE_GATES.md")
Require-File (Join-Path $Root "scripts\package-workflow.ps1")
Require-Dir (Join-Path $Root "docs\features\_template")
Require-Dir (Join-Path $Root "scripts")
Require-Dir (Join-Path $Root ".agents\skills")

$allMarkdown = Get-ChildItem -LiteralPath $Root -Recurse -File -Filter "*.md" -ErrorAction SilentlyContinue
foreach ($file in $allMarkdown) {
    $text = Get-Content -LiteralPath $file.FullName -Raw
    if ($text -match "Gap Review\.###") {
        $failures.Add("Heading join detected in $($file.FullName)")
    }
    if ($text -match [char]0xFFFD) {
        $failures.Add("Replacement character detected in $($file.FullName)")
    }
    if ($text.Contains("?붾") -or $text.Contains("?ㅺ") -or $text.Contains("遺")) {
        $failures.Add("Likely mojibake detected in $($file.FullName)")
    }
}

$templates = Join-Path $Root "docs\pipeline\TEMPLATES.md"
if (Test-Path -LiteralPath $templates) {
    $t = Get-Content -LiteralPath $templates -Raw
    foreach ($needle in @("Requirement IDs", "Related IDs", "QA IDs", "Technical IDs", "QA Execution Report", "Traceability Matrix")) {
        if (-not $t.Contains($needle)) {
            $failures.Add("TEMPLATES.md missing: $needle")
        }
    }
}

$requiredPhrases = @{
    "AGENTS.md" = @(
        "Working Root Gate",
        "Skill Availability Gate",
        "Parallel Agent Gate",
        "Five Stage Gate",
        "Clarification Gate",
        "Design Research Handoff Gate",
        "Do not search for, switch to, or infer another project directory without user confirmation."
    )
    "docs\GLOBAL_WORKFLOW.md" = @(
        "Working Root Gate",
        "Skill Availability Gate",
        "Parallel Agent Gate",
        "Five Stage Gate",
        "Clarification Gate",
        "Design Research Handoff Gate",
        "STAGE_GATES.md"
    )
    "docs\PROJECT_PIPELINE.md" = @(
        "Hard Gates",
        "Parallel Agent Orchestration",
        "docs/pipeline/PARALLEL_ORCHESTRATION.md",
        "Five Stage Gate",
        "docs/pipeline/STAGE_GATES.md",
        "Research Gate",
        "Design Gate",
        "Development Gate",
        "QA Gate"
        "Clarification Gate",
        "docs/pipeline/CLARIFICATION_GATE.md",
        "Design Research Handoff Gate",
        "docs/pipeline/DESIGN_RESEARCH_HANDOFF.md",
        "Research is a workflow role, not automatically an installed skill",
        "Design Research Handoff Gate passes collected analysis to Open Design",
        "docs/pipeline/HARNESS_FINAL_DECISION.md"
    )
    "docs\QUICK_START_WORKFLOW.md" = @(
        "Five Stage Gates",
        "Planning Gate",
        "Research Gate",
        "Design Gate",
        "Development Gate",
        "QA Gate"
        "Clarification Gate",
        "Design Research Handoff"
    )
    "README.md" = @(
        "Five Stage Gate",
        "Five Stage Process",
        "Planning Gate",
        "Research Gate",
        "Design Gate",
        "Development Gate",
        "QA Gate"
        "Clarification Gate",
        "Design Research Handoff Gate",
        "HARNESS_FINAL_DECISION.md"
    )
    "docs\pipeline\SKILL_AVAILABILITY.md" = @(
        "Hard Gate",
        "Do not silently continue.",
        "Never silently downgrade to fallback.",
        "scripts/install-skills.ps1 -Yes"
    )
    "docs\pipeline\INSTALL_SKILLS.md" = @(
        "The `-Yes` switch may be used only after explicit user approval in the current conversation."
    )
    "docs\pipeline\INITIAL_INTAKE.md" = @(
        "Root And Gate Check",
        "Parallelization",
        "Clarification needed"
    )
    "docs\pipeline\PARALLEL_ORCHESTRATION.md" = @(
        "Agent Work Order",
        "Write Scope Rules",
        "Conflict Review",
        "Stop Conditions",
        "Clarification Gate For Agents"
        "Research To Open Design Delegation"
    )
    "docs\pipeline\STAGE_GATES.md" = @(
        "Five Stage Gates",
        "Planning Gate",
        "Research Gate",
        "Design Gate",
        "Development Gate",
        "QA Gate",
        "Do not silently skip",
        "Gate Ledger",
        "Final Harness Decision",
        "CLARIFICATION_GATE.md",
        "Design Research Handoff Packet"
    )
    "docs\pipeline\HARNESS_FINAL_DECISION.md" = @(
        "Harness Final Decision",
        "Final Decision Template",
        "Decision Meanings",
        "Required Evidence",
        "Parallel Work Reporting",
        "Skip Reporting",
        "Short Form"
    )
    "docs\pipeline\DESIGN_RESEARCH_HANDOFF.md" = @(
        "Design Research Handoff Gate",
        "blocking gate",
        "Required Handoff Packet",
        "Minimum Source Standard",
        "Analysis Requirement",
        "Open Design Start Condition",
        "Open Design must not start",
        "Delegated Agent Rule"
    )
    "docs\pipeline\CLARIFICATION_GATE.md" = @(
        "Clarification Gate",
        "Must Ask Conditions",
        "Do Not Ask Conditions",
        "Assumption Budget",
        "Question Format",
        "Agent Rule",
        "Do not silently resolve material ambiguity by guessing."
    )
    "docs\pipeline\HALLUCINATION_GUARD.md" = @(
        "CLARIFICATION_GATE.md",
        "Do not silently answer material unknowns yourself."
    )
    "docs\pipeline\OPEN_DESIGN_ROUTING.md" = @(
        "Design Research Gate",
        "Research Gate synthesis",
        "Open Design must not start high-fidelity design",
        "Required Handoff To Open Design",
        "DESIGN_RESEARCH_HANDOFF.md"
    )
    "docs\pipeline\PREWORK_MODULES.md" = @(
        "STAGE_GATES.md",
        "Required Stage Gates are missing or silently skipped",
        "raw links alone are not enough"
    )
}

$projectPipeline = Join-Path $Root "docs\PROJECT_PIPELINE.md"
if (Test-Path -LiteralPath $projectPipeline) {
    $text = Get-Content -LiteralPath $projectPipeline -Raw
    $fullFeaturePattern = "Research Gate collects[\s\S]*Design Research Handoff Gate passes[\s\S]*Design Gate routes"
    if ($text -notmatch $fullFeaturePattern) {
        $failures.Add("PROJECT_PIPELINE.md Full Product Feature flow must include Research Gate -> Design Research Handoff Gate -> Design Gate")
    }
}

$installer = Join-Path $Root "scripts\install-skills.ps1"
if (Test-Path -LiteralPath $installer) {
    $text = Get-Content -LiteralPath $installer -Raw
    if (-not $text.Contains("The -Yes switch may be used only after explicit user approval in the current conversation.")) {
        $failures.Add("install-skills.ps1 missing -Yes explicit approval warning")
    }
}

foreach ($entry in $requiredPhrases.GetEnumerator()) {
    $path = Join-Path $Root $entry.Key
    if (Test-Path -LiteralPath $path) {
        $text = Get-Content -LiteralPath $path -Raw
        foreach ($needle in $entry.Value) {
            if (-not $text.Contains($needle)) {
                $failures.Add("$($entry.Key) missing required phrase: $needle")
            }
        }
    }
}

if ($failures.Count -gt 0) {
    Write-Host "Documentation validation failed:" -ForegroundColor Red
    $failures | ForEach-Object { Write-Host "- $_" -ForegroundColor Red }
    exit 1
}

Write-Host "Documentation validation passed." -ForegroundColor Green


