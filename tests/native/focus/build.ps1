# Local QA helper only. Build android/pilot first for its disposable signing key.
param(
  [string]$Sdk="$env:LOCALAPPDATA/Android/Sdk",
  [string]$Jdk="$env:ProgramFiles/Android/Android Studio/jbr",
  [ValidateSet("focus", "reading", "web")][string]$Probe="focus"
)
$ErrorActionPreference="Stop"
$base=(Resolve-Path "$PSScriptRoot/../../../.vitest/native-lead").Path
$key=(Resolve-Path "$base/local-debug.p12").Path
$build=(New-Item -ItemType Directory -Path "$base/probe-$([guid]::NewGuid().ToString('N'))").FullName
$tools="$Sdk/build-tools/36.0.0"
$jar="$Sdk/platforms/android-37.0/android.jar"
$src = $PSScriptRoot
$package = "focusprobe"
$class = "FocusProbe"
if ($Probe -eq "reading") {
  $src = (Resolve-Path "$PSScriptRoot/../../device/reader").Path
  $package = "readprobe"
  $class = "ReaderProbe"
}
if ($Probe -eq "web") {
  $src = (Resolve-Path "$PSScriptRoot/../../device/web").Path
  $package = "webprobe"
  $class = "WebProbe"
}
function Invoke-FocusBuildTool([string]$exe) {
  & $exe @args
  if ($LASTEXITCODE -ne 0) { throw "$exe failed ($LASTEXITCODE)" }
}
Push-Location -LiteralPath $build
try {
  Invoke-FocusBuildTool "$Jdk/bin/javac.exe" -encoding UTF-8 -source 8 -target 8 -bootclasspath "$jar;$tools/core-lambda-stubs.jar" -d . "$src/$class.java"
  Invoke-FocusBuildTool "$Jdk/bin/java.exe" -cp "$tools/lib/d8.jar" com.android.tools.r8.D8 --min-api 26 --lib $jar --output . "org/conceptradio/$package/$class.class"
  Invoke-FocusBuildTool "$tools/aapt2.exe" link -o raw.apk --manifest "$src/AndroidManifest.xml" -I $jar
  Invoke-FocusBuildTool "$Jdk/bin/jar.exe" uf raw.apk classes.dex
  Invoke-FocusBuildTool "$tools/zipalign.exe" -p 4 raw.apk aligned.apk
  Invoke-FocusBuildTool "$Jdk/bin/java.exe" -jar "$tools/lib/apksigner.jar" sign --ks $key --ks-pass pass:android --key-pass pass:android --out probe.apk aligned.apk
} finally {
  Pop-Location
}
Write-Output (Join-Path $build 'probe.apk')
