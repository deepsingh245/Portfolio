Add-Type -AssemblyName System.Drawing

$root = Join-Path $PSScriptRoot '..\src\assets\images'
$jpeg = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() |
  Where-Object { $_.MimeType -eq 'image/jpeg' } |
  Select-Object -First 1
$quality = [System.Drawing.Imaging.Encoder]::Quality

$images = @(
  @{ Source = 'onthespot-hero.png'; Target = 'onthespot-hero-optimized.jpg'; Width = 1500; Quality = 90L },
  @{ Source = 'onthespot-stack-plan.png'; Target = 'onthespot-stack-plan-optimized.jpg'; Width = 1500; Quality = 90L },
  @{ Source = 'ldgers-landing.png'; Target = 'ldgers-landing-optimized.jpg'; Width = 1500; Quality = 90L },
  @{ Source = 'monwin-logo.jpg'; Target = 'monwin-logo-optimized.jpg'; Width = 768; Quality = 88L }
)

foreach ($entry in $images) {
  $sourcePath = Join-Path $root $entry.Source
  $targetPath = Join-Path $root $entry.Target
  $source = [System.Drawing.Image]::FromFile($sourcePath)
  try {
    $width = [Math]::Min($source.Width, $entry.Width)
    $height = [int][Math]::Round($source.Height * $width / $source.Width)
    $bitmap = New-Object System.Drawing.Bitmap($width, $height)
    try {
      $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
      try {
        $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
        $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
        $graphics.DrawImage($source, 0, 0, $width, $height)
      } finally {
        $graphics.Dispose()
      }
      $settings = New-Object System.Drawing.Imaging.EncoderParameters(1)
      try {
        $settings.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter($quality, $entry.Quality)
        $bitmap.Save($targetPath, $jpeg, $settings)
      } finally {
        $settings.Dispose()
      }
    } finally {
      $bitmap.Dispose()
    }
  } finally {
    $source.Dispose()
  }
  $before = [Math]::Round((Get-Item -LiteralPath $sourcePath).Length / 1KB)
  $after = [Math]::Round((Get-Item -LiteralPath $targetPath).Length / 1KB)
  Write-Output "$($entry.Source): $before KB -> $after KB"
}
