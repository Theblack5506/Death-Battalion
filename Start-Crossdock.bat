@echo off
cd /d "%~dp0"
python -c "import aiohttp" || python -m pip install aiohttp
python server.py --crossdock
pause
