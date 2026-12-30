# Death Battalion

Team arena shooter. Use Start-Crossdock.bat for the alternate arena.

## Play on the same Wi-Fi

Install Python 3.11 or newer. From this directory run the following commands.

```sh
python -m pip install -r requirements.txt
python server.py
```

Open http://127.0.0.1:8082 on the host computer. Other players can use the computer's local network address with port 8082. Use a trusted network.

## Network safety

Use this on a trusted local network only. Game traffic is unencrypted. Do not forward the game port to the internet. Keep signing keys, room codes and local settings out of version control.
