@echo off
chcp 6501 >nul
title My Reality - Installation & Activation Ollama Local

echo =========================================================================
echo    MY REALITY - ASSISTANT IA LOCAL (INSTALLATION & ACTIVATION OLLAMA)
echo =========================================================================
echo.

echo [1/3] Configuration de l'acces local pour l'agenda (OLLAMA_ORIGINS=*)...
setx OLLAMA_ORIGINS "*" >nul 2>&1
set "OLLAMA_ORIGINS=*"
echo OK - Acces local autorise pour l'agenda.
echo.

echo [2/3] Verification d'Ollama sur cet ordinateur...
where ollama >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo Ollama n'est pas encore installe sur ce PC.
    echo Tentative d'installation automatique via Winget...
    where winget >nul 2>&1
    if %ERRORLEVEL% EQU 0 (
        winget install -e --id Ollama.Ollama --accept-source-agreements --accept-package-agreements
    ) else (
        echo Ouverture de la page officielle de telechargement d'Ollama...
        start "" "https://ollama.com/download"
        echo Installez Ollama puis relancez ce fichier !
        pause
        exit /b
    )
)

echo.
echo [3/3] Redemarrage d'Ollama avec l'acces local active...
taskkill /F /IM ollama.exe >nul 2>&1
taskkill /F /IM "ollama app.exe" >nul 2>&1
timeout /t 1 /nobreak >nul
start "" /B ollama serve >nul 2>&1
timeout /t 2 /nobreak >nul

echo.
echo Verification des modeles IA installes...
for /f "skip=1 tokens=1" %%M in ('ollama list 2^>nul') do set "HAS_MODEL=1"
if not defined HAS_MODEL (
    echo Aucun modele detecte. Telechargement du modele rapide et gratuit "llama3.2" (~2 Go)...
    echo (Vous pouvez annuler avec Ctrl+C ou installer d'autres modeles directement dans l'agenda.)
    ollama pull llama3.2
)

echo.
echo =========================================================================
echo   TERMINE ! Ollama est actif sur http://127.0.0.1:11434
echo   Revenez dans votre agenda My Reality et cliquez sur "Actualiser" !
echo =========================================================================
pause
