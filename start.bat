@echo off
setlocal
cd /d "%~dp0"
echo Starting Cirrus Weather Studio...
echo Keep this window open while using the website.
echo.
where py >nul 2>nul
if errorlevel 1 goto try_python
py -3 -c "import sys" >nul 2>nul
if errorlevel 1 goto try_python
py -3 server.py
goto finished

:try_python
where python >nul 2>nul
if errorlevel 1 goto no_python
python -c "import sys; assert sys.version_info.major == 3" >nul 2>nul
if errorlevel 1 goto no_python
python server.py
goto finished

:no_python
echo Python 3 was not found. Install Python 3 from python.org,
echo or open the separate Cirrus-weather.html file for the standalone view.
goto finished

:finished
echo.
pause
