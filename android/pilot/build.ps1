# Internal offline pilot. Local SDK and Java only, no dependency downloads.
param(
  [ValidateSet("six","long","series","reader")][string]$Mode="six",
  [string]$Site,
  [string]$Sdk="$env:LOCALAPPDATA/Android/Sdk",
  [string]$Jdk="$env:ProgramFiles/Android/Android Studio/jbr",
  [string]$OutputRoot,
  [switch]$Illustrated
)
$ErrorActionPreference="Stop"
$project=$PSScriptRoot
$root=(Resolve-Path "$project/../..").Path
$tools="$Sdk/build-tools/36.0.0"
$jar="$Sdk/platforms/android-37.0/android.jar"
$java="$Jdk/bin/java.exe"
$Mode=$Mode.ToLowerInvariant()
$base=if ($OutputRoot) { [IO.Path]::GetFullPath($OutputRoot, $PWD.Path) } else { Join-Path $root ".vitest/native-lead" }
$stage=Join-Path $base "$Mode-$([guid]::NewGuid().ToString('N').Substring(0,10))"
$key=Join-Path $base "local-debug.p12"
function Invoke-PilotTool([string]$exe) {
  & $exe @args
  if ($LASTEXITCODE -ne 0) { throw "$exe failed ($LASTEXITCODE)" }
}
$reader=$Mode -eq 'reader'
if ($reader) {
  if ($Site -or $Illustrated -or $env:M1B_CATALOG) { throw 'Reader uses only the built-in text library' }
  $Site=Join-Path $stage 'assets'
} elseif (!$Site) {
  if ($Mode -ne 'long') { throw "Pass -Site <approved run>/site" }
  $Site=Join-Path $root ".vitest/m1b-long/site"
}
if (!$reader) { $Site=(Resolve-Path -LiteralPath $Site).Path }
foreach ($name in "classes","dex") {
  New-Item -ItemType Directory -Path "$stage/$name" -Force | Out-Null
}
Push-Location $root
try {
  if ($reader) {
    Invoke-PilotTool node "$root/node_modules/vite/bin/vite.js" build --mode reader --outDir $Site
    $project=Join-Path $project 'reader'
    $source=$project
  } else {
    Invoke-PilotTool node "$root/tools/android/assets.mjs" $Mode $Site "$stage/assets"
    $source=Join-Path $project 'src'
  }
  if ($Illustrated) {
    if ($Mode -ne 'series') { throw 'Illustrations require the chapter cues in series mode' }
    Invoke-PilotTool node "$root/tools/illustrations/android.mjs" "$stage/assets"
  }
  $sources=@((Get-ChildItem -LiteralPath "$source" -Filter "*.java").FullName)
  Invoke-PilotTool "$Jdk/bin/javac.exe" "-J-Dfile.encoding=UTF-8" -encoding UTF-8 -source 8 -target 8 -bootclasspath "$jar;$tools/core-lambda-stubs.jar" -d "$stage/classes" @sources
  Invoke-PilotTool "$Jdk/bin/jar.exe" cf "$stage/code.jar" -C "$stage/classes" .
  Invoke-PilotTool $java -cp "$tools/lib/d8.jar" com.android.tools.r8.D8 --min-api 26 --lib "$jar" --output "$stage/dex" "$stage/code.jar"
  Copy-Item -LiteralPath "$project/AndroidManifest.xml" -Destination $stage
  Set-Location -LiteralPath $stage
  if ($reader) {
    # Windows aapt2 can emit backslashes for nested assets. jar uses portable ZIP paths.
    Invoke-PilotTool "$tools/aapt2.exe" link -o base.apk --manifest AndroidManifest.xml -I "$jar"
    Invoke-PilotTool "$Jdk/bin/jar.exe" uf base.apk assets/index.html assets/manifest.json assets/listen.svg assets/assets
  } else {
    Invoke-PilotTool "$tools/aapt2.exe" link -o base.apk --manifest AndroidManifest.xml -I "$jar" -A assets -0 mp3
  }
  Invoke-PilotTool "$Jdk/bin/jar.exe" uf "$stage/base.apk" -C "$stage/dex" classes.dex
  Invoke-PilotTool "$tools/zipalign.exe" -p 4 base.apk aligned.apk
  # A non-release test identity only, kept outside source control.
  if (!(Test-Path -LiteralPath $key)) {
    Invoke-PilotTool "$Jdk/bin/keytool.exe" -genkeypair -keystore "$key" -storetype PKCS12 -storepass android -keypass android -alias androiddebugkey -keyalg RSA -keysize 2048 -dname "CN=Android Debug,O=Concept Radio,C=CN" -validity 3650
  }
  $apk="$stage/ConceptRadio-$Mode.apk"
  Invoke-PilotTool $java -jar "$tools/lib/apksigner.jar" sign --ks "$key" --ks-pass pass:android --out "$apk" "$stage/aligned.apk"
  Invoke-PilotTool $java -jar "$tools/lib/apksigner.jar" verify --verbose "$apk"
  if ($reader) {
    Invoke-PilotTool python "$root/tools/android/audit_reader.py" "$apk" "$Site"
  } else {
    Invoke-PilotTool python "$root/tools/android/audit.py" "$apk" "$Site" $Mode
  }
  Write-Output ([IO.Path]::GetFullPath($apk))
} finally {
  Pop-Location
}
