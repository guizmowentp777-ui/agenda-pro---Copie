@echo off
chcp 65001 >nul
title Installation de Life OS • Bugatti Chiron Edition

echo =========================================================================
echo    ⚡ INSTALLATION DE LIFE OS SUR VOTRE PC (BUGATTI CHIRON EDITION)
echo =========================================================================
echo.
echo [1/3] Détection du chemin local de l'application...
set APP_PATH=%~dp000_TABLEAU_DE_BORD.html
set SCRIPT_DIR=%~dp0

echo Chemin detecte : "%APP_PATH%"
echo.
echo [2/3] Creation du raccourci sur votre Bureau Windows...

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$desktop = [Environment]::GetFolderPath('Desktop'); " ^
  "if (-not (Test-Path $desktop)) { $desktop = [System.IO.Path]::Combine($env:USERPROFILE, 'Desktop'); } " ^
  "if (-not (Test-Path $desktop)) { $desktop = [System.IO.Path]::Combine($env:USERPROFILE, 'OneDrive\Desktop'); } " ^
  "$ws = New-Object -ComObject WScript.Shell; " ^
  "$s = $ws.CreateShortcut([System.IO.Path]::Combine($desktop, 'Life OS - Bugatti Chiron.lnk')); " ^
  "$msedge = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'; " ^
  "$chrome = 'C:\Program Files\Google\Chrome\Application\chrome.exe'; " ^
  "if (Test-Path $msedge) { $s.TargetPath = $msedge; $s.Arguments = '--app=\"' + '%APP_PATH%' + '\"'; } " ^
  "elseif (Test-Path $chrome) { $s.TargetPath = $chrome; $s.Arguments = '--app=\"' + '%APP_PATH%' + '\"'; } " ^
  "else { $s.TargetPath = '%APP_PATH%'; } " ^
  "$s.WorkingDirectory = '%SCRIPT_DIR%'; " ^
  "$s.Description = 'Life OS - Tableau de Bord Bugatti Chiron'; " ^
  "$s.Save(); " ^
  "Write-Host '✓ Raccourci cree sur le Bureau avec succes !' -ForegroundColor Green;"

echo.
echo [3/3] Lancement de Life OS en mode application de bureau...
echo.

if exist "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" (
    start "" "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --app="file:///%APP_PATH%"
) else if exist "C:\Program Files\Google\Chrome\Application\chrome.exe" (
    start "" "C:\Program Files\Google\Chrome\Application\chrome.exe" --app="file:///%APP_PATH%"
) else (
    start "" "%APP_PATH%"
)

echo =========================================================================
echo  ✓ INSTALLATION TERMINEE AVEC SUCCES !
echo  Vous pouvez desormais lancer Life OS a tout moment depuis :
echo  - Le raccourci "Life OS - Bugatti Chiron" sur votre Bureau
echo  - Le fichier "LANCER_LIFE_OS.bat" dans ce dossier
echo =========================================================================
timeout /t 4 >nul
exit
