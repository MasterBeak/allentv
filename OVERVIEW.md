# AllenTV setup packet

Agents: this file is the setup contract. Clone the repo, install it, run it, and open it on the TV browser. Do not store streaming passwords. Do not type them. Do not skip the first night. Do not replace Play links with a search page when a title page exists in `src/data/watch-links.ts`.

People: the short version is in the README. The steps below are the same path, written so a person or an agent can finish it.

## Open it on the TV

The computer and the TV must be on the same Wi-Fi. Guest networks often block this. A chat agent that is not running on this computer cannot see the TV.

```bash
git clone https://github.com/MasterBeak/allentv.git
cd allentv
npm install
npm run dev
```

Leave that running. Then:

```bash
npm run open-on-tv
```

The script looks for an LG or Samsung TV. The TV shows Allow once. Someone in the room presses it. The script saves that approval in `.allentv/tv-keys.json` and opens AllenTV in the TV browser.

If more than one TV answers, it prints them and stops. Run:

```bash
npm run open-on-tv -- --ip 192.168.x.x
```

`npm run open-on-tv -- --list` only prints the TVs it found.

LG can open the page directly. Samsung sometimes only opens the browser. If the page is blank, type the address the script prints.

Then the family finishes the first night on the TV. Choose the services they pay for. Press **I'm signed in** for each one. A login already saved in the Netflix, Disney+, or Paramount app does not sign the TV browser in. If Play later asks them to sign in, they do that once in the browser. AllenTV never sees the password.

## What this is

AllenTV is a living-room guide. You sign in to the plans you already pay for. Those titles then show on one screen, in a layout that feels like a streaming home page. Nothing plays inside AllenTV. There is no autoplay.

It is a curated shelf, not a live copy of every title in your subscription. If a title is on the shelf, Play should open that show or movie on the service.

## First night

This is the part that has to feel clean. Do it on the TV, not on a laptop you will not watch from.

### 1. Welcome

You should see AllenTV, then:

```text
Sign in.
Watch on one screen.
```

Nine service marks sit on one line. One button: **Choose your services**.

The remote's focus ring should already be on that button. Press Enter.

### 2. The plans you pay for

Heading: **Which services do you already pay for?**

Under it: **We do not store passwords, and we cannot see your login.**

Turn on only the services this household pays for. A check means it is on. Continue stays off until at least one is on.

Arrow keys move between the cards. Down from Peacock reaches Crunchyroll. Enter toggles the focused card.

### 3. Sign in, one service at a time

Each service gets its own screen: **1 of 2**, **Sign in to Netflix**, and so on.

1. If this TV browser is already signed in, press **I'm signed in**.
2. If it is not, press **Open Netflix** (or whichever service is showing). Sign in on their site. Come back. Press **I'm signed in**.

AllenTV does not see the password. It only records that you said you are signed in, in this browser. A login in the service's own app does not sign this browser in.

Back (Escape, Backspace, or the TV back key) returns to the service list. It does not erase a service you already confirmed.

### 4. Who's watching

**Family** is PG-13 and under. **After dark** is the full shelf. Focus starts on Family. Press Enter.

You can add a person on this screen. Family shelf limits them to PG-13 and under. Full shelf does not.

### 5. The shelf

Home shows one hero and rows for the services you signed in to. Play opens that title's page on the service. My list is saved on this TV only. Switch profiles from the person button.

Done looks like this: the household can sit down later, pick a profile, and choose something without opening nine apps first.

## Install

Requirements: Node.js 22, npm, a computer that can stay on, and the TV on the same Wi-Fi. Guest networks often block this.

```bash
git clone https://github.com/MasterBeak/allentv.git
cd allentv
npm install
npm run dev
npm run open-on-tv
```

`npm run dev` stays running in its own terminal. `npm run open-on-tv` is the second command. Ignore a `payload/` folder if you see one. It is not part of setup.

The app listens on port 8080. If the script cannot open the TV, find the computer's address and type it into the TV browser:

```bash
# macOS
ipconfig getifaddr en0

# Linux
hostname -I
```

```text
http://192.168.x.x:8080
```

Leave the terminal running while you watch. `npm run dev` is the supported way to reach the TV. Do not bind the server to loopback only.

Poster images live in `public/media`. If a poster file is missing, the shelf still runs. Do not swap a Play link for a search URL when `src/data/watch-links.ts` has that title.

## On an LG or Samsung TV

1. Computer and TV on the same Wi-Fi.
2. `npm run dev`, then `npm run open-on-tv`.
3. Press Allow on the TV once.
4. Walk the first night in that browser. Press **I'm signed in** when the browser already has that account. Open the service only if it asks you to sign in.
5. To keep it handy: open the browser menu and add the page to the Home screen, or bookmark it. The menu name varies by model. Look for Add to Home, Pin, or Bookmarks.

The Magic Remote pointer works. The arrow pad works too. Enter selects. Back moves to the previous setup step, and later backs out of a title.

If the TV cannot connect: confirm it is not on a guest network, allow port 8080 through the computer firewall, and try the address again. Samsung may open the browser without the page. Type the address the script printed.

## Agent checklist

Run these in order. Stop if a check fails.

1. `node -v` prints v22.
2. `npm install` exits 0.
3. `npm run dev` answers `http://127.0.0.1:8080/` with the welcome screen on a fresh browser profile.
4. `npm run open-on-tv` finds the TV, or prints the address to type if it cannot. Stop and tell the person if the TV shows Allow and nobody is there to press it.
5. Welcome has one main button, **Choose your services**, and nine marks.
6. Continue on the service step does nothing until a service is selected.
7. On each sign-in screen, **I'm signed in** is the main button. **Open** is there if the browser is not signed in yet.
8. After the last confirm, Who's watching shows Family and After dark.
9. Choosing Family shows only the selected services, and only PG-13 and under.
10. A Play link uses `src/data/watch-links.ts` when that title has an entry. It must not be a search URL for those titles.
11. Leave `npm run dev` running. Do not ask for a streaming password.

Reset from the services screen with Start over, then Confirm reset, if you need a clean first night.

## Limits

- Passwords stay on Netflix, Disney+, and the rest. AllenTV cannot see them.
- The shelf is curated. It will not list everything in a subscription.
- Play leaves AllenTV and opens the service.
- Setup is stored in the browser under the key `allentv`.
- Nothing here grants a subscription you do not already pay for.
