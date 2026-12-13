# Android head unit (plan)

The in-dash head unit is the core product: it is where the "factory install" happens, at upfit, next to the meter, roof sign and camera. There is no code here yet. This is workstream 3's starting plan.

## Why Android on a dedicated head unit

- Android Auto (phone projection) has no category for taxi or driving-task apps. Its categories are media, messaging, navigation, POI, IoT, weather, video, games and browsers.
- A dedicated Android head unit (Android Automotive OS or AOSP), controlled by the operator, can run our app full screen. It can also drive a second display for the rider screen.
- Off-the-shelf taxi tablets exist with LTE, GNSS dead reckoning and a -20 to 60°C rating, for example MSI's MS768.

## Steps

1. **Week 1:** run the web prototype full screen on an Android tablet in a car (a Kotlin WebView shell). It's a good demo and a cheap test of heat, glare and reach.
2. **Weeks 2 to 6:** a native Kotlin + Jetpack Compose app that mirrors the prototype's screens: Trip, Jobs, Shift, Driver and SOS. Read the meter through a `MeterLink` interface like `ios/Mishwar/Core/TripStore.swift`.
3. **Weeks 6 to 10:** rider screen on a second display (Android `Presentation` API), with English and Arabic, payments through the acquirer's SDK, and a QR e-receipt.
4. **Then:** kiosk mode, remote updates (MDM) and crash reporting for the pilot fleet.

## Reference

The visual and interaction reference is the web prototype in `prototype/`. Match its states and wording, then improve them with what driver interviews tell us.
