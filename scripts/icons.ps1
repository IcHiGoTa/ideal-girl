# Рисует иконки приложения (сердце на розовом градиенте) в public/: icon-192.png, icon-512.png, apple-touch-icon.png
# Запуск: powershell -File scripts/icons.ps1
Add-Type -AssemblyName System.Drawing
$out = Join-Path $PSScriptRoot '..\public'
New-Item -ItemType Directory -Force $out | Out-Null

function Draw-Icon([int]$n, [string]$file, [bool]$round) {
  $bmp = New-Object System.Drawing.Bitmap $n, $n
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = 'AntiAlias'
  $g.Clear([System.Drawing.Color]::Transparent)
  $rect = New-Object System.Drawing.RectangleF 0, 0, $n, $n
  $bg = New-Object System.Drawing.Drawing2D.LinearGradientBrush $rect, ([System.Drawing.Color]::FromArgb(255, 58, 30, 66)), ([System.Drawing.Color]::FromArgb(255, 26, 20, 32)), 60
  if ($round) {
    $r = $n * 0.22; $p = New-Object System.Drawing.Drawing2D.GraphicsPath
    $p.AddArc(0, 0, 2 * $r, 2 * $r, 180, 90); $p.AddArc($n - 2 * $r, 0, 2 * $r, 2 * $r, 270, 90)
    $p.AddArc($n - 2 * $r, $n - 2 * $r, 2 * $r, 2 * $r, 0, 90); $p.AddArc(0, $n - 2 * $r, 2 * $r, 2 * $r, 90, 90); $p.CloseFigure()
    $g.FillPath($bg, $p)
  } else { $g.FillRectangle($bg, $rect) }

  # сердце: две дуги и низ; занимает центральные ~55% (безопасная зона для «maskable»)
  $s = $n * 0.56; $x = ($n - $s) / 2; $y = ($n - $s * 0.9) / 2
  $h = New-Object System.Drawing.Drawing2D.GraphicsPath
  $h.AddBezier($x + $s / 2, $y + $s * 0.25, $x + $s / 2, $y, $x, $y, $x, $y + $s * 0.3)
  $h.AddBezier($x, $y + $s * 0.3, $x, $y + $s * 0.6, $x + $s / 2, $y + $s * 0.75, $x + $s / 2, $y + $s * 0.92)
  $h.AddBezier($x + $s / 2, $y + $s * 0.92, $x + $s / 2, $y + $s * 0.75, $x + $s, $y + $s * 0.6, $x + $s, $y + $s * 0.3)
  $h.AddBezier($x + $s, $y + $s * 0.3, $x + $s, $y, $x + $s / 2, $y, $x + $s / 2, $y + $s * 0.25)
  $h.CloseFigure()
  $hb = New-Object System.Drawing.RectangleF $x, $y, $s, $s
  $pink = New-Object System.Drawing.Drawing2D.LinearGradientBrush $hb, ([System.Drawing.Color]::FromArgb(255, 255, 156, 203)), ([System.Drawing.Color]::FromArgb(255, 217, 75, 143)), 90
  $g.FillPath($pink, $h)
  # блик
  $hl = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(110, 255, 255, 255))
  $g.FillEllipse($hl, $x + $s * 0.16, $y + $s * 0.14, $s * 0.16, $s * 0.12)

  $bmp.Save((Join-Path $out $file), [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
}

Draw-Icon 192 'icon-192.png' $false
Draw-Icon 512 'icon-512.png' $false
Draw-Icon 180 'apple-touch-icon.png' $false
Draw-Icon 64 'favicon.png' $true
Get-ChildItem $out -Filter *.png | Select-Object Name, Length
