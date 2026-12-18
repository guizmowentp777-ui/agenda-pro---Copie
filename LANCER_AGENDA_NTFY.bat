@echo off
chcp 65001 >nul
title Mon Agenda Pro - Serveur Alertes Telephone (ntfy)
cd /d "%~dp0"
echo ==================================================================
echo   DEMARRAGE DE L'AGENDA ET DU SERVEUR D'ALARMES TELEPHONE (NTFY)
echo ==================================================================
echo.
echo Ouverture automatique de l'agenda sur http://localhost:3456 ...
start "" "http://localhost:3456"
node ntfy-server.js
pause
