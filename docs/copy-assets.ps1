# Copy game images, videos, and payment icons to docs for GitHub Pages
# Run this before deploying: .\copy-assets.ps1
# Use -NoVideos to skip videos (saves ~45 MB for GitHub): .\copy-assets.ps1 -NoVideos

param([switch]$NoVideos)

$root = Join-Path $PSScriptRoot ".."

# Games
$gamesSrc = Join-Path $root "assets\games"
$gamesDest = Join-Path $PSScriptRoot "assets\games"
if (Test-Path $gamesSrc) {
    New-Item -ItemType Directory -Path $gamesDest -Force | Out-Null
    if ($NoVideos) {
        Get-ChildItem $gamesSrc -File | Where-Object { $_.Extension -notmatch '\.(mp4|webm|mov)$' } | ForEach-Object {
            Copy-Item $_.FullName $gamesDest -Force
        }
        Get-ChildItem $gamesDest -File -ErrorAction SilentlyContinue | Where-Object { $_.Extension -match '\.(mp4|webm|mov)$' } | Remove-Item -Force
        Write-Host "Copied assets/games to docs/assets/games (SKIPPED videos - saves ~45 MB)" -ForegroundColor Yellow
    } else {
        Copy-Item -Path "$gamesSrc\*" -Destination $gamesDest -Recurse -Force
        Write-Host "Copied assets/games to docs/assets/games"
    }
}

# Payment icons
$paySrc = Join-Path $root "assets\images\payment"
$payDest = Join-Path $PSScriptRoot "assets\images\payment"
if (Test-Path $paySrc) {
    New-Item -ItemType Directory -Path $payDest -Force | Out-Null
    Copy-Item -Path "$paySrc\*.svg" -Destination $payDest -Force
    Write-Host "Copied payment icons to docs/assets/images/payment"
}
