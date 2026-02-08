# fix-winget.ps1
# winget(Windows Package Manager)이 인식되지 않는 문제를 해결하는 스크립트
# 관리자 권한으로 PowerShell에서 실행하세요:
#   powershell -ExecutionPolicy Bypass -File fix-winget.ps1

Write-Host "=== winget 복구 스크립트 ===" -ForegroundColor Cyan
Write-Host ""

# 1단계: winget이 이미 설치되어 있는지 확인
$wingetPath = Get-Command winget -ErrorAction SilentlyContinue
if ($wingetPath) {
    Write-Host "[OK] winget이 이미 설치되어 있습니다: $($wingetPath.Source)" -ForegroundColor Green
    winget --version
    exit 0
}

Write-Host "[!] winget을 찾을 수 없습니다. 복구를 시작합니다..." -ForegroundColor Yellow
Write-Host ""

# 2단계: App Installer 패키지가 있는지 확인
$appInstaller = Get-AppxPackage -Name "Microsoft.DesktopAppInstaller" -ErrorAction SilentlyContinue
if ($appInstaller) {
    Write-Host "[i] App Installer가 설치되어 있지만 PATH에 등록되지 않았습니다." -ForegroundColor Yellow
    Write-Host "    재등록을 시도합니다..." -ForegroundColor Yellow
    Add-AppxPackage -RegisterByFamilyName -MainPackage "Microsoft.DesktopAppInstaller_8wekyb3d8bbwe" -ErrorAction SilentlyContinue

    # PATH에 수동 추가 시도
    $wingetDir = "$env:LOCALAPPDATA\Microsoft\WindowsApps"
    if ($env:PATH -notlike "*$wingetDir*") {
        $env:PATH += ";$wingetDir"
        [Environment]::SetEnvironmentVariable("PATH", $env:PATH, [EnvironmentVariableTarget]::User)
        Write-Host "[+] PATH에 WindowsApps 경로를 추가했습니다." -ForegroundColor Green
    }

    # 다시 확인
    $wingetCheck = Get-Command winget -ErrorAction SilentlyContinue
    if ($wingetCheck) {
        Write-Host "[OK] winget이 복구되었습니다!" -ForegroundColor Green
        winget --version
        exit 0
    }
}

# 3단계: Microsoft Store에서 App Installer 설치 시도
Write-Host "[i] App Installer를 다운로드하여 설치합니다..." -ForegroundColor Yellow

$downloadUrl = "https://aka.ms/getwinget"
$downloadPath = "$env:TEMP\Microsoft.DesktopAppInstaller.msixbundle"

try {
    Write-Host "    다운로드 중..." -ForegroundColor Gray
    Invoke-WebRequest -Uri $downloadUrl -OutFile $downloadPath -UseBasicParsing
    Write-Host "    설치 중..." -ForegroundColor Gray
    Add-AppxPackage -Path $downloadPath
    Write-Host "[OK] App Installer 설치 완료!" -ForegroundColor Green
} catch {
    Write-Host "[X] 자동 설치에 실패했습니다." -ForegroundColor Red
    Write-Host ""
    Write-Host "수동 설치 방법:" -ForegroundColor Cyan
    Write-Host "  1. Microsoft Store를 열고 '앱 설치 관리자'를 검색하여 설치/업데이트" -ForegroundColor White
    Write-Host "  2. 또는 다음 링크에서 직접 다운로드:" -ForegroundColor White
    Write-Host "     https://aka.ms/getwinget" -ForegroundColor Blue
    Write-Host ""
    Write-Host "설치 후 새 명령 프롬프트 또는 PowerShell 창을 열고 winget을 다시 실행하세요." -ForegroundColor Yellow
    exit 1
}

# 최종 확인
Write-Host ""
Write-Host "새 PowerShell 창을 열고 다음 명령을 실행하세요:" -ForegroundColor Cyan
Write-Host "  winget --version" -ForegroundColor White
Write-Host ""
Write-Host "만약 여전히 작동하지 않으면 PC를 재시작해 보세요." -ForegroundColor Yellow
