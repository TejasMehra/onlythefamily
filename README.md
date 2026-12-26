[![Last Ride. A face claws through the red doors of an elevator tangled in thorns.](screenshots/title.jpg)](https://tejasmehra.github.io/onlythefamily/)

<p align="center"><a href="https://tejasmehra.github.io/onlythefamily/"><strong>Play Last Ride</strong></a>　†　Chicago, 03:16 AM　†　Headphones on</p>

> The elevator stopped on nine. Somebody down the hall is calling your name.  
> You hold the button to answer. Now something else knows where you are.

Eight stops. Eleven people trying to get home. Four flashes in a full camera. Get everyone to the ground floor before the crawler pries the doors apart.

**Contains blood, sudden scares, flashing light and camera shake.**

## I. The call

![A runner reaches the elevator as the crawler closes in behind him.](screenshots/pursuit.jpg)

Hold **W** or **CALL** to guide a runner. The longer you call, the faster the crawler comes. Release to slow it down. If the runner is already at the sill, they’ll make the last few steps on their own.

Click or tap the crawler’s **face** to drive it back. Every rescue restores a flash. The first point-blank hit at each stop refunds the shot while someone is still running.

## II. The waterline

![A visitor tilts her head above the flooded hallway. The water beneath her is empty.](screenshots/waterline.jpg)

The first time the hallway goes quiet, take as long as you need. Look down before you decide.

<details>
<summary>How to tell who belongs in the lift</summary>

Scars mean nothing. A human face reflects in the water. Choose **LET IN** or press **W**.

A crooked neck above empty water gives away an impostor. Choose **REJECT** or press **Space**. The real runner gets a second chance and you get a flash back.

Reject a human and the doors close on everyone left at that stop. Admit a demon and the ride ends. After floor eight, watch the countdown.

</details>

## III. The last inch

<img src="screenshots/doors.jpg" alt="The crawler pressing its face against the jammed doors" width="49%"> <img src="screenshots/retry.jpg" alt="It got in. The player can ride again." width="49%">

Press **Space** or **CLOSE** when the crew is inside. If a hand catches the door, hit it three times. Watch the gap recoil with each strike.

Close within 1.15 seconds of the last rescue to build a streak. Every third quick close gives back a flash. **Daily descent** gives everyone the same run until midnight UTC. Best scores stay in your browser.

## Behind the doors

<img align="right" src="screenshots/phone.jpg" width="155" alt="The portrait title screen on a phone">

The title screen pairs a thorned blackletter print with a crimson elevator sleeve. **Vespers** is the original instrumental heard in the lift. The crawler’s jaw, spine, hands and gait animate in Three.js. The eleven survivor rigs come from [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) under the [MIT license](public/Rocketbox-LICENSE.txt).

### Run locally

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Press **Escape** to pause.

<br clear="right">

### Test and publish

- `npm test` checks rescues, impostors, collision response and door recoil.
- `node campaign.mjs` plays a daily run with touch controls in Chrome.
- `node portraits.mjs` captures the staged game scenes on this page and checks the retry button.
- `npm run release` tests and builds the game, refreshes `docs/` and creates a local ZIP. GitHub Pages serves `docs/` from `main`.
- `node live.mjs` checks desktop and mobile play on the published site.
