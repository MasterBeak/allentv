# AllenTV setup packet

Agents: the commands are in [README.md](README.md). Do those steps in order. This file is the rest of the contract: what the TV should show, and what you must not change.

People: tell your agent the paragraph at the top of the README. You do not need to run the commands yourself.

## Rules you do not break

- Run on a computer on the same Wi-Fi as the TV. A chat with no access to that computer cannot see the TV. Say so and stop.
- Do not store streaming passwords. Do not type them. Do not ask for them.
- Do not skip the first night. Say the four steps in the README. You cannot press the TV remote.
- Do not change the code while putting this on a TV. Do not open a pull request. Do not deploy it somewhere else and call that the TV.
- Do not replace a Play link with a search page when that title exists in `src/data/watch-links.ts`.
- Do not bind the server to loopback only. `npm run dev` listens on `0.0.0.0:8080`. Leave it running.
- Do not delete `.allentv/tv-keys.json`. That is the TV's saved Allow. Do not commit that folder.
- Ignore a `payload/` folder. It is not part of setup.

## What this is

AllenTV is a living-room guide. The services you already pay for show on one screen. Nothing plays inside AllenTV. There is no autoplay.

It is a curated shelf, not a live copy of every title in a subscription. Play opens that show or movie on the service, in the TV browser. It does not hand the title to the Netflix app.

A login already saved in the Netflix, Disney+, or Paramount app does not sign the TV browser in. If the browser is already signed in, **I'm signed in** is enough. If Play asks, sign in once in the browser.

Services on the shelf: Netflix, Disney+, Hulu, Max, Prime Video, Apple TV+, Peacock, Paramount+, and Crunchyroll.

## First night

This happens on the TV, after `npm run open-on-tv` has put the page on the screen. Do it on the TV, not on a laptop you will not watch from.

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

1. If this TV browser is already signed in, press **I'm signed in**. That is the main button.
2. If it is not, press **Open Netflix** (or whichever service is showing). Sign in on their site. Come back. Press **I'm signed in**.

AllenTV does not see the password. It only records that you said you are signed in, in this browser.

Back (Escape, Backspace, or the TV back key) returns to the service list. It does not erase a service you already confirmed.

### 4. Who's watching

**Family** is PG-13 and under. **After dark** is the full shelf. Focus starts on Family. Press Enter.

You can add a person on this screen. Family shelf limits them to PG-13 and under. Full shelf does not.

### 5. The shelf

Home shows one hero and rows for the services you signed in to. Play opens that title's page on the service. My list is saved on this TV only. Switch profiles from the person button.

Done looks like this: the household can sit down later, pick a profile, and choose something without opening nine apps first.

The computer has to stay awake and `npm run dev` has to stay running. Sleep or a closed laptop takes the shelf down.

## If the script cannot open the TV

Same Wi-Fi, VPN off, TV on, not a guest network. Then run `npm run open-on-tv` again.

If more than one TV answers, ask which room. Run `npm run open-on-tv -- --ip` with that address. Do not guess.

If it still cannot open the page, type `http://<this-computer>:8080` into the TV browser. Never use `localhost`. Allow inbound TCP 8080 if the TV cannot connect. Do not turn the whole firewall off.

Samsung may open the browser and not the page. Type the address. LG should open the page after Allow.

To keep it handy: in the TV browser menu, add the page to the home screen or bookmark it. The menu name varies. Look for Add to Home, Pin, or Bookmarks.

The pointer works. The arrow pad works. Enter selects. Back moves to the previous setup step, and later backs out of a title.

## Checklist

Run these in order. Stop if a check fails.

1. You have a terminal on a computer on the same Wi-Fi as the TV. If you do not, stop.
2. `node -v` prints v22.
3. `npm install` exits 0.
4. `npm run dev` is still running, and `http://127.0.0.1:8080/` answers.
5. `npm run open-on-tv` exits 0, or the person typed the backup address and the TV shows AllenTV. If the TV is waiting on Allow, wait. Do not continue until someone presses it.
6. You said the four first-night steps from the README. You did not ask for a password.
7. Welcome has one main button, **Choose your services**, and nine marks.
8. Continue on the service step does nothing until a service is selected.
9. On each sign-in screen, **I'm signed in** is the main button. **Open** is there if the browser is not signed in yet.
10. After the last confirm, Who's watching shows Family and After dark.
11. Choosing Family shows only the selected services, and only PG-13 and under.
12. A Play link uses `src/data/watch-links.ts` when that title has an entry. It must not be a search URL for those titles.

Reset from the services screen with Start over, then Confirm reset, if you need a clean first night.

## Limits

- Passwords stay on Netflix, Disney+, and the rest. AllenTV cannot see them.
- The shelf is curated. It will not list everything in a subscription.
- Play leaves AllenTV and opens the service in the browser.
- Setup is stored in that TV browser under the key `allentv`.
- Nothing here grants a subscription you do not already pay for.
- The shelf is only there while this computer is on and `npm run dev` is running.
