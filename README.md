# Fluidd for the QIDI Max 4

This is Fluidd for the QIDI Max 4: current upstream [Fluidd](https://github.com/fluidd-core/fluidd) with QIDI's Max 4 additions and the QIDI Box, temperature, and screen features below. QIDI no longer updates the Fluidd 1.30.5 that ships with the Max 4. The `qidi` branch is kept rebased onto upstream releases.

**To install it,** use [Valve Oil](https://github.com/thelegendtubaguy/valve-oil). It serves this build alongside QIDI's Fluidd, which stays on the printer untouched, and uninstalling switches back to QIDI's. Your Fluidd settings, macros, and dashboard layout carry over. The footer of every page shows which one is in use: this build reads `fluidd: v` followed by its version, `-vo-`, and a commit ID.

**To report a problem,** open an issue on [Valve Oil](https://github.com/thelegendtubaguy/valve-oil/issues).

## QIDI Box card

The **QIDI Box** card shows every Box's slots and the external spool at once, and is hidden on printers without a Box.

![QIDI Box card showing two Boxes and the external spool, with the loaded slot's filament running through the hub to the nozzle](.github/images/qidi/fluidd-qidibox-card.png)

- **Slots:** each Box's spools in their filament color, with the slot label in the middle and the tools mapped to the slot above. An empty slot is a dashed ring, and a spool whose RFID is being read has a spinning amber ring. Filament close to the card's color, such as black on the dark theme, gets an outline. The dot on the Box's edge under each spool is its inlet sensor, filled when filament is at the inlet.
- **Box status:** humidity and temperature in each Box's header, plus the heater target while it's heating.
- **Filament path:** the hub, toolhead sensor, extruder, and nozzle sit below the Boxes. A line in the filament's color shows where it actually is: from the slot parked at the hub, and on to the nozzle for the loaded slot, whose center and tools are highlighted. The external spool goes straight to the toolhead, so filament at the toolhead is shown as the external spool's only while the hub is empty. Beside the path, the card names the loaded filament. With three or four Boxes the lower Boxes sit below the path, and on a phone the Boxes wrap underneath it.
- **Automatic reload:** when it's on, slots that can stand in for each other when one runs out share a reload letter (A, B, …) on their spools. These are Box slots with the same filament, vendor, and color. The selected slot also lists its backups.
- **Actions:** click a spool, then **Load**, **Unload**, or **Eject**, or use the RFID and pencil buttons at the top right of the slot's details to read its RFID tag or edit its filament. These are unavailable while printing or while the Box is busy. While **Use QIDI Box** is off, a Box slot has no **Load**, since the Box would feed its filament even with its tube taken off for the external spool. **Unload** and **Eject** still work. The external spool has **Load** while the toolhead is empty and the hub is clear. The nozzle heats, the card waits for you to push the filament into the toolhead, and the printer purges it at the chute. With [Valve Oil](https://github.com/thelegendtubaguy/valve-oil/blob/main/docs/qidi-box.md#unloading-and-ejecting-cold) installed, **Unload** and **Eject** don't heat the nozzle unless a print is paused.
- **Writing spool tags:** when its Valve Oil release has [spool tag writing](https://github.com/thelegendtubaguy/valve-oil/blob/main/docs/qidi-box.md#writing-spool-tags), the tag button beside the pencil writes a filament to the RFID tag on the selected slot's spool, so the Box sets the slot from the tag whenever the spool is loaded. Pick the vendor, filament, and up to four colors, starting from the slot's. On an empty slot the Box turns the spool until its tag comes past the reader; with filament fed, the dialog asks you to turn it by hand. It ends with the tag written and checked, or why not: no tag came past, another brand's data, a Bambu Lab tag, or a locked tag. It's unavailable while printing or while the Box is busy.
- **Cutting the filament:** with [Valve Oil](https://github.com/thelegendtubaguy/valve-oil/blob/main/docs/qidi-box.md#cutting-the-filament) installed, **Cut** cuts the filament at the toolhead without heating the nozzle, homing X and Y first if needed. It's unavailable while printing, paused, or while the Box is busy.
- **What the Box is doing:** while a load or unload runs, the card says what it's doing in words, such as *Heating nozzle to 240 °C for 1B*, *Cutting filament*, *Unloading 1A*, *Loading 1B*, or *Wiping nozzle*.
- **When a step fails:** QIDI pauses the load or unload, and the card shows which step failed, such as *Loading 1B failed*, with QIDI's error message and code, or Klipper's error when there's no code, such as a homing timeout, and any Box warnings. **Retry** runs the step again; **Stop** ends the load or unload.
- **Filament stuck between the hub and the toolhead:** when filament has passed the hub but not reached the toolhead and nothing is printing, the card selects the slot whose filament it is, and that slot's **Unload** pulls the filament back into the Box and **Eject** removes it, even while a failed load is paused. Other slots say to unload or eject that slot first. The slot is the one [Valve Oil](https://github.com/thelegendtubaguy/valve-oil) would pick: the slot recorded at the hub or the last-loaded slot while its inlet has filament, or else the only slot with filament. When that can't be told, every slot with filament offers **Unload** and **Eject**, and the console says why one is refused.
- **Moving a slot by hand:** with [Valve Oil](https://github.com/thelegendtubaguy/valve-oil/blob/main/docs/qidi-box.md#moving-a-slot-by-hand) installed, **In** and **Out** move the selected slot's filament 10 mm toward the toolhead or back toward the spool, whatever the sensors read. They're unavailable while printing, paused, or while the Box is busy.
- **Tool mapping:** the tools above each spool show which slot each tool loads. While the printer is idle, click a tool or **Tool mapping** at the top of the card to change it; while printing, clicking a tool selects its slot. **Default** restores T0 → 1A, T1 → 1B, and so on.
- **Tool buttons:** the Tool card lists only the tools mapped to a connected Box slot, each with its slot's filament color, and its tooltip names the slot and filament. The tool feeding the extruder has a bar along its bottom edge. QIDI defines `T0` through `T15` whatever Boxes are connected, but a tool mapped to the external spool or past the connected Boxes pauses the printer, so it gets no button. Without a Box, or with the Box turned off, there are no tool buttons.
- **Box settings:** QIDI's detection on startup, detection on insertion, and automatic reload switches, Valve Oil's [turn spools while heating](https://github.com/thelegendtubaguy/valve-oil/blob/main/docs/qidi-box.md#turning-spools-while-the-box-heats) switch when its Valve Oil release has it, and the Box's [load and unload motion](https://github.com/thelegendtubaguy/valve-oil/blob/main/docs/qidi-box.md#load-and-unload-speed).

### Filaments

On firmware `01.01.07.01`, slots show the filament, vendor, and color the printer is actually using, including brands such as Bambu, HATCHBOX, Overture, and Polymaker. The Vendor and Filament pickers match the touchscreen, colors are saved the same way as on the touchscreen, and the buttons send the commands `01.01.07.01` uses. A slot set with an older numeric ID shows QIDI PLA Basic, because that's how `01.01.07.01` treats it; pick the filament again to fix it. Older firmware uses QIDI's earlier filament list and commands.

The pickers read QIDI's filament list, which you can edit on the [Filaments page](#filaments-page). If Fluidd can't read the list, the card says so instead of offering **Edit**.

### Printing with the Box

While a Box is connected, starting any print opens the Box print dialog. Choose a loaded slot for each filament in the file. A file whose metadata doesn't say which filaments it uses lists every filament in its slicer project, and needs a slot for at least one. Slots are matched automatically by type and nearest color, and several filaments can use the same slot. Turn off **Use QIDI Box** to print from the external spool.

The print uses the mapping you chose, and a normal print end restores the default.

## Box heater

Set a Box's heater target from the `Heater Box1`/`Heater Box2` rows in the temperature panel. The highest target allowed is the lowest Box temperature limit among the filaments loaded in that Box; an empty Box allows up to 65 °C, the Box's advertised maximum. If a loaded filament shouldn't be heated in the Box, the field is locked, though a Box that's already heating can still be set to `0`.

## Filaments page

On firmware `01.01.07.01`, the **Filaments** page in the sidebar edits QIDI's filament list: the vendors and filaments the touchscreen and the Box card offer. It appears once [Valve Oil](https://github.com/thelegendtubaguy/valve-oil/blob/main/docs/qidi-box.md#editing-qidis-filament-list) has linked the list into Fluidd's configuration files.

- **Add** or **Duplicate** creates a filament with a vendor, name, type, nozzle temperatures, Box heating limit, chamber temperature, and whether it's a support material. It takes its drying and other settings from the filament it duplicates, or else from Generic's filament of the same type, and gets the next free ID.
- **Edit** changes the same fields of any filament. Its ID stays as it is, because slots refer to filaments by ID.
- Each change is saved to the printer straight away. Klipper and the touchscreen use it once they restart; **Restart Klipper and touchscreen** restarts both, and is unavailable while printing or paused.
- Firmware updates replace the list. **Export** downloads it; after updating, **Import** that file and choose what to put back. Filaments missing from the list start selected; ones that differ from it don't, as the difference may be QIDI's update. A filament whose ID another filament now uses can't be imported.

Only the 0.4 mm nozzle list, `filament-0.4.json`, is edited, as it's the one Klipper and the touchscreen read.

## Printer screen card

The **Printer screen** card shows the printer's touchscreen live, so you can check or use it from another room.

![Printer screen card showing the touchscreen's home page](.github/images/qidi/fluidd-printer-screen-view-only.png)

- **It starts collapsed,** and the printer does no screen work until you expand it. It stops when you collapse it, leave the dashboard, or switch to another tab.
- **It opens view only:** clicking or tapping the image does nothing on the printer.
- **To control the printer,** choose **View only** in the card's header and confirm. Clicks, taps, and drags on the image then press the real touchscreen, including during a print. Collapsing the card turns control back off.
- **Full screen** fills your browser or phone screen with it.

![Confirmation shown before Fluidd can press the touchscreen](.github/images/qidi/fluidd-printer-screen-control-confirm.png)

Only devices that can already use Fluidd can see the screen. Existing dashboards get the card at the bottom of the first column; drag it wherever you like in layout mode. If the printer's screen service isn't installed, the card says the screen is unavailable.

## Klipper health charts

With [Valve Oil](https://github.com/thelegendtubaguy/valve-oil/blob/main/docs/fixes.md#klipper-slowing-down-during-long-box-prints) installed, the **System Utilization** card on the System page adds two figures:

- **Klipper Main Thread**, under Klipper Load: how busy the thread that keeps up with Klipper's endstops, heaters, and motion is. Klipper Load counts all of Klipper's threads. A main thread near 100% leaves Box moves open to `Communication timeout during homing`.
- **Klipper Timers**: how many timers Klipper is running. It stays around 60; a count that keeps climbing slows Klipper down.

Like the other charts, they show the last 10 minutes from when the page was opened.

## Bed soak card

With [Valve Oil](https://github.com/thelegendtubaguy/valve-oil/blob/main/docs/tools.md#bed-soak-test) installed, the Tune page has a **Bed soak** card under Bed mesh. The test measures one mesh with the heaters off, then heats the bed and, optionally, the chamber and keeps measuring meshes. It shows how long the bed and chamber take to reach temperature, and how long the bed keeps moving after that. All times count from when the heaters turned on.

- **Bed soak tab:** choose the bed and chamber temperatures, or pick one of your temperature **Presets**, the mesh size (5 × 5, 7 × 7, or 9 × 9), whether to stop once the bed stops moving, a time limit of up to 240 minutes, and whether the heaters stay on afterwards. The card warns when the bed or chamber is still warm, as the first mesh won't be cold, and **Start** waits until nothing else is running. The chamber temperature is hidden on printers without a chamber heater.
- **While it runs:** four milestones (bed at temperature, chamber at temperature, bed stopped moving, ready to print), what the test is doing, and charts of the temperatures, the bed's height and shape change since the cold mesh, and how fast it's still moving against the stopped-moving limit. The charts share their time axis and crosshair. **Stop** turns the test's heaters off straight away; the test ends once the mesh it's measuring finishes.
- **Change from the cold mesh:** a top view of any mesh's change, with the back of the bed at the top, as shape only or, with **Height** on, shape and height. **View in 3D** shows that mesh on the Bed mesh card until you click **Show the loaded mesh** or leave the page.
- **Results:** the times come first, then a warning when a probe point needed retries or moved out of line with the rest of the bed in more than one mesh, or when probe readings jumped. Problem points have an amber ring on the map and are listed under it with the meshes they were flagged in. A mesh a jump happened in isn't used.
- **Past runs:** every saved run with its temperatures, times, and problems. Open a run to see it in full, tick up to three to compare their bed height and chamber temperature, or download or delete one. A run Klipper stopped part way through shows as incomplete.

Runs are saved in the `vo_bed_soak` folder of the configuration files.

### Problem points on the Bed mesh card

When the loaded mesh is the most recent one measured, including print start's, the **Bed mesh** card marks the probe points that needed a retry with an amber pin and lists them with their tries and how far apart their samples were. **Bed mesh controls** shows how many there were beside the active profile, and when the mesh was measured on hover.

## Printer warnings

With [Valve Oil](https://github.com/thelegendtubaguy/valve-oil) installed, problems it finds with the printer's setup show in a banner under the top bar on every page, which stays in view as the page scrolls, such as *No input shaper calibration is saved* or *Input shaping is off*. Each warning gives the problem and what to do about it, in red for errors and orange for warnings. A Valve Oil update warning has **Details**, which opens the [Valve Oil section](#valve-oil-updates), and a board Valve Oil doesn't support yet has **Report this board**, which opens a GitHub issue with the printer's details filled in.

The banner can't be closed. It goes away by itself once the problem is fixed and the printer stops reporting it, and it's hidden while Klipper isn't ready.

## Probe Z offset reset

When [Valve Oil](https://github.com/thelegendtubaguy/valve-oil) sets the probe's Z offset back to QIDI's, a dialog covers every page until someone confirms it. It gives the old and new offsets, whether prints now come out closer to the bed or farther from it, and how much to change the print Z offset to print as before. Prints don't start until **I understand** is pressed, which closes the dialog in every open browser. It can't be closed any other way, and it's hidden while Klipper isn't ready.

## Valve Oil updates

With a [Valve Oil](https://github.com/thelegendtubaguy/valve-oil) release that delivers QIDI firmware, the **Valve Oil** section of the Settings page shows what the printer runs and what's waiting to install, and installs it.

- **What's installed:** the Valve Oil release, the printer's QIDI firmware, and the firmware the release updates it to when that's newer. Each board (the THR, the mainboard, and each USB Box) shows its firmware, whose build it is, and whether it's up to date. On the Max 4, the closed-loop motor drivers are listed too once the printer is on the release's QIDI firmware.
- **What's waiting:** a new Valve Oil release, QIDI firmware, or board firmware, or Valve Oil itself when its files on the printer are missing or changed and it needs to be installed again. With automatic updates on, the section says whether it installs at the next update check, and around what time that check is due, or during the update window when it's outside it now, or what stops it, such as a print running or a heater on. With them off, it says the update has to be installed, with **Update now** or by running the Valve Oil installer. A board whose new firmware needs the newer QIDI firmware says it's updated right after the QIDI firmware, in the same update.
- **Automatic updates** switches whether Valve Oil installs what's waiting by itself while the printer is idle. Valve Oil checks for updates either way. If the switch can't be changed, it turns back and says why.
- **Update window,** with a Valve Oil release that has it, sets when automatic updates may start: **Any time**, or between a start and an end hour, which can run past midnight, such as 22:00 to 05:00. It can be set whether automatic updates are on or off; **Save** sends it to the printer. The hours are read in the timezone it names: the one the installer found from the printer's internet address, a browser's, saved with the window, or one set over SSH, and UTC when none is saved. Saving a window without a timezone saves the browser's with it, and when the browser's timezone differs from the window's, **Use** switches the window to the browser's.
- **Update now** asks first, then installs everything that's waiting. QIDI firmware and board firmware take the printer out of use for a while, so don't turn it off until the update finishes. It's offered only when something is waiting or an update needs finishing. When the printer can't start it, such as while printing, with a heater on, while another update or update check runs, or while an earlier update needs recovering, it's unavailable and says why, naming what to run for a recovery, and if the printer turns it down after it's pressed, the section says why.
- **While an update runs,** the section shows the step it's on, and **Show log** shows its output. The printer restarts its services during the update, so the section says it's waiting for the printer and reconnects by itself, even after a reload. The result stays on screen until it's closed. An update that stopped part way says where it stopped, and **Update now** finishes it.
- **A QIDI firmware update that failed part way** says it stopped, at which step, and what the printer reported, in full, including any command it names to run first. **Continue the update** carries it on, as does running the Valve Oil installer. While a board flash needs recovering first, it says what to run and waits.
- **A board Valve Oil doesn't support yet,** such as a Box with a bootloader it doesn't recognize, says what that means for the printer, and **Report this board** opens a GitHub issue with the printer's details filled in. A Box put back on QIDI's firmware stays on it until the next Valve Oil release. When a firmware update leaves the Max 4's closed-loop motor drivers on their firmware, the section says why and says to update them from the touchscreen's firmware page, with the same **Report this board** link.

The section checks the printer every 10 seconds while the Settings page is open and in view, and every 2 seconds while an update runs. It's checked only when Fluidd is connected to the printer it was opened from. On a printer without it, it says the update status isn't available. The [printer warnings](#printer-warnings) banner also says when an update is waiting, running, interrupted, or failed, with **Details** linking to this section, and a board warning has **Report this board**.

## Add-ons

With [Valve Oil](https://github.com/thelegendtubaguy/valve-oil) installed, the **Add-ons** section of the Settings page installs, updates, and removes optional extras for the printer with one click. [OctoEverywhere](https://octoeverywhere.com) and [Obico](https://www.obico.io) offer remote access, print notifications, and AI failure detection. Only one of them can be installed at a time. [Tailscale](https://tailscale.com) puts the printer on your own private network, and can be installed alongside either.

- **Each add-on** shows its description, a link to its homepage, its installed or available version, and whether it's installed. **Install**, **Update**, and **Remove** appear as they apply, and **Remove** asks for confirmation first.
- **While one runs,** the buttons are unavailable, and the add-on shows a progress bar with the latest step. **Show log** shows every step. If it fails, the error and the log stay on screen until the next install, update, or removal.
- **While printing,** the buttons are unavailable and say they're available when the printer is idle.
- **An add-on installed some other way** says it was installed outside Valve Oil, and Fluidd doesn't offer to update or remove it.
- **An add-on that can't be installed alongside one that is** says which one to remove first, and its **Install** is unavailable.
- **OctoEverywhere,** once installed, shows whether its service is running, whether it's connected to OctoEverywhere, and whether an account is linked. To link one, choose **Link account**, or **Show link code** and enter the 6-digit code at the address shown before it expires. A linked printer shows **Linked** and a link to the OctoEverywhere dashboard.
- **Obico,** once installed, shows whether its service is running, which server it uses, and whether an account is linked. While it waits to be linked, it shows the link code, with the steps to enter it in Obico: select **Generic Klipper - Self Installed**, then **Switch to Manual Linking**, and enter the code. **Change** next to the server switches between Obico Cloud and your own Obico server, which unlinks the printer so it can be linked on the new server. A linked printer shows **Linked**, a link to the Obico server, and **Unlink**, which asks first. Obico waits up to 4 hours to be linked. After that, **Restart linking** starts it waiting again. Changing the server, **Unlink**, and **Restart linking** restart Obico and show their progress like an install.
- **Tailscale,** once installed, shows whether its service is running and whether the printer is on a tailnet. **Log in** asks Tailscale for a sign-in address and shows it as a link and a **Sign in to Tailscale** button. Open it on any device and sign in to add the printer to your tailnet. **New link** asks for another address. A connected printer shows **Connected**, its tailnet, its name and addresses there as links that open its Fluidd, when its sign-in expires, and anything Tailscale reports wrong. **Log out**, which asks first, takes the printer off the tailnet. A printer waiting to be approved in the tailnet's admin console says so, and one that was disconnected with `tailscale down` offers **Connect**.

The section checks the printer every 10 seconds while the Settings page is open and in view, and every 2 seconds while an add-on is installing, updating, or being removed. It's checked only when Fluidd is connected to the printer it was opened from. On a printer without Valve Oil's add-ons, it says add-ons aren't available.

## Other changes from QIDI's Fluidd

- Everything QIDI's **Enable Full Display** setting used to hide, such as the bed mesh card on the Tune page and sensors without a target temperature, is always shown.
- The fan QIDI's config names `chamber_circulation_fan` is labelled **Chamber Exhaust Fan**, since it exhausts the chamber.
- Sliced `.gcode.3mf` files can be uploaded, and the G-code preview opens them.
- Open tabs switch to a newly installed version by themselves within a few minutes, or as soon as the tab is shown again.
- Everything upstream Fluidd has added since 1.30.5.

---

# Fluidd

Fluidd is a free and open-source Klipper web interface for managing your 3d printer.

![Fluidd](/docs/docs/assets/images/preview_sliced.png "Fluidd")

## Features

- Responsive UI, supports desktop, tablets and mobile
- Customizable layouts. Move any panel where YOU want
- Built-in color themes
- Manage multiple printers from one Fluidd install
- [See our docs for more!](https://docs.fluidd.xyz)

## Support & Documentation

See our [Docs](https://docs.fluidd.xyz).
Join our [Discord!](https://discord.gg/GZ3D5tqfcF).

Want to help out? Read the [contributing guidelines](/CONTRIBUTING.md) and our [code of conduct](/.github/CODE_OF_CONDUCT.md).

Found a security issue? Please follow our [security policy](/.github/SECURITY.md).

## How to use?

Fluidd can be easily installed via [KIAUH](https://github.com/dw-0/kiauh), along with Klipper, Moonraker, and all of the required dependencies.

Please see the [docs](https://docs.fluidd.xyz) for help with installation and configuration.

## Where to download?

You can download the latest release [here](https://github.com/fluidd-core/fluidd/releases/latest).

Older releases can be found [here](https://github.com/fluidd-core/fluidd/releases).

## Docker support

We have an [official docker image](https://github.com/fluidd-core/fluidd/pkgs/container/fluidd), serving Fluidd by default on port 80.

For those who have specific security requirements and need/want to run an unprivileged container, we also have an [unprivileged docker image](https://github.com/fluidd-core/fluidd/pkgs/container/fluidd-unprivileged) available, serving Fluidd by default on port 8080.

Both of these docker images are updated for each release and on each commit.

## Official sponsors

[![LDO](/docs/docs/assets/images/logo_ldo.svg "LDO")](https://ldomotors.com/)

LDO, Excellence in Motion. LDO is an official sponsor of Fluidd.

## Supporting Fluidd

Fluidd development is driven by passionate volunteers who dedicate their time to improving and expanding its capabilities.

Your sponsorship can help us enhance Fluidd, introduce new features, and ensure it remains accessible to all Klipper users.

Your support can make a significant impact on the evolution of Fluidd. Please consider [sponsoring Fluidd](https://github.com/sponsors/fluidd-core).

## Credits

A big thank you to:

- the [Voron Community](http://vorondesign.com/)
- Kevin O'Connor for [Klipper](https://github.com/Klipper3d/klipper)
- Eric Callahan for [Moonraker](https://github.com/Arksine/moonraker)
- Dominik Willner for [KIAUH](https://github.com/dw-0/kiauh)
- Ray for [MainsailOS](https://github.com/raymondh2/MainsailOS)

## Misc

This project is tested with BrowserStack
