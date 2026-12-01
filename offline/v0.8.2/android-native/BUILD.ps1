[CmdletBinding()]
param(
  [ValidateSet('build','connected','preview','diagnose')][string]$Mode='build',
  [switch]$AllowModifiedSource
)
$ErrorActionPreference='Stop'
$Kit=Split-Path -Parent $MyInvocation.MyCommand.Path
$Project=Join-Path $Kit 'PROJECT'
$Output=Join-Path $Kit 'APK-OUTPUT'
$BuildLog=Join-Path $Output 'BUILD-LOG.txt'
$TestLog=Join-Path $Output 'TEST-LOG.txt'
$Package='app.cigario.atelier.dev'
$WrapperSha='2db75c40782f5e8ba1fc278a5574bab070adccb2d21ca5a6e5ed840888448046'
New-Item -ItemType Directory -Force -Path $Output | Out-Null
$stamp=(Get-Date).ToString('yyyy-MM-dd HH:mm:ss')
Set-Content -LiteralPath $BuildLog -Encoding UTF8 -Value @("CIGARIO ATELIER 0.8.8 - WINDOWS BUILD", "Started: $stamp", "Mode: $Mode", "Working directory: $Kit", '')
Set-Content -LiteralPath $TestLog -Encoding UTF8 -Value @("CIGARIO ATELIER 0.8.8 - SOURCE / DEVICE TESTS", "Started: $stamp", '')
function Note([string]$line){ Write-Host $line; Add-Content -LiteralPath $BuildLog -Value $line }
function TestNote([string]$line){ Write-Host $line; Add-Content -LiteralPath $TestLog -Value $line }
function Fail([string]$why){ throw $why }
function FindSDK {
  $candidates=@($env:ANDROID_HOME,$env:ANDROID_SDK_ROOT,(Join-Path $env:LOCALAPPDATA 'Android\Sdk'))
  foreach($item in $candidates){
    if($item -and (Test-Path (Join-Path $item 'platforms\android-35\android.jar'))){ return $item }
  }
  return $null
}
function ConfirmSource {
  $manifestPath=Join-Path $Kit 'source-manifest.json'
  if(!(Test-Path $manifestPath)){ Fail 'source-manifest.json missing. Extract complete ZIP again.' }
  $manifest=Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json
  $archive=Join-Path $Kit 'source.zip'
  if(!(Test-Path $archive)){ Fail 'source.zip missing. Extract complete ZIP again.' }
  $actual=(Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash.ToLowerInvariant()
  if($actual -ne $manifest.sourceZipSha256){ Fail 'source.zip hash mismatch. Do not build from a corrupted package.' }
  if(!(Test-Path $Project)){
    Note 'Expanding pristine source.zip to PROJECT...'
    Expand-Archive -LiteralPath $archive -DestinationPath $Project -Force
  }
  $bad=New-Object System.Collections.Generic.List[string]
  foreach($f in $manifest.files){
    $path=Join-Path $Project ($f.path -replace '/', '\')
    if(!(Test-Path -LiteralPath $path)){ $bad.Add('missing '+$f.path); continue }
    $sha=(Get-FileHash -LiteralPath $path -Algorithm SHA256).Hash.ToLowerInvariant()
    if($sha -ne $f.sha256){$bad.Add('modified '+$f.path)}
  }
  if($bad.Count -gt 0){
    if(!$AllowModifiedSource){ Fail ("Source integrity failed: " + ($bad -join ', ') + '. Use -AllowModifiedSource only when intentionally editing.') }
    Note ('WARNING: Developer override - ' + ($bad -join ', '))
  }else{ Note ('PASS: '+$manifest.files.Count+' source files verified against manifest; source.zip verified.') }
}
function FindJava {
  if($env:JAVA_HOME){$j=Join-Path $env:JAVA_HOME 'bin\java.exe';if(Test-Path $j){return $j}}
  $jbr='C:\Program Files\Android\Android Studio\jbr\bin\java.exe'
  if(Test-Path $jbr){$env:JAVA_HOME=Split-Path -Parent (Split-Path -Parent $jbr);return $jbr}
  $cmd=Get-Command java.exe -ErrorAction SilentlyContinue
  if($cmd){return $cmd.Source}
  Fail 'Java not found. Install Android Studio and JDK 17+.'
}
function RunNodeTests {
  $node=Get-Command node.exe -ErrorAction SilentlyContinue
  if(!$node){ TestNote 'SKIPPED: Node.js unavailable. Gradle build may still work; JS tests are not certified.'; return }
  $web=Join-Path $Project 'app\src\main\assets\web'
  $paths=@('app.js','themes\engine.js','integration\contract.js','integration\client.js','experience\display-preferences.js','experience\portable-vault.js','experience\humidor-3d.js','experience\grand-studio.js','experience\grand-live.js','experience\cigar-boxes.js','experience\interior-first-person.js','experience\interior-ui.js')
  foreach($file in $paths){
    & $node.Source --check (Join-Path $web $file) 2>&1 | ForEach-Object { TestNote "NODE: $_" }
    if($LASTEXITCODE -ne 0){ Fail "JavaScript parse failed: $file" }
  }
  foreach($file in @('android\test_offline_logic.cjs','qa\test_backend_contract.cjs','qa\test_portable_v081.cjs')){
    $result=& $node.Source (Join-Path $web $file) 2>&1
    foreach($line in $result){TestNote "NODE: $line"}
    if($LASTEXITCODE -ne 0){ Fail "Regression test failed: $file" }
  }
  foreach($test in @('test_grand_v082.cjs','test_grand_vault_v082.cjs','test_wood_finishes_v082.cjs','test_live_v083.cjs','test_display_optin_v083.cjs','test_gallery_v084.cjs','test_collection_v085.cjs','test_first_person_v086.cjs','test_immersive_v087.cjs','test_vault_world_v088.cjs')){
    $result=& $node.Source (Join-Path $Project ('qa\'+$test)) 2>&1
    foreach($line in $result){TestNote "NODE: $line"}
    if($LASTEXITCODE -ne 0){ Fail "Grand Studio regression failed: $test" }
  }
  $result=& $node.Source (Join-Path $Project 'tools\asset-gate.cjs') --self-test 2>&1
  foreach($line in $result){TestNote "NODE: $line"}
  if($LASTEXITCODE -ne 0){ Fail 'Grand Studio asset-gate self-test failed' }
  TestNote 'PASS: Offline inventory, backend-contract and portable-vault Node.js regression suites'
}
function EnsureWrapper {
  $jar=Join-Path $Project 'gradle\wrapper\gradle-wrapper.jar'
  # Gradle publishes the wrapper JAR's checksum, but the .jar URL under
  # services.gradle.org/distributions/ returns HTTP 404. The verified JAR is
  # committed to the official gradle/gradle GitHub repository at tag v8.11.1.
  # See https://gradle.org/release-checksums/.
  if(Test-Path -LiteralPath $jar){
    $actual=(Get-FileHash -LiteralPath $jar -Algorithm SHA256).Hash.ToLowerInvariant()
    if($actual -eq $WrapperSha){
      Note 'PASS: Existing Gradle 8.11.1 wrapper checksum verified.'
      return
    }
    $quarantine=$jar+'.invalid-'+(Get-Date).ToString('yyyyMMddHHmmss')
    Move-Item -LiteralPath $jar -Destination $quarantine -Force
    Note ('WARNING: Unverified existing wrapper moved aside safely: '+$quarantine)
  }
  $urls=@(
    'https://raw.githubusercontent.com/gradle/gradle/v8.11.1/gradle/wrapper/gradle-wrapper.jar',
    'https://github.com/gradle/gradle/raw/refs/tags/v8.11.1/gradle/wrapper/gradle-wrapper.jar'
  )
  $temp=$jar+'.download'
  $errors=New-Object System.Collections.Generic.List[string]
  foreach($url in $urls){
    try {
      if(Test-Path -LiteralPath $temp){ Remove-Item -LiteralPath $temp -Force }
      Note ('Fetching Gradle wrapper from official Gradle GitHub v8.11.1 source...')
      Invoke-WebRequest -Uri $url -OutFile $temp -UseBasicParsing -TimeoutSec 90 -MaximumRedirection 8
      if(!(Test-Path -LiteralPath $temp)){ throw 'Download returned no file.' }
      $actual=(Get-FileHash -LiteralPath $temp -Algorithm SHA256).Hash.ToLowerInvariant()
      if($actual -ne $WrapperSha){
        throw ('SHA256 checksum mismatch (expected '+$WrapperSha+', received '+$actual+').')
      }
      Move-Item -LiteralPath $temp -Destination $jar -Force
      Note 'PASS: Official Gradle wrapper SHA256 verified.'
      return
    } catch {
      $errors.Add(($_.Exception.Message))
      Note ('Wrapper source unavailable; trying next verified official URL: '+$_.Exception.Message)
    } finally {
      if(Test-Path -LiteralPath $temp){ Remove-Item -LiteralPath $temp -Force -ErrorAction SilentlyContinue }
    }
  }
  Fail ('Unable to retrieve verified Gradle wrapper JAR from official Gradle GitHub sources. Check internet/GitHub access, or copy a SHA256-matching Gradle wrapper JAR from another verified project into PROJECT\gradle\wrapper. Expected: '+$WrapperSha+'. Details: '+($errors -join ' | '))
}
function AndroidBuild {
  $java=FindJava
  Note ('Java: '+$java)
  $sdk=FindSDK
  if(!$sdk){ Fail 'Android SDK API 35 not found. In Android Studio > SDK Manager install Android SDK Platform 35, Build-Tools 35.0.0, and Platform-Tools.' }
  $env:ANDROID_HOME=$sdk;$env:ANDROID_SDK_ROOT=$sdk
  Note ('Android SDK: '+$sdk)
  EnsureWrapper
  $wrapper=Join-Path $Project 'gradlew.bat'
  $stdout=Join-Path $Output 'GRADLE-STDOUT.txt'
  $stderr=Join-Path $Output 'GRADLE-STDERR.txt'
  Note 'Compiling using the official Android Gradle Plugin 8.9.2 / Gradle 8.11.1 toolchain...'
  $gradleArgs='/d /s /c ""'+$wrapper+'" --no-daemon --stacktrace :app:assembleDebug"'
  $proc=Start-Process -FilePath 'cmd.exe' -WorkingDirectory $Project -ArgumentList $gradleArgs -Wait -PassThru -NoNewWindow -RedirectStandardOutput $stdout -RedirectStandardError $stderr
  Get-Content -LiteralPath $stdout | Add-Content -LiteralPath $BuildLog
  Get-Content -LiteralPath $stderr | Add-Content -LiteralPath $BuildLog
  if($proc.ExitCode -ne 0){ Fail "Gradle failed with exit code $($proc.ExitCode). Inspect $BuildLog" }
  $apk=Join-Path $Project 'app\build\outputs\apk\debug\app-debug.apk'
  if(!(Test-Path $apk)){ Fail 'Gradle reported success but app-debug.apk is missing.' }
  $dest=Join-Path $Output 'Cigario-Atelier-0.8.8-88-debug.apk'
  Copy-Item -LiteralPath $apk -Destination $dest -Force
  $sha=(Get-FileHash -LiteralPath $dest -Algorithm SHA256).Hash.ToLowerInvariant()
  Note ('APK: '+$dest)
  Note ('APK SHA256: '+$sha)
  Note 'PASS: Android Gradle assembleDebug succeeded.'
  return $dest
}
function ConnectedTest([string]$apk) {
  $sdk=$env:ANDROID_HOME
  $adb=Join-Path $sdk 'platform-tools\adb.exe'
  if(!(Test-Path $adb)){ Fail 'adb.exe not found. Install Android SDK Platform Tools.' }
  $devices=& $adb devices
  foreach($line in $devices){TestNote "ADB: $line"}
  $serials=@($devices | Where-Object {$_ -match '^[^\s]+\s+device$'})
  if($serials.Count -ne 1){ Fail "Connect exactly one Android device with USB debugging enabled. Detected: $($serials.Count). APK has still been built and retained." }
  $model=& $adb shell getprop ro.product.model
  TestNote ('Device: '+$model)
  $api=& $adb shell getprop ro.build.version.sdk
  TestNote ('Android API: '+$api)
  $install=& $adb install -r $apk 2>&1
  foreach($line in $install){TestNote "INSTALL: $line"}
  if($LASTEXITCODE -ne 0){ Fail 'ADB install failed. Check TEST-LOG.txt. Prior experimental APK is a different app ID.' }
  $launch=& $adb shell am start -n "$Package/.MainActivity" 2>&1
  foreach($line in $launch){TestNote "LAUNCH: $line"}
  if($LASTEXITCODE -ne 0){ Fail 'ADB launch failed. Check TEST-LOG.txt.' }
  Start-Sleep -Seconds 2
  $pidLine=& $adb shell pidof $Package
  if(!$pidLine){ Start-Sleep -Seconds 3; $pidLine=& $adb shell pidof $Package }
  $errors=& $adb logcat -d -t 400 -s 'AndroidRuntime:E' 'CigarioAtelier:E' 'chromium:E' 2>&1
  Set-Content -LiteralPath (Join-Path $Output 'DEVICE-LOGCAT.txt') -Value $errors -Encoding UTF8
  TestNote 'Device logcat captured to DEVICE-LOGCAT.txt (last 400 tagged lines).'
  if(!$pidLine){Fail 'Android process exited after launch. Inspect DEVICE-LOGCAT.txt and TEST-LOG.txt.'}
  TestNote ('PASS: Android process observed: '+$pidLine)
  TestNote 'MANUAL CHECKS REQUIRED: all 4 themes, entry editing, stock movement, back navigation, offline relaunch, backup export.'
}
try {
  Note 'Cigario Atelier: official Android Studio build setup (not the experimental APK builder).'
  ConfirmSource
  if($Mode -eq 'diagnose'){
    Note ('Java: '+(FindJava));Note ('Android SDK API35: '+(FindSDK));Note ('Node.js: '+(Get-Command node.exe -ErrorAction SilentlyContinue));
    Note 'PASS: Package and available toolchain inspected.';exit 0
  }
  RunNodeTests
  if($Mode -eq 'preview'){Note 'PASS: Static preview tests complete. Android build not requested.';exit 0}
  $apk=AndroidBuild
  if($Mode -eq 'connected'){ConnectedTest $apk}
  Note 'COMPLETE. Review APK-OUTPUT/BUILD-LOG.txt and TEST-LOG.txt; manually confirm on device.'
  exit 0
}catch {
  $errorText='FAIL: '+$_.Exception.Message
  Write-Host $errorText -ForegroundColor Red
  Add-Content -LiteralPath $BuildLog -Value $errorText
  Add-Content -LiteralPath $TestLog -Value $errorText
  Write-Host 'Build logs preserved in APK-OUTPUT; share both logs and DEVICE-LOGCAT.txt if present.'
  exit 1
}