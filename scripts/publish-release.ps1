param(
    [Parameter(Mandatory = $false)]
    [string]$Version = "1.2.0",
    [Parameter(Mandatory = $false)]
    [string]$Notes = "Release v$Version"
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$apkPath = Join-Path $root "Noon-Quran-v$Version.apk"

$ghExe = "gh"
if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
    $ghExe = "C:\Program Files\GitHub CLI\gh.exe"
}

function Invoke-NativeQuiet {
    param([scriptblock]$Block)
    $prev = $ErrorActionPreference
    $ErrorActionPreference = "Continue"
    try {
        & $Block 2>&1 | Out-Null
        return $LASTEXITCODE
    } finally {
        $ErrorActionPreference = $prev
    }
}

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

# Update release-manifest.json metadata cleanly (UTF-8 without BOM)
$manifestPath = Join-Path $root "release-manifest.json"
$utf8NoBom = [System.Text.UTF8Encoding]::new($false)
$manifestRaw = [System.IO.File]::ReadAllText($manifestPath, $utf8NoBom)
$manifest = $manifestRaw | ConvertFrom-Json
$manifest.versionName = $Version
$manifest.apkUrl = "https://github.com/wrixu/noon-quran/releases/download/v$Version/Noon-Quran-v$Version.apk"
$manifest.sizeBytes = $apkSize
$manifest.publishedAt = (Get-Date).ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ssZ")
$jsonText = $manifest | ConvertTo-Json -Depth 5
[System.IO.File]::WriteAllText($manifestPath, $jsonText + "`n", $utf8NoBom)

# Ensure gh CLI is authenticated
if ((Invoke-NativeQuiet { & $ghExe auth status }) -ne 0) {
    Write-Error "Not authenticated to GitHub CLI. Run: `"$ghExe`" auth login"
    exit 1
}

Push-Location $root
$ErrorActionPreference = "Continue"

git add -A
git commit -m "Release v$Version" 2>$null | Out-Null

# Create public GitHub repository automatically on first publish
if ((Invoke-NativeQuiet { & $ghExe repo view wrixu/noon-quran }) -ne 0) {
    & $ghExe repo create wrixu/noon-quran --public --description "Noon (نون) - Holy Quran Audio Streaming App for Android"
    if ($LASTEXITCODE -ne 0) { Pop-Location; exit 1 }
}

git push -u origin main
if ($LASTEXITCODE -ne 0) { Pop-Location; exit 1 }

$tag = "v$Version"
if ((Invoke-NativeQuiet { & $ghExe release view $tag }) -eq 0) {
    & $ghExe release upload $tag $apkPath --clobber
} else {
    & $ghExe release create $tag $apkPath --title "Noon Quran $tag" --notes $Notes
}

$releaseExit = $LASTEXITCODE
Pop-Location
if ($releaseExit -ne 0) { exit $releaseExit }
Write-Host "Published $tag to https://github.com/wrixu/noon-quran/releases/tag/$tag" -ForegroundColor Green
