import CarPlay
import Combine
import UIKit

/// CarPlay entry point for the driving-task category.
///
/// Apple's rules this follows (CarPlay Developer Guide, Oct 2026):
/// - templates only: tab bar, information, list and alert
/// - no custom map: navigation hands off to the driver's maps app
/// - data items refresh at most every 10 seconds (TripStore throttles)
/// - at most 2 templates deep (3 on iOS 26.4+): tab root plus one alert
/// - nothing to set up in the car: login and settings live on the iPhone
final class CarPlaySceneDelegate: UIResponder, CPTemplateApplicationSceneDelegate {
    private var interfaceController: CPInterfaceController?
    private weak var carPlayScene: CPTemplateApplicationScene?
    private let store = TripStore.shared
    private var cancellables = Set<AnyCancellable>()

    private let tripTemplate = CPInformationTemplate(title: "Trip", layout: .twoColumn, items: [], actions: [])
    private let jobsTemplate = CPListTemplate(title: "Jobs", sections: [])
    private let shiftTemplate = CPInformationTemplate(title: "Shift", layout: .twoColumn, items: [], actions: [])

    func templateApplicationScene(_ templateApplicationScene: CPTemplateApplicationScene,
                                  didConnect interfaceController: CPInterfaceController) {
        self.interfaceController = interfaceController
        self.carPlayScene = templateApplicationScene

        tripTemplate.tabTitle = "Trip"
        tripTemplate.tabImage = UIImage(systemName: "car.fill")
        jobsTemplate.tabTitle = "Jobs"
        jobsTemplate.tabImage = UIImage(systemName: "tray.full")
        shiftTemplate.tabTitle = "Shift"
        shiftTemplate.tabImage = UIImage(systemName: "clock")

        let tabBar = CPTabBarTemplate(templates: [tripTemplate, jobsTemplate, shiftTemplate])
        interfaceController.setRootTemplate(tabBar, animated: false, completion: nil)

        store.$carPlaySnapshot
            .receive(on: RunLoop.main)
            .sink { [weak self] reading in self?.refresh(with: reading) }
            .store(in: &cancellables)

        store.$pendingOffer
            .receive(on: RunLoop.main)
            .sink { [weak self] offer in
                self?.refreshJobs(offer: offer)
                if let offer = offer { self?.presentOffer(offer) }
            }
            .store(in: &cancellables)
    }

    func templateApplicationScene(_ templateApplicationScene: CPTemplateApplicationScene,
                                  didDisconnectInterfaceController interfaceController: CPInterfaceController) {
        cancellables.removeAll()
        self.interfaceController = nil
    }

    // MARK: - Trip and shift

    private func refresh(with reading: MeterReading) {
        tripTemplate.items = [
            CPInformationItem(title: "Status", detail: reading.state.rawValue),
            CPInformationItem(title: "Fare", detail: Format.aed(reading.fareFils)),
            CPInformationItem(title: "Distance", detail: Format.km(reading.distanceMeters)),
            CPInformationItem(title: "Time", detail: Format.duration(reading.elapsedSeconds)),
            CPInformationItem(title: "Waiting", detail: Format.duration(reading.waitingSeconds)),
            CPInformationItem(title: "Tolls", detail: Format.aed(reading.tollsFils))
        ]
        tripTemplate.actions = tripActions(for: reading)
        shiftTemplate.items = [
            CPInformationItem(title: "Status", detail: reading.state.rawValue),
            CPInformationItem(title: "Note", detail: "Shift data comes from the operator cloud")
        ]
    }

    private func tripActions(for reading: MeterReading) -> [CPTextButton] {
        switch reading.state {
        case .forHire:
            return [CPTextButton(title: "Start meter", textStyle: .confirm) { [weak self] _ in
                self?.store.startMeter()
            }]
        case .hired:
            return [
                CPTextButton(title: "Navigate", textStyle: .normal) { [weak self] _ in self?.openMaps() },
                CPTextButton(title: "Stop meter", textStyle: .confirm) { [weak self] _ in self?.store.stopMeter() }
            ]
        case .stopped:
            return [CPTextButton(title: "Clear meter", textStyle: .confirm) { [weak self] _ in
                self?.store.clearMeter()
            }]
        }
    }

    // MARK: - Jobs

    private func refreshJobs(offer: JobOffer?) {
        var items: [CPListItem] = []
        if let offer = offer {
            let item = CPListItem(
                text: "\(offer.pickup) → \(offer.dropOff)",
                detailText: String(format: "%.1f km away · est. %@ to %@", offer.pickupKm,
                                   Format.aed(offer.estimateLowFils), Format.aed(offer.estimateHighFils))
            )
            item.accessoryType = .disclosureIndicator
            item.handler = { [weak self] _, completion in
                self?.presentOffer(offer)
                completion()
            }
            items.append(item)
        }
        let section = CPListSection(items: items, header: items.isEmpty ? "No open bookings" : "Bookings", sectionIndexTitle: nil)
        jobsTemplate.updateSections([section])
    }

    private func presentOffer(_ offer: JobOffer) {
        guard let controller = interfaceController, controller.presentedTemplate == nil else { return }
        let alert = CPAlertTemplate(
            titleVariants: [
                "New booking · \(offer.pickup) → \(offer.dropOff)",
                "New booking · \(offer.pickup)"
            ],
            actions: [
                CPAlertAction(title: "Decline", style: .cancel) { [weak self] _ in
                    self?.store.decline(offer)
                    self?.interfaceController?.dismissTemplate(animated: true, completion: nil)
                },
                CPAlertAction(title: "Accept", style: .default) { [weak self] _ in
                    self?.store.accept(offer)
                    self?.interfaceController?.dismissTemplate(animated: true, completion: nil)
                }
            ]
        )
        controller.presentTemplate(alert, animated: true, completion: nil)
    }

    // MARK: - Navigation hand-off

    /// Driving-task apps cannot draw maps, so hand the pin to Apple Maps.
    private func openMaps() {
        guard let job = store.activeJob,
              let url = URL(string: "maps://?daddr=\(job.dropOffLatitude),\(job.dropOffLongitude)&dirflg=d") else { return }
        carPlayScene?.open(url, options: nil, completionHandler: nil)
    }
}
