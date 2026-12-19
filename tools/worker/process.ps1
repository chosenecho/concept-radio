$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
[Diagnostics.Process]::GetCurrentProcess().PriorityClass='BelowNormal'
function Get-Digest($path) { (Get-FileHash -LiteralPath $path -Algorithm SHA256).Hash.ToLowerInvariant() }
$engine = (Get-Digest ./ffmpeg.exe) + (Get-Digest $PSCommandPath)
foreach ($item in (Get-Content -Raw input/index.json -Encoding UTF8 | ConvertFrom-Json).chapters) {
    $id = $item.sha256
    if ($id -cnotmatch '^[a-f0-9]{64}$') { throw 'Invalid hash' }
    $src = "input/$id.mp3"
    if ((Get-Digest $src) -ne $id) { throw "Invalid input $id" }
    $dest = "output/$id.mp3"
    $meta = "$dest.json"
    if ((Test-Path $meta) -and (Test-Path $dest)) {
        $old = Get-Content -Raw $meta | ConvertFrom-Json
        if ($old.engine -eq $engine -and $old.sha256 -eq (Get-Digest $dest)) {
            Write-Output "cached $id"
            continue
        }
    }
    if ((Get-CimInstance Win32_Processor).LoadPercentage -gt 45) { throw 'Busy. Retry later.' }
    $timer = [Diagnostics.Stopwatch]::StartNew()
    $log = "output/$id.measure"
    $ErrorActionPreference = "Continue"
    ./ffmpeg.exe -nostdin -hide_banner -threads 1 -filter_threads 1 -i $src -af loudnorm=I=-16:TP=-2:LRA=11:print_format=json -f null - 2> $log
    $ErrorActionPreference = "Stop"
    if ($LASTEXITCODE) { throw "Measure failed $id" }
    $data = [regex]::Match((Get-Content -Raw $log), '(?s)\{[^{}]*"input_i"[^{}]*\}').Value | ConvertFrom-Json
    $filter = "loudnorm=I=-16:TP=-2:LRA=11:measured_I=$($data.input_i):measured_TP=$($data.input_tp):measured_LRA=$($data.input_lra):measured_thresh=$($data.input_thresh):offset=$($data.target_offset):linear=true,volume=1dB"
    ./ffmpeg.exe -nostdin -v error -xerror -threads 1 -filter_threads 1 -i $src -map 0:a:0 -map_metadata -1 -af $filter -ar 22050 -ac 1 -c:a libmp3lame -b:a 128k -threads 1 -y "$dest.tmp.mp3"
    if ($LASTEXITCODE) { throw "Encode failed $id" }
    Move-Item -LiteralPath "$dest.tmp.mp3" -Destination $dest -Force
    @{engine=$engine;source=$id;sha256=(Get-Digest $dest);ms=$timer.ElapsedMilliseconds} | ConvertTo-Json | Set-Content -Encoding ASCII "$meta.tmp"
    Move-Item -LiteralPath "$meta.tmp" -Destination $meta -Force
    Write-Output "encoded $id"
}


