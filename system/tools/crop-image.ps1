# Usage: powershell -File crop-image.ps1 <in.png> <out.png> <x> <y> <w> <h>   (pixels; use w=h=0 to just print the size)
param([string]$In,[string]$Out,[int]$X,[int]$Y,[int]$W,[int]$H)
Add-Type -AssemblyName System.Drawing
$img=[System.Drawing.Image]::FromFile((Resolve-Path $In).Path)
if($W -le 0 -or $H -le 0){ "$($img.Width) x $($img.Height)"; $img.Dispose(); exit 0 }
if($X -lt 0 -or $Y -lt 0 -or $X+$W -gt $img.Width -or $Y+$H -gt $img.Height){ Write-Error "crop box outside the image ($($img.Width) x $($img.Height))"; $img.Dispose(); exit 1 }
$bmp=New-Object System.Drawing.Bitmap $W,$H
$g=[System.Drawing.Graphics]::FromImage($bmp)
$g.DrawImage($img,(New-Object System.Drawing.Rectangle 0,0,$W,$H),(New-Object System.Drawing.Rectangle $X,$Y,$W,$H),[System.Drawing.GraphicsUnit]::Pixel)
$dir=Split-Path -Parent ([IO.Path]::GetFullPath($Out)); if(-not (Test-Path $dir)){New-Item -ItemType Directory -Force $dir|Out-Null}
$bmp.Save([IO.Path]::GetFullPath($Out),[System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose();$bmp.Dispose();$img.Dispose()
"Wrote $Out ($W x $H)"
