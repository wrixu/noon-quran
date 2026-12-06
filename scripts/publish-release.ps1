param(
    [Parameter(Mandatory = $false)]
    [string]$Version = "1.2.0",
    [Parameter(Mandatory = $false)]
    [string]$Notes = "Release v$Version"
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$apkPath = Join-Path $root "Noon-Quran-v$Version.apk"

Write-Host "=== Noon Release Publisher (v$Version) ===" -ForegroundColor Yellow

if (-not (Test-Path $apkPath)) {
    Write-Host "Building signed release APK first..."
    $env:JAVA_HOME = "F:\Android\jdks\openjdk-21"
    $env:ANDROID_HOME = "F:\Android\Sdk"
    $env:GRADLE_USER_HOME = "F:\Android\.gradle"
    Push-Location (Join-Path $root "android")
    .\gradlew.bat assembleRelease --offline --no-daemon
    if ($LASTEXITCODE -ne 0) { Pop-Location; exit 1 }
    Pop-Location
    Copy-Item (Join-Path $root "android\app\build\outputs\apk\release\app-release.apk") $apkPath -Force
}

$apkSize = (Get-Item $apkPath).Length
Write-Host "APK verified: $apkPath ($apkSize bytes)"

# Update release-manifest.json sizeBytes cleanly
$manifestPath = Join-Path $root "release-manifest.json"
$manifest = Get-Content $manifestPath -Raw | ConvertFrom-Json
$manifest.versionName = $Version
$manifest.apkUrl = "https://github.com/wrixu/noon-quran/releases/download/v$Version/Noon-Quran-v$Version.apk"
$manifest.sizeBytes = $apkSize
$manifest.publishedAt = (Get-Date).ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ssZ")
$manifest | ConvertTo-Json -Depth 5 | Set-Content $manifestPath -Encoding UTF8

$ghExe = "gh"
if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
    $ghExe = "C:\Program Files\GitHub CLI\gh.exe"
}

# Ensure gh CLI is authenticated
& $ghExe auth status | Out-Null
if ($LASTEXITCODE -ne 0) {
    Write-Error "Not authenticated to GitHub CLI. Run: `"$ghExe`" auth login"
    exit 1
}

Push-Location $root
git add -A
git commit -m "Release v$Version" 2>$null | Out-Null

# Create public GitHub repository automatically on first publish
& $ghExe repo view wrixu/noon-quran 2>$null | Out-Null
if ($LASTEXITCODE -ne 0) {
    & $ghExe repo create wrixu/noon-quran --public --description "Noon (نون) - Holy Quran Audio Streaming App for Android"
    if ($LASTEXITCODE -ne 0) { exit 1 }
}

git push -u origin main
if ($LASTEXITCODE -ne 0) { exit 1 }

$tag = "v$Version"
& $ghExe release view $tag 2>$null | Out-Null
if ($LASTEXITCODE -eq 0) {
    & $ghExe release upload $tag $apkPath --clobber
} else {
    & $ghExe release create $tag $apkPath --title "Noon Quran $tag" --notes $Notes
}
Pop-Location
Write-Host "Published $tag to https://github.com/wrixu/noon-quran/releases/tag/$tag" -ForegroundColor Green
