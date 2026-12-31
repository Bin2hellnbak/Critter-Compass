param(
 [string]$Destination=(Join-Path $PSScriptRoot 'local'),
 [string]$JavaHome=$env:JAVA_HOME,
 [string]$SdkTools=(Join-Path $env:ANDROID_HOME 'build-tools/35.0.0')
)
$ErrorActionPreference='Stop'
$apk=Join-Path $Destination 'CritterCompass.apk'
$signature=& "$JavaHome/bin/java.exe" -jar "$SdkTools/lib/apksigner.jar" verify --print-certs "$apk"
if ($LASTEXITCODE -ne 0 -or !($signature -match 'certificate SHA-256 digest: 4f5e12390b3f1cbe82239db6c7978c50d2316d9a8d7ec397bf74939befce5069')) {
    throw 'The signing certificate differs from the original CritterCompass installation.'
}
$badging=& "$SdkTools/aapt2.exe" dump badging "$apk"
[xml]$xml=Get-Content -Raw -LiteralPath (Join-Path $PSScriptRoot 'AndroidManifest.xml')
$code=[int]$xml.manifest.versionCode
$name=$xml.manifest.versionName
if ($LASTEXITCODE -ne 0 -or !$badging[0].Contains("name='app.crittercompass' versionCode='$code' versionName='$name'")) { throw 'Package or version mismatch.' }
$dir=Join-Path $PSScriptRoot 'release'
New-Item -ItemType Directory -Path $dir -Force | Out-Null
$notes=(Get-Content -LiteralPath (Join-Path $PSScriptRoot 'NOTES.md') -Raw -Encoding utf8).Trim()
$meta=[ordered]@{ code=$code; tag="v$name"; notes=$notes; sha=(Get-FileHash -LiteralPath $apk -Algorithm SHA256).Hash.ToLowerInvariant(); size=(Get-Item -LiteralPath $apk).Length }
Copy-Item -LiteralPath $apk -Destination (Join-Path $dir 'CritterCompass.apk') -Force
[IO.File]::WriteAllText((Join-Path $dir 'update.json'),($meta | ConvertTo-Json)+"`n",[Text.UTF8Encoding]::new($false))
Write-Output "Prepared CritterCompass v$name for release."
