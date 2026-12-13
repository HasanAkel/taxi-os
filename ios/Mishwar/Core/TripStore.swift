import Foundation
import Combine

/// One reading from the certified taximeter. The app never computes fares:
/// it shows what the sealed meter module reports.
struct MeterReading: Equatable {
    enum State: String {
        case forHire = "For hire"
        case hired = "Hired"
        case stopped = "Stopped"
    }

    var state: State = .forHire
    var fareFils: Int = 0
    var distanceMeters: Int = 0
    var elapsedSeconds: Int = 0
    var waitingSeconds: Int = 0
    var tollsFils: Int = 0
}

struct JobOffer: Identifiable, Equatable {
    let id: String
    let source: String
    let pickup: String
    let dropOff: String
    let pickupKm: Double
    let estimateLowFils: Int
    let estimateHighFils: Int
    let dropOffLatitude: Double
    let dropOffLongitude: Double
}

/// Connection to the certified meter module (Bluetooth LE or the operator
/// cloud in production). Commands are requests: the meter decides.
protocol MeterLink: AnyObject {
    var onReading: ((MeterReading) -> Void)? { get set }
    func start()
    func requestHire()
    func requestStop()
    func requestClear()
}

/// App state shared by the iPhone screen and the CarPlay scene.
/// All mutations happen on the main thread (timers run on the main run loop).
final class TripStore: ObservableObject {
    static let shared = TripStore()

    /// Live reading for the iPhone screen.
    @Published private(set) var reading = MeterReading()
    /// Reading for CarPlay, published at most every 10 seconds unless the
    /// meter state changes. Apple: driving-task apps must not refresh data
    /// items more than once every 10 seconds.
    @Published private(set) var carPlaySnapshot = MeterReading()
    @Published var pendingOffer: JobOffer?
    @Published private(set) var activeJob: JobOffer?

    private let meter: MeterLink
    private var lastCarPlayPublish = Date.distantPast
    private let carPlayInterval: TimeInterval = 10

    init(meter: MeterLink = SimulatedMeterLink()) {
        self.meter = meter
        meter.onReading = { [weak self] reading in
            self?.receive(reading)
        }
        meter.start()
        // Demo only: a booking arrives a few seconds after launch.
        DispatchQueue.main.asyncAfter(deadline: .now() + 5) { [weak self] in
            self?.pendingOffer = JobOffer(
                id: "J-2048", source: "App booking", pickup: "JBR, The Walk",
                dropOff: "Dubai Mall", pickupKm: 2.3,
                estimateLowFils: 6600, estimateHighFils: 7600,
                dropOffLatitude: 25.1985, dropOffLongitude: 55.2796
            )
        }
    }

    private func receive(_ newReading: MeterReading) {
        let stateChanged = newReading.state != reading.state
        reading = newReading
        if stateChanged || Date().timeIntervalSince(lastCarPlayPublish) >= carPlayInterval {
            carPlaySnapshot = newReading
            lastCarPlayPublish = Date()
        }
    }

    func accept(_ offer: JobOffer) {
        activeJob = offer
        pendingOffer = nil
    }

    func decline(_ offer: JobOffer) {
        pendingOffer = nil
    }

    func startMeter() { meter.requestHire() }
    func stopMeter() { meter.requestStop() }

    func clearMeter() {
        meter.requestClear()
        activeJob = nil
    }
}

/// Stand-in for the meter module so the app runs in the simulator.
/// About 54 km/h, Dubai app-booking start fare and AED 2.14 per km.
final class SimulatedMeterLink: MeterLink {
    var onReading: ((MeterReading) -> Void)?
    private var timer: Timer?
    private var reading = MeterReading()

    func start() {
        timer = Timer.scheduledTimer(withTimeInterval: 1, repeats: true) { [weak self] _ in
            self?.tick()
        }
    }

    func requestHire() {
        guard reading.state == .forHire else { return }
        reading = MeterReading(state: .hired, fareFils: 900)
        onReading?(reading)
    }

    func requestStop() {
        guard reading.state == .hired else { return }
        reading.state = .stopped
        onReading?(reading)
    }

    func requestClear() {
        guard reading.state == .stopped else { return }
        reading = MeterReading()
        onReading?(reading)
    }

    private func tick() {
        guard reading.state == .hired else { return }
        reading.elapsedSeconds += 1
        reading.distanceMeters += 15
        reading.fareFils = 900 + reading.distanceMeters * 214 / 1000 + reading.tollsFils
        onReading?(reading)
    }
}

enum Format {
    static func aed(_ fils: Int) -> String {
        String(format: "AED %d.%02d", fils / 100, abs(fils % 100))
    }

    static func km(_ meters: Int) -> String {
        String(format: "%.1f km", Double(meters) / 1000)
    }

    static func duration(_ seconds: Int) -> String {
        String(format: "%dm %02ds", seconds / 60, seconds % 60)
    }
}
