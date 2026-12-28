# AllenTV setup packet

Agents: this file is the setup contract. Clone the repo, install it, run it, and open it on the TV browser. Do not store streaming passwords. Do not skip the first night. Do not replace Play links with a search page when a title page exists in `src/data/watch-links.ts`.

People: the short version is in the README. The steps below are the same path, written so a person or an agent can finish it.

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

1. Press **Open Netflix** (or whichever service is showing). The service login opens in a new tab. Sign in there.
2. Come back to AllenTV. **I'm signed in** is now the main button.
3. Press it. The next service appears.

AllenTV does not see your password. It only records that you said you are signed in, in this browser.

If the TV reloads after you open a service, you should land back on that same sign-in screen with **I'm signed in** waiting. You should not have to pick your services again.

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
node scripts/restore.mjs
npm install
npm run dev
```

`node scripts/restore.mjs` unpacks the app from `payload/`. Run it once, before `npm install`. If `payload/` is already gone, the source is restored and you can skip that step.

The app listens on port 8080. Find the computer's address and open it on the TV:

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

Posters ship inside the restore archive. If a poster is missing after restore, the file was not in `public/media`. Do not invent a new one.

## On an LG TV

1. Computer and TV on the same Wi-Fi.
2. Open the TV web browser.
3. Type the computer address above.
4. Walk the first night in that browser. Sign in to each service there. A phone login does not sign the TV in.
5. To keep it handy: open the browser menu and add the page to the Home screen, or bookmark it. The menu name varies by webOS version. Look for Add to Home, Pin, or Bookmarks.

The Magic Remote pointer works. The arrow pad works too. Enter selects. Back moves to the previous setup step, and later backs out of a title.

If the TV cannot connect: confirm it is not on a guest network, allow port 8080 through the computer firewall, and try the address again.

## Agent checklist

Run these in order. Stop if a check fails.

1. `node -v` prints v22.
2. `npm install` exits 0.
3. `npm run dev` answers `http://127.0.0.1:8080/` with the welcome screen on a fresh browser profile.
4. Welcome has one main button, **Choose your services**, and nine marks.
5. Continue on the service step does nothing until a service is selected.
6. After Open is pressed, **I'm signed in** appears. Reloading keeps that screen.
7. After the last confirm, Who's watching shows Family and After dark.
8. Choosing Family shows only the selected services, and only PG-13 and under.
9. A Play link uses `src/data/watch-links.ts` when that title has an entry. It must not be a search URL for those titles.
10. Tell the person the TV address and that sign-in has to happen on the TV.

Reset from the services screen with Start over, then Confirm reset, if you need a clean first night.

## Limits

- Passwords stay on Netflix, Disney+, and the rest. AllenTV cannot see them.
- The shelf is curated. It will not list everything in a subscription.
- Play leaves AllenTV and opens the service.
- Setup is stored in the browser under the key `allentv`.
- Nothing here grants a subscription you do not already pay for.
