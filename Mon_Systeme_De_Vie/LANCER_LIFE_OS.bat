@echo off
chcp 65001 >nul
title Lancement de Life OS • Bugatti Chiron Edition

set APP_PATH=%~dp000_TABLEAU_DE_BORD.html

if exist "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" (
    start "" "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --app="file:///%APP_PATH%"
) else if exist "C:\Program Files\Google\Chrome\Application\chrome.exe" (
    start "" "C:\Program Files\Google\Chrome\Application\chrome.exe" --app="file:///%APP_PATH%"
) else (
    start "" "%APP_PATH%"
)

exit
