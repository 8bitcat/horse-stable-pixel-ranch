@echo off
rem Horse Stable: Pixel Ranch: ljudkedjan fristående (överlever att Claude-sessionen slutar).
rem   tools\ljud\hc_start.cmd gpu:<nr>   (ställ dig först i kön: jobb.mjs ny --ko gpu ...)
rem jobb.mjs kor väntar på turen i kön, skickar hjärtslag, har stoppvakt och tar bort raden när kedjan är klar.
rem Efter grafikkortet: hc_valj.py auto (val, kodning till spel\audio\, manifest, README, kontroll), utan grafikkort,
rem och sedan hc_commit.sh (committar bara spel/audio).
set MT=%~dp0
set MT=%MT:~0,-1%
set MTS=%MT:\=/%
cd /d D:\GamesProjects\ai-ljud
set PYTHONIOENCODING=utf-8
set LOGG=%MT%\ut\kedja.log
if not exist %MT%\ut mkdir %MT%\ut
for /f "tokens=2 delims=:" %%a in ("%1") do set MT_KO_NR=%%a
echo %date% %time% hc_start.cmd %1 (rad %MT_KO_NR%) >> %LOGG%
"C:\Program Files\nodejs\node.exe" D:\GamesProjects\kontrolltorn\app\jobb\jobb.mjs kor %1 --utan-heavy --agare "horse-stable-pixel-ranch" --vakta %MT%\ut -- "C:\Program Files\Git\bin\bash.exe" "%MTS%/hc_kedja.sh" >> %LOGG% 2>&1
set RC=%errorlevel%
echo %date% %time% kor slut, kod %RC% >> %LOGG%
if not "%RC%"=="0" goto slut
D:\GamesProjects\ai-ljud\venv-ace\Scripts\python.exe -u %MT%\hc_valj.py auto > %MT%\ut\valj.log 2>&1
echo %date% %time% VALJ KLAR, kod %errorlevel% >> %LOGG%
"C:\Program Files\Git\bin\bash.exe" "%MTS%/hc_commit.sh" >> %LOGG% 2>&1
:slut
echo %date% %time% hc_start.cmd SLUT >> %LOGG%
