$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
[Diagnostics.Process]::GetCurrentProcess().PriorityClass='BelowNormal'
function Assert-Idle {
    $load = (Get-CimInstance Win32_Processor).LoadPercentage
    $free = (Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory
    Write-Output "CPU $load percent, available $free KiB"
    if ($load -gt 35 -or $free -lt 14MB) { throw 'Worker busy' }
}
Assert-Idle
$manifest = Get-Content -Raw model.json | ConvertFrom-Json
foreach ($entry in $manifest.PSObject.Properties) {
    if ((Get-FileHash -LiteralPath $entry.Name -Algorithm SHA256).Hash -ne $entry.Value) {
        throw "Hash mismatch for $($entry.Name)"
    }
}
Write-Output 'Model, prompt and script hashes verified'
Assert-Idle
./python.exe -B -s -X utf8 -u cue.py
exit $LASTEXITCODE
