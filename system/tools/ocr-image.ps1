# Usage: powershell -File ocr-image.ps1 <image.png|folder> [out.txt]
# If given a folder, every *.png in it is OCRed to a .txt beside it (skips ones already done).
# OCR one image with the built-in Windows OCR engine (no install, no network, no tokens).
param([Parameter(Mandatory=$true)][string]$Image,[string]$Out)
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null=[Windows.Media.Ocr.OcrEngine,Windows.Foundation,ContentType=WindowsRuntime]
$null=[Windows.Graphics.Imaging.BitmapDecoder,Windows.Foundation,ContentType=WindowsRuntime]
$null=[Windows.Storage.StorageFile,Windows.Foundation,ContentType=WindowsRuntime]
$asTask=([System.WindowsRuntimeSystemExtensions].GetMethods()|Where-Object{$_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'})[0]
function Await($op,$type){$t=$asTask.MakeGenericMethod($type).Invoke($null,@($op));$t.Wait()|Out-Null;$t.Result}
function OcrOne($path){
$file=Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync($path)) ([Windows.Storage.StorageFile])
$stream=Await ($file.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
$dec=Await ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
$bmp=Await ($dec.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
$res=Await ($eng.RecognizeAsync($bmp)) ([Windows.Media.Ocr.OcrResult])
return (($res.Lines|ForEach-Object{$_.Text}) -join "`n")
}
$eng=[Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
$path=(Resolve-Path $Image).Path
$utf8=New-Object Text.UTF8Encoding $false
if(Test-Path $path -PathType Container){
  foreach($f in Get-ChildItem $path -Filter *.png){
    $o=[IO.Path]::ChangeExtension($f.FullName,'.txt')
    if(-not (Test-Path $o)){[IO.File]::WriteAllText($o,(OcrOne $f.FullName),$utf8)}
  }
}else{
  $text=OcrOne $path
  if($Out){[IO.File]::WriteAllText($Out,$text,$utf8)}else{$text}
}
