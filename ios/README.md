# iOS and CarPlay companion

A Swift scaffold for the driver's iPhone app with a CarPlay driving-task scene. It was written without access to Xcode, so **it has not been compiled yet**. Building it in Xcode is the first task for workstream 2.

## Run it

1. Install Xcode 16 or newer and [XcodeGen](https://github.com/yonaskolb/XcodeGen): `brew install xcodegen`.
2. Generate the project with `cd ios && xcodegen`, then open `Mishwar.xcodeproj`.
3. Run on an iPhone simulator. Then open **I/O → External Displays → CarPlay** in the Simulator.
4. A demo booking appears after 5 seconds.

The simulator accepts the `com.apple.developer.carplay-driving-task` entitlement for development. A real device needs Apple to grant it: request it at developer.apple.com/carplay.

## What is here

| File | Role |
| --- | --- |
| `project.yml` | XcodeGen spec: iOS 17, CarPlay scene manifest, driving-task entitlement |
| `Mishwar/Core/TripStore.swift` | Shared state; `MeterLink` protocol; simulated meter; CarPlay snapshots throttled to 10 seconds |
| `Mishwar/CarPlay/CarPlaySceneDelegate.swift` | Tab bar with Trip (information), Jobs (list) and Shift (information); booking alert; hand-off to Maps |
| `Mishwar/App/MishwarApp.swift` | iPhone screen; sign-in and settings belong here, never on CarPlay |

## Rules to keep

- Templates only. Driving-task apps cannot draw maps or video.
- Do not refresh data items more than once every 10 seconds.
- At most 2 templates deep (3 on iOS 26.4+). Lists may be capped at 12 items.
- Every flow must work without touching the iPhone, and nothing may ask the driver to pick it up.
- The app shows the certified meter's fare. It never computes or changes it.
