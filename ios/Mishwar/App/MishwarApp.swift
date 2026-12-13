import SwiftUI

@main
struct MishwarApp: App {
    @StateObject private var store = TripStore.shared

    var body: some Scene {
        WindowGroup {
            ContentView()
                .environmentObject(store)
        }
    }
}

/// iPhone screen: sign-in and settings live here, never on CarPlay.
struct ContentView: View {
    @EnvironmentObject private var store: TripStore

    var body: some View {
        NavigationStack {
            List {
                Section("Meter") {
                    LabeledContent("Status", value: store.reading.state.rawValue)
                    LabeledContent("Fare", value: Format.aed(store.reading.fareFils))
                    LabeledContent("Distance", value: Format.km(store.reading.distanceMeters))
                    LabeledContent("Time", value: Format.duration(store.reading.elapsedSeconds))
                }
                if let offer = store.pendingOffer {
                    Section("New booking") {
                        Text("\(offer.pickup) → \(offer.dropOff)")
                        HStack {
                            Button("Accept") { store.accept(offer) }
                            Spacer()
                            Button("Decline", role: .destructive) { store.decline(offer) }
                        }
                    }
                }
                Section {
                    Text("Connect to CarPlay to drive. The fare shown here comes from the certified meter; this app never sets it.")
                        .font(.footnote)
                        .foregroundStyle(.secondary)
                }
            }
            .navigationTitle("Mishwar")
        }
    }
}
