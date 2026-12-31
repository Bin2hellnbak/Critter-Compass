param(
 [string]$JavaHome=$env:JAVA_HOME,
 [string]$SdkTools=(Join-Path $env:ANDROID_HOME 'build-tools/35.0.0'),
 [string]$AndroidJar=(Join-Path $env:ANDROID_HOME 'platforms/android-35/android.jar'),
 [string]$Destination=(Join-Path $PSScriptRoot 'local')
)
$ErrorActionPreference='Stop'
function Confirm-Result([string]$step) { if ($LASTEXITCODE -ne 0) { throw "$step failed ($LASTEXITCODE)" } }
$base=$PSScriptRoot
$bin=Join-Path $JavaHome 'bin'
$build=Join-Path $Destination 'intermediate'
$classes=Join-Path $build ('classes-'+[guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Force $Destination,$build,$classes | Out-Null
$inputs=(Get-ChildItem -Path "$base/src/app/crittercompass/*.java").FullName
& "$bin/javac.exe" -encoding UTF-8 --release 8 -classpath "$AndroidJar" -d "$classes" $inputs
Confirm-Result 'Java compilation'
& "$bin/jar.exe" cf "$build/classes.jar" -C "$classes" .
Confirm-Result 'Class packaging'
& "$bin/java.exe" -cp "$SdkTools/lib/d8.jar" com.android.tools.r8.D8 --release --min-api 29 --lib "$AndroidJar" --output "$build" "$build/classes.jar"
Confirm-Result 'Dex compilation'
& "$SdkTools/aapt2.exe" compile --dir "$base/res" -o "$build/resources.zip"
Confirm-Result 'Resources'
& "$SdkTools/aapt2.exe" link -o "$build/base.apk" --manifest "$base/AndroidManifest.xml" -I "$AndroidJar" -A "$base/assets" "$build/resources.zip"
Confirm-Result 'Resource link'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip=[System.IO.Compression.ZipFile]::Open("$build/base.apk",[System.IO.Compression.ZipArchiveMode]::Update)
try {[System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,"$build/classes.dex",'classes.dex') | Out-Null}
finally {$zip.Dispose()}
& "$SdkTools/zipalign.exe" -f -p 4 "$build/base.apk" "$build/aligned.apk"
Confirm-Result 'ZIP alignment'
$key=Join-Path $Destination 'compass.p12'
$passFile=Join-Path $Destination 'key-pass.txt'
if (!(Test-Path -LiteralPath $key)) {
 $bits=New-Object byte[] 32
 $rng=[System.Security.Cryptography.RandomNumberGenerator]::Create()
 $rng.GetBytes($bits)
 $rng.Dispose()
 [System.IO.File]::WriteAllText($passFile,[Convert]::ToBase64String($bits))
 & "$bin/keytool.exe" -genkeypair -storetype PKCS12 -keystore $key -storepass:file $passFile -alias crittercompass -keyalg RSA -keysize 3072 -validity 10000 -dname 'CN=Critter Compass'
 Confirm-Result 'Creating local testing identity'
}
$out=Join-Path $Destination 'CritterCompass.apk'
& "$bin/java.exe" -jar "$SdkTools/lib/apksigner.jar" sign --ks "$key" --ks-pass "file:$passFile" --ks-key-alias crittercompass --v4-signing-enabled false --out $out "$build/aligned.apk"
Confirm-Result 'APK sign'
& "$bin/java.exe" -jar "$SdkTools/lib/apksigner.jar" verify --verbose --print-certs $out
Confirm-Result 'Signature check'
& "$SdkTools/zipalign.exe" -c -p 4 $out
Confirm-Result 'Alignment check'
Get-Item $out | Select-Object FullName,Length
