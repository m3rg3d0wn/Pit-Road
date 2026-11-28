# Pit Road — Illustrated NASCAR Dashboard Card & Race Lights

[![HACS Custom](https://img.shields.io/badge/HACS-Custom-41BDF5.svg?style=flat-square)](https://hacs.xyz/)
[![GitHub Release](https://img.shields.io/github/v/release/m3rg3d0wn/Pit-Road?style=flat-square&color=FFD400)](https://github.com/m3rg3d0wn/Pit-Road/releases)
[![Downloads](https://img.shields.io/github/downloads/m3rg3d0wn/Pit-Road/total?style=flat-square&color=007AC2)](https://github.com/m3rg3d0wn/Pit-Road/releases)
[![Support me on Ko-fi](https://img.shields.io/badge/Ko--fi-Support%20me-FF5E5B?style=flat-square&logo=ko-fi&logoColor=white)](https://ko-fi.com/M3rg3d0wn)

An illustrated, real-time **NASCAR Cup Series, Xfinity Series, and Craftsman Truck Series** dashboard card for Home Assistant — the NASCAR sibling to [Pit Wall (F1)](https://github.com/m3rg3d0wn/Pit-Wall) — complete with Next Gen stock cars, flashing Pace Car cautions, elevated Starter Flagstand, Stage & Playoff Cutline tracking, built-in **Demo Mode**, a customizable **Race-Week Spoiler Shield**, and a 1-click **Race & Caution Lights Automation Blueprint**.

![Pit Road Live Race View](pit-road-live.png)

### Caution + Pace Car & Settings Drawer

| Caution Flag + Pace Car + TV Backlight | Demo Mode, Live Delay & Spoiler Shield Drawer |
| :---: | :---: |
| ![Pit Road Caution](pit-road-caution.png) | ![Pit Road Settings Drawer](pit-road-settings-drawer.png) |

---

## Highlights

- **Illustrated Floodlit Speedway Scene (100% Pure SVG)**
  - Day, dusk, and night sky automatically driven by `sun.sun` with stadium floodlights.
  - **Next Gen NASCAR Stock Cars** with Goodyear Eagle yellow tyre sidewalls, forward-tilted door numbers, window nets, and rear spoilers.
  - **Pace Car** with flashing amber/white roof strobes deployed on track during `YELLOW` cautions, plus flashing SAFER barrier caution beacons.
  - **Elevated Starter Flagstand** waving live **Green**, **Caution (Yellow)**, **Red**, **White (Final Lap)**, and **Checkered** flags (+ victory confetti!).
  - **Scoring Pylon Tower**, **Scrolling LED Fascia Ticker**, and **Pit Signboard**.
- **Multi-Series Support (Cup, Xfinity & Craftsman Truck)**
  - Configure one or multiple series in [nascar-sensor](https://github.com/m3rg3d0wn/nascar-sensor).
  - When multiple series are installed, **Pit Road** automatically shows compact **`Cup` / `Xfinity` / `Truck`** switcher pills in the card header (or pin separate cards per series).
- **Stage Racing & Playoff Cutline**
  - Live Stage 1 / Stage 2 / Final tracker, Lap progress bar, Cautions & Lead Changes counters, plus a **Playoff Cutline** divider (`Top 16` Cup / `Top 12` Xfinity / `Top 10` Truck) and **Drivers / Makes** toggle.
- **Built-in Demo Mode (Test Anytime!)**
  - Open **Shield & delay** right on the card to toggle **Demo Mode** and switch between `Auto Cycle`, `Green`, `Caution`, `Red`, `White`, and `Checkered` — perfect for testing your TV Backlight / Race Lights during the offseason.
- **Customizable Race-Week Spoiler Shield**
  - Hide race results, standings, and live sessions for **6h–7d** (default **48h**) with per-category scope toggles (`Practice`, `Quali`, `Race`, `Standings`) and 1-tap `Reveal now` / `Re-hide`.
- **Live TV Broadcast Delay**
  - Step live telemetry delay (`0–300s`) straight from the drawer so caution lights never fire ahead of your TV stream.

---

## Prerequisites & Live Data Capture Options

Install the companion **[NASCAR Sensor (`nascar-sensor`)](https://github.com/m3rg3d0wn/nascar-sensor)** HACS integration first (**zero API keys required**):

1. In Home Assistant, open **HACS → Integrations → ⋮ → Custom repositories**.
2. Add `https://github.com/m3rg3d0wn/nascar-sensor` as category **Integration** and install it.
3. Restart Home Assistant, then go to **Settings → Devices & Services → Add Integration → NASCAR Sensor**.
4. Pick your series (**Cup**, **Xfinity**, and/or **Craftsman Truck**) and choose your preferred **Live Feed Data Source**:
   - **Auto *(Recommended)*:** Official `cf.nascar.com` (~1s live flags, stages, cautions & gaps) with automatic fallback to ESPN's public NASCAR API.
   - **Official NASCAR Live Feed (`cf.nascar.com`):** Direct official NASCAR live telemetry and cacher endpoints.
   - **ESPN Public NASCAR API (`site.api.espn.com`):** Public alternative for schedules, standings, and live race status if `cf.nascar.com` is blocked on your network.
   - **Custom JSON Feed / Proxy URL:** Point to any self-hosted `live-feed.json`-compatible proxy, local replay server, or `pynascar` / `rNascar23` relay.

---

## Installing Pit Road Card via HACS

1. Open **HACS → Frontend → ⋮ → Custom repositories**.
2. Add `https://github.com/m3rg3d0wn/Pit-Road` as category **Dashboard** (or **Lovelace**).
3. Click **Download** on **Pit Road Card (NASCAR)** and reload your browser.

---

## Card Configuration

### Minimal YAML (Zero Boilerplate)

```yaml
type: custom:pit-road-card
series: cup   # cup | xfinity | truck
```

*(Recommended: place on a **Panel (1 card)** dashboard view for the full-width widescreen speedway layout!)*

### Full Configuration Example (with TV Backlight Pill & Custom Spoiler Shield)

```yaml
type: custom:pit-road-card
series: cup                 # Default series: cup, xfinity, or truck
series_switcher: auto       # auto (shows tabs if >1 series installed), true, or false
sun_entity: sun.sun         # Drives day / dusk / night speedway lighting
spoiler_shield: true        # Enable Race-Week Spoiler Shield by default
spoiler_delay_hours: 48     # Hours after checkered flag before auto-reveal (1-168)
spoiler_scope:
  practice: false
  quali: true
  race: true
  standings: true
lights:
  entity: light.tv_backlight            # Your RGB light / HyperHDR / WLED entity
  toggle: input_boolean.nascar_lights   # Optional master On/Off toggle in drawer
  label: TV Backlight                   # Custom pill label
```

---

## Companion Automation Blueprint: NASCAR Race & Caution Lights

Sync any RGB light, **WLED** strip, **Philips Hue**, **Govee**, or **HyperHDR / Hyperion** TV backlight to live NASCAR flags and lead changes:

[![Open your Home Assistant instance and show the blueprint import dialog with a specific blueprint pre-filled.](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2Fm3rg3d0wn%2FPit-Road%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fpit-road-race-lights.yaml)

| Race Event | Light Behavior |
|---|---|
| **Caution (`YELLOW`)** | Solid Yellow (`#FFD200`) until the caution clears |
| **Red Flag (`RED`)** | Solid Red (`#FF0000`) until resumed |
| **White Flag (`WHITE` — Final Lap!)** | Solid Bright White (`#FFFFFF`) |
| **Green Flag (`GREEN`)** | 5-second Green flash → returns to TV capture or previous light state |
| **Lead Change (under Green)** | 5-second flash in the **new leader's car color** → returns to normal |
| **Checkered Flag (`CHECKERED`)** | 3s White → 20s **Winner's car color** celebration → returns to normal |

- **HyperHDR / Hyperion TV Backlight users:** set *Return-to-Normal Behavior* to **Resume TV capture effect** (`USB Capture`) and *Solid Color Effect Name* to `Solid`.
- **WLED / Hue / Govee / RGB users:** leave *Return-to-Normal Behavior* on **Restore previous light state** (snapshots via `scene.create`).
- **Test right now:** open **Shield & delay** on your Pit Road card, flip **Demo Mode** on, and tap **Caution**, **Red**, **White**, **Green**, or **Checkered**!

---

## Complete Home Assistant Motorsport Suite

Love race-day dashboards & synced TV backlights? Check out the full trilogy:

| Series | Dashboard Card & Race Lights Blueprint | Sensor Integration |
| --- | --- | --- |
| **Formula 1** | [**Pit Wall (F1)**](https://github.com/m3rg3d0wn/Pit-Wall) | [`Nicxe/f1_sensor`](https://github.com/Nicxe/f1_sensor) |
| **NASCAR (Cup / Xfinity / Truck)** | [**Pit Road (NASCAR)**](https://github.com/m3rg3d0wn/Pit-Road) | [**`nascar-sensor`**](https://github.com/m3rg3d0wn/nascar-sensor) *(no API key)* |
| **IndyCar (NTT INDYCAR & INDY NXT)** | [**Pit Lane (IndyCar)**](https://github.com/m3rg3d0wn/Pit-Lane) | [**`indycar-sensor`**](https://github.com/m3rg3d0wn/indycar-sensor) *(no API key)* |

---

## Support

If you enjoy **Pit Road** or **Pit Wall**, consider buying me a coffee on Ko-fi:

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/M3rg3d0wn)

## License

MIT — see [LICENSE](LICENSE).
## Disclaimer & Terms of Use

- **Unofficial Community Project:** This is a free, open-source, non-commercial hobbyist card and Blueprint for personal Home Assistant dashboards. It is **not** affiliated with, endorsed by, or sponsored by NASCAR, Goodyear, or ESPN. All artwork is original vector SVG; all trademarks, series names, team names, and driver names belong to their respective owners.
- **No Data Hosting or Redistribution:** Pit Road renders entities locally from your Home Assistant instance and does not fetch, host, proxy, or redistribute any live telemetry, audio, or video.
- **Third-Party Feed Terms:** Users are responsible for ensuring their chosen data provider (configured in `nascar-sensor`, a custom/licensed feed URL, or offline `Demo Mode`) complies with that provider's Terms of Use.
- **No Warranty:** Provided "as is" under the MIT License; third-party data sources may change or stop working without notice.
