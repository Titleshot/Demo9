# Compress videos and images in docs/assets/games to reduce GitHub repo size
# Run from docs folder: .\compress-assets.ps1
#
# For videos: requires ffmpeg (install: choco install ffmpeg, or https://ffmpeg.org)
# If ffmpeg not found, use: .\copy-assets.ps1 -NoVideos  (skips videos, saves ~45 MB)

param(
    [switch]$VideosOnly,
    [switch]$Force
)

$gamesDir = Join-Path $PSScriptRoot "assets\games"
$tempDir = Join-Path $PSScriptRoot "assets\games\_compressed"
$ffmpeg = $null
try { $ffmpeg = Get-Command ffmpeg -ErrorAction Stop } catch {}

# Compress videos with ffmpeg
function Compress-Videos {
    if (-not $ffmpeg) {
        Write-Host "ffmpeg not found. Install it first:" -ForegroundColor Yellow
        Write-Host "  Option 1: choco install ffmpeg" -ForegroundColor Gray
        Write-Host "  Option 2: Download from https://ffmpeg.org/download.html" -ForegroundColor Gray
        Write-Host ""
        Write-Host "Or use lite mode (no videos): .\copy-assets.ps1 -NoVideos" -ForegroundColor Cyan
        return $false
    }

    $videos = Get-ChildItem $gamesDir -Filter "*.mp4" -ErrorAction SilentlyContinue
    if ($videos.Count -eq 0) {
        Write-Host "No videos found in assets/games" -ForegroundColor Gray
        return $true
    }

    New-Item -ItemType Directory -Path $tempDir -Force | Out-Null

    foreach ($v in $videos) {
        $outPath = Join-Path $tempDir $v.Name
        $sizeBefore = [math]::Round($v.Length / 1MB, 2)
        Write-Host "Compressing $($v.Name) ($sizeBefore MB)..." -ForegroundColor Cyan

        # H.264, 720p max, ~1 Mbps - target ~2-4 MB per minute
        & ffmpeg -y -i $v.FullName -vcodec libx264 -preset medium -crf 28 -vf "scale='min(1280,iw)':'min(720,ih)':force_original_aspect_ratio=decrease" -acodec aac -b:a 96k $outPath 2>&1 | Out-Null

        if (Test-Path $outPath) {
            $sizeAfter = [math]::Round((Get-Item $outPath).Length / 1MB, 2)
            Write-Host "  -> $sizeAfter MB (saved $([math]::Round($sizeBefore - $sizeAfter, 2)) MB)" -ForegroundColor Green
            if ($Force) {
                Move-Item $outPath $v.FullName -Force
            } else {
                Copy-Item $outPath $v.FullName -Force
            }
        }
    }

    Remove-Item $tempDir -Recurse -Force -ErrorAction SilentlyContinue
    return $true
}

# Compress images (convert PNG to JPEG for large files, reduce quality)
function Compress-Images {
    $largeImages = Get-ChildItem $gamesDir -Include "*.png","*.jpg","*.jpeg" -Recurse -ErrorAction SilentlyContinue | Where-Object { $_.Length -gt 500KB }
    if ($largeImages.Count -eq 0) {
        Write-Host "No large images to compress" -ForegroundColor Gray
        return
    }

    if (-not $ffmpeg) {
        Write-Host "Skipping image compression (ffmpeg can also compress images)" -ForegroundColor Gray
        Write-Host "  Large images: $($largeImages | ForEach-Object { "$($_.Name) ($([math]::Round($_.Length/1MB, 2)) MB)" })" -ForegroundColor Gray
        return
    }

    if (-not (Test-Path $tempDir)) { New-Item -ItemType Directory -Path $tempDir -Force | Out-Null }

    foreach ($img in $largeImages) {
        $outPath = Join-Path $tempDir ($img.BaseName + ".jpg")
        $sizeBefore = [math]::Round($img.Length / 1MB, 2)
        Write-Host "Compressing $($img.Name) ($sizeBefore MB)..." -ForegroundColor Cyan
        & ffmpeg -y -i $img.FullName -vf "scale='min(800,iw)':'min(600,ih)':force_original_aspect_ratio=decrease" -q:v 5 $outPath 2>&1 | Out-Null
        if (Test-Path $outPath) {
            $sizeAfter = [math]::Round((Get-Item $outPath).Length / 1MB, 2)
            Write-Host "  -> $sizeAfter MB" -ForegroundColor Green
            Copy-Item $outPath ($img.FullName -replace '\.png$|\.jpeg$', '.jpg') -Force
        }
    }
    Remove-Item $tempDir -Recurse -Force -ErrorAction SilentlyContinue
}

Write-Host "`n=== Compress Assets for GitHub ===" -ForegroundColor Cyan
Compress-Videos | Out-Null
if (-not $VideosOnly) { Compress-Images }
Write-Host "`nDone. Run .\copy-assets.ps1 to sync from assets/games if needed." -ForegroundColor Green
