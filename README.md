# Velnivra

**A live Maldivian lagoon for your new tab.** A dhoani crosses the water behind your clock and shortcuts. The same breeze moves the palms and sail, and the sky follows the sun and moon at your weather location.

[**Download Velnivra 2.5.0 for Chrome or Edge**](https://github.com/solah438-hub/Velnivra/raw/refs/heads/main/Velnivra.zip) · [Install](#install) · [Customize](#customize) · [Weather and sound](#weather-and-sound) · [Troubleshooting](#troubleshooting)

No account or build step is required. The first visit starts with a sea breeze, Google search and a few shortcuts. Extra widgets, audio and lightning are off by default.

## Install

### Chrome or Microsoft Edge

1. Download [Velnivra.zip](https://github.com/solah438-hub/Velnivra/raw/refs/heads/main/Velnivra.zip) and extract it into a permanent folder. On Windows, right-click the ZIP and select **Extract All**.
2. Enter `chrome://extensions` in Chrome or `edge://extensions` in Edge.
3. Enable **Developer mode** and choose **Load unpacked**.
4. Select the extracted folder containing `manifest.json` and `index.html` directly inside it. Keep this folder in place.
5. Open a regular new tab. If asked whether to keep the new-tab change, accept it.

Velnivra replaces regular new tabs. Startup, the Home button and private browsing are separate browser settings. You can also clone the repository and load the checkout directly.

### Standalone page

Open the extracted `index.html` in your browser. Bookmark it or use its local file address as a startup page. This copy has separate storage from the extension. Use **Backup & restore** to transfer your profiles.

## Customize

Open **Customize** in the bottom-right corner. Select **Personal**, **Work** or **Gaming** above the section list. Changes save automatically for that profile. New tabs open the most recently selected profile.

| Section | What you can change |
| --- | --- |
| **Dhoani Lagoon** | Weather, lighting, motion speed, pointer parallax, effects, dimming and blur |
| **Appearance** | Interface theme, day and night start times, installed fonts, clock size, text, tint, accent, opacity and glass blur |
| **Layout & widgets** | Clock format, shortcuts, search, branding, controls, weather, world clocks, calendar, daily tasks, notes and focus statistics |
| **Search & bookmarks** | Google, DuckDuckGo, Bing, Brave or YouTube, new-tab behavior, shortcuts and folders |
| **Weather & world clocks** | City, temperature units, scene weather and time zones |
| **Ambient sounds** | Weather sync, separate rain, waves, wind and thunder levels, mute and optional lightning |
| **Backup & restore** | Export or replace all three profiles using a JSON file |

### Arrange your homepage

- Enable the cards you want under **Layout & widgets**. On desktop, choose **Arrange widgets**, drag the clock, search bar, shortcuts or cards, then choose **Done arranging**. **Reset layout** restores automatic placement.
- Below 950 pixels wide or 600 pixels tall, cards stack automatically. Your desktop positions are preserved. On narrow screens, scroll the section names horizontally.
- Choose **Add** under the search bar to save a site. Use the same folder name on multiple entries to group them. Right-click a shortcut to edit it, or drag entries in **Search & bookmarks** to reorder them.
- Set a daily task goal and focus duration in **Layout & widgets**. The focus timer uses a saved deadline. Completed sessions appear in the seven-day statistics when the profile is open or next loaded. Calendar events and notes stay local.

### Quick controls

| Control | Action |
| --- | --- |
| Speaker beside the pause button | Mute all layers and cancel pending thunder. Unmute to restore the mix. |
| Pause / play | Stop or resume scene motion. Use the speaker separately for sound. |
| `/` | Focus search when the page has keyboard focus. |
| `M` | Toggle wallpaper-only mode. |
| `Escape` or double-click | Return from wallpaper-only mode. |

## Weather and sound

**Manual weather.** In **Customize → Dhoani Lagoon → Weather**, select Calm, Sea breeze, Windy, Overcast, Mist, Light rain, Rain, Heavy rain, Storm rain or Cyclone. The forecast card continues to report the selected city's weather.

**Follow a city.** Open **Weather & world clocks**, search for a city and select the correct result. Set **Scene weather** to **Follow weather widget**. You can hide the forecast card afterward. When visible, Velnivra checks for updated forecast data about every 30 minutes. It falls back to Sea breeze if current data is unavailable.

Wind and gusts influence trunk movement, fronds, the sail and surface chop. Swells lift and pitch the hull, foam forms along the waterline and spray rises at the bow. Wave conditions are a visual estimate from wind, not a marine forecast. Cyclone is a manual simulation only.

### Sun, moon and twilight

1. In **Customize → Weather & world clocks**, choose a city. Selecting a city turns on **Automatic** lighting. Until you select one, the sky uses Malé, Maldives.
2. Under **Dhoani Lagoon**, check the location and the current altitude and azimuth of each body. Altitude is measured from the horizon. Azimuth is measured clockwise from north. The sky follows the city even with the forecast card hidden or manual weather selected.
3. Keep **Automatic** for local sunrise, sunset and moonrise. Original, Day and Night are fixed previews. On upgrade, the former Original default switches to Automatic. The day and night times in **Appearance** control the scheduled interface theme separately.

The browser computes the apparent positions from the current instant and saved coordinates every five seconds. The clock still shows device time. The scene gradually changes color through twilight, moving the reflections along the water and dimming them under clouds. A daytime moon is possible, and some nights have no moon above the horizon.

The panorama compresses a full horizon into the screen. The sun and moon are enlarged for visibility. The lunar surface uses an orbital color map and elevation data with changing illumination, tilt and libration. Sky calculations work offline after a location is saved.

**Sound.** Open **Ambient sounds** and enable **Sync sounds with weather**. Adjust the rain, waves and wind sliders to set their maximum levels. With sync off, play individual layers manually. Audio is synthesized locally and requires interaction with the page. Hidden tabs fade out. **Stop all sounds** stops playback and switches off weather audio and thunder.

**Storms.** Enable **Lightning flashes** and **Delayed thunder** independently. Both are optional. In Storm rain, Cyclone or a live thunderstorm, each simulated strike has a distance. Thunder follows roughly 2–8 seconds later, with more distant strikes sounding softer. **Test thunder** previews the sound immediately. Leave lightning disabled if you prefer to avoid flashes.

## Update or uninstall

1. Before updating, open **Backup & restore → Export JSON**. Store the file privately. It contains all three profiles, including notes, tasks, events, location choices and focus history.
2. Extract the new ZIP over the existing extension folder. Keep the same folder path to preserve the unpacked extension identity.
3. Open your browser's extensions page, click **Reload** on Velnivra, and open a new tab.
4. To restore a backup, choose **Import JSON**, select the file and confirm replacement of all three profiles.

To disable Velnivra, switch it off on the extensions page. Export your data before removing it. Uninstalling or clearing browser data can erase local settings.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Missing manifest | Extract the ZIP first. Select the folder containing the manifest, one level deeper if necessary. |
| The original new tab still opens | Confirm Velnivra is enabled, accept the browser prompt and check for another new-tab extension. |
| Only the lagoon is visible | Double-click the page or press Escape. |
| No audio | Click inside the page, unmute the speaker and check browser tab audio. Rain is silent in dry conditions when synced. |
| No motion | Resume with the bottom-left control. Reduced motion is respected on first use. |
| City search or forecast fails | Check connectivity to Open-Meteo and try the city again. Manual weather works offline. |
| Shortcuts do not respond | Click the page first if the browser address bar has focus. |

## Privacy and credits

Settings use browser local storage. No analytics, remote executable code or account sign-in are included. Submitted searches and bookmarks open their selected destinations. City searches and forecast requests send the city query or selected coordinates to [Open-Meteo](https://open-meteo.com/en/docs). The extension requests no additional Chrome permissions.

- Original SVG and canvas artwork with pre-rendered palm layers. See `island.js` for the drawing source and `island-assets.js` for the bundled layers.
- [simplex-noise.js](https://github.com/jwagner/simplex-noise.js) and [Lucide](https://github.com/lucide-icons/lucide) are bundled with their license notices in `assets/`.
- Design references include [Bonjourr](https://github.com/victrme/Bonjourr), [Mue](https://github.com/mue/mue), [Maldives Traveller](https://maldivestraveller.mv/en/travelguide/mldives-culture), the [FAO coconut palm description](https://ecocrop.apps.fao.org/ecocrop/srv/en/cropView?id=744) and [a Maldives palm photograph](https://unsplash.com/photos/green-and-brown-plant-during-daytime-jD7S2U_UzqE).

- [Astronomy Engine](https://github.com/cosinekitty/astronomy) 2.1.19 by Don Cross (MIT, license in assets/astronomy.js) supplies solar and lunar positions.
- Lunar color and elevation maps from the [NASA Scientific Visualization Studio CGI Moon Kit](https://svs.gsfc.nasa.gov/4720/), Ernie Wright, NASA/GSFC, Arizona State University and MIT. The LROC and LOLA maps are bundled in assets/lunar-maps.js so the same renderer works on standalone local pages and new tabs.

