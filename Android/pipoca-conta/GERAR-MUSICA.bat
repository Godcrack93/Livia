@echo off
rem Mundo da Pipoca - gera a musica de fundo no ElevenLabs (cada rodada gasta credito e cria um arquivo novo em gravacao\musica).
rem   GERAR-MUSICA.bat              gera uma versao
rem   GERAR-MUSICA.bat --conferir   so confere o plano (nao gasta nada)
chcp 65001 >nul
cd /d "%~dp0"
node ferramentas\musica-gerar.mjs %*
echo.
pause
