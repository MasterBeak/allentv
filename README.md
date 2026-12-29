# AllenTV

One screen for the services you already pay for.

Pick Netflix, Disney+, Hulu, Max, Prime Video, Apple TV+, Peacock, Paramount+, and Crunchyroll. Sign in on each site. Then movies and shows from those plans sit on the same shelf. Play opens that title on the service. AllenTV does not play the video, and it never sees your password.

The first night is the product. Read [OVERVIEW.md](OVERVIEW.md) before you change setup, and follow it if you are an agent putting this on a TV.

## Quick start

You need Node.js 22. The computer and the TV stay on the same Wi-Fi.

```bash
git clone https://github.com/MasterBeak/allentv.git
cd allentv
npm install
npm run dev
```

Leave that running. In a second terminal:

```bash
npm run open-on-tv
```

The script finds an LG or Samsung TV and opens AllenTV in the TV browser. The TV shows Allow once. Someone in the room presses it.

If the script cannot find the TV, open this address in the TV browser:

```text
http://<computer-ip>:8080
```

Sign in inside the TV browser. A login in the Netflix or Disney+ app does not carry into the browser. If the browser is already signed in, press **I'm signed in**.

## What a night looks like

1. Choose your services.
2. Open each one, sign in there, then come back and confirm.
3. Pick Family or After dark.
4. Press Play. It opens the title page on that service.

Arrow keys move. Enter selects. Back returns to the previous setup step.

Your choices stay in that browser. Clearing site data starts the first night over.
