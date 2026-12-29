# AllenTV

One screen for the services you already pay for.

Pick Netflix, Disney+, Hulu, Max, Prime Video, Apple TV+, Peacock, Paramount+, and Crunchyroll. Those titles sit on one shelf. Play opens that title on the service. AllenTV does not play the video, and it never sees your password.

## Tell your agent this

Paste this to Grok, Claude, ChatGPT, or any other agent that can use a computer in your house:

```text
Put https://github.com/MasterBeak/allentv on my TV.
Follow README.md and do every step in order.
You must run on a computer on the same Wi-Fi as the TV.
Do not ask me for a streaming password. Do not type one.
Do not stop when the repo is cloned. Stop when the TV shows AllenTV.
```

The screen-by-screen rules are in [OVERVIEW.md](OVERVIEW.md). Read that file too. If the two files disagree, follow this README for the commands and OVERVIEW.md for what the TV should show.

## Where this can run

You need a terminal on a computer that is on the same Wi-Fi as the TV. A phone chat with no access to that computer cannot see the TV. Say that, and stop.

Turn the computer's VPN off. The TV must not be on a guest network. Guest networks block this.

This is not a native app install. You open AllenTV in the TV's browser. LG and Samsung both work. LG can open the page directly. Samsung sometimes opens a blank browser, and then the address has to be typed.

## Steps

Do these in order. Stop when a step fails. Do not change the code. Do not open a pull request. Do not deploy the site somewhere else.

### 1. Get the room ready

Tell the person, before you run anything:

```text
Turn the TV on. Use the same Wi-Fi as this computer, not guest Wi-Fi. Stay nearby. The TV will ask you to press Allow once.
```

### 2. Use Node.js 22

`node -v` must print v22. If it does not, install Node.js 22 from [nodejs.org](https://nodejs.org/en/download) and open a new terminal. Do not continue on another version.

### 3. Get the code

```bash
git clone https://github.com/MasterBeak/allentv.git
cd allentv
```

If `allentv` is already there, `cd` into it and run `git pull`. Then:

```bash
npm install
```

`npm install` must exit 0. Ignore a `payload/` folder. It is not part of setup.

### 4. Start AllenTV and leave it running

```bash
npm run dev
```

Run that in the background or in its own terminal. Do not close it. Do not run the next command in front of it.

Wait until this succeeds:

```bash
curl -sf -o /dev/null --max-time 5 http://127.0.0.1:8080/
```

The server must stay on `0.0.0.0:8080`. Do not bind it to localhost only. Do not pick another port. If port 8080 is already AllenTV, use the one that is running. If port 8080 is some other program, stop that program and start again.

On Windows, if a firewall window appears, allow Node on private networks.

### 5. Open it on the TV

From the same folder, in a second terminal:

```bash
npm run open-on-tv
```

The TV shows **Allow** once. Tell the person to press it. The approval is saved in `.allentv/tv-keys.json`. Do not delete that folder. Do not commit it.

| Exit | What it means | What you do |
| --- | --- | --- |
| 0 | The page was sent to the TV | Look at the TV. Go to step 6. |
| 2 | AllenTV is not running | Go back to step 4. |
| 3 | No TV answered | TV on, same Wi-Fi, VPN off, not guest. Run it again. If it still fails, use the backup address below. |
| 4 | More than one TV | Read the list to the person. Ask which room. Run `npm run open-on-tv -- --ip 192.168.x.x` for that TV only. Do not guess. |
| 5 | The TV refused, or the page did not open | Press Allow, then run it again. If Samsung shows a blank browser, type the address the script prints. |

`npm run open-on-tv -- --list` only prints the TVs it found.

Backup address, only if the script cannot open the TV. Find this computer's Wi-Fi address:

```bash
# macOS
ipconfig getifaddr en0

# Linux
hostname -I

# Windows
ipconfig
```

Use the address that starts with `192.168.` or `10.` On the TV, open the browser and type:

```text
http://192.168.x.x:8080
```

Never tell the TV to open `localhost` or `127.0.0.1`. If the TV cannot connect, allow inbound TCP 8080 on this computer. Do not turn the firewall off.

### 6. Finish the first night on the TV

You cannot press the TV remote. Say this, and do not add steps:

```text
On the TV:
1. Choose your services.
2. Turn on only what you already pay for. Continue.
3. For each one, press I'm signed in. If that page asks you to log in, press Open, sign in there, come back, and press I'm signed in. Do not tell me the password.
4. Choose Family or After dark.
```

A login saved in the Netflix, Disney+, or Paramount app does not sign the TV browser in. **I'm signed in** is for the browser. If Play later asks them to sign in, they do that once in the browser.

You are done when the TV shows the shelf and `npm run dev` is still running. Cloning the repo is not done.

### 7. Leave the computer on

Sleep, a closed laptop, or a stopped terminal takes the shelf down. Say that.

Next time, from this same folder:

```bash
npm run dev
npm run open-on-tv
```

The TV should not ask for Allow again. The choices they made stay in that TV browser.

## What a night looks like

1. Choose your services.
2. Press **I'm signed in** for each one. Open a service only if its page asks for a login.
3. Pick Family or After dark.
4. Press Play. It opens that title's page on the service.

Arrow keys move. Enter selects. Back returns to the previous setup step.

Your choices stay in that browser. Clearing site data starts the first night over.
