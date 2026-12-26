import XCTest

/// Plays the game inside the real app, for what a browser can't check: saving, the share sheet,
/// notifications and the notch. The rules themselves are covered by `npm test`.
final class GameUITests: XCTestCase {
    private let app = XCUIApplication()

    override func setUp() {
        continueAfterFailure = false
    }

    private func snap(_ name: String) {
        let shot = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        shot.name = name
        shot.lifetime = .keepAlways
        add(shot)
    }

    private func button(_ label: String) -> XCUIElement {
        app.webViews.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", label)).firstMatch
    }

    private func jar(_ label: String) -> XCUIElement {
        app.webViews.descendants(matching: .any)
            .matching(NSPredicate(format: "label BEGINSWITH %@", label)).firstMatch
    }

    /// Waits for something to show. If it never does, the log gets everything that is on screen.
    private func expect(_ element: XCUIElement, timeout: TimeInterval = 20, file: StaticString = #filePath, line: UInt = #line) {
        if element.waitForExistence(timeout: timeout) { return }
        snap("missing")
        print(app.debugDescription)
        XCTFail("Missing: \(element)", file: file, line: line)
    }

    private func tap(_ element: XCUIElement, file: StaticString = #filePath, line: UInt = #line) {
        expect(element, file: file, line: line)
        element.tap()
    }

    /// Settings is at the bottom of the page, which stops clear of the chips pinned over it.
    private func openSettings() {
        expect(button("Settings"), timeout: 60)
        app.swipeUp()
        app.swipeUp()
        tap(button("Settings"))
    }

    func testPlayShareAndRemember() {
        app.launch()
        expect(button("Play with sample numbers"), timeout: 60)
        snap("1-setup")
        tap(button("Play with sample numbers"))
        expect(button("Skip"), timeout: 20)
        snap("2-tour")
        tap(button("Skip"))
        let title = app.webViews.staticTexts["Feed the Jars"].firstMatch
        XCTAssertGreaterThan(title.frame.minY, 47, "The title is under the notch")

        // Tap a chip, then a jar.
        tap(button("$1K chip"))
        tap(button("Add selected chip to Housing"))
        expect(jar("Housing: $1,000.00"), timeout: 10)
        // Then drag one.
        tap(button("$1K chip")) // put it down first
        button("$500 chip").press(forDuration: 0.1, thenDragTo: jar("Groceries: "))
        expect(jar("Groceries: $500.00"), timeout: 10)
        snap("3-game")

        // Give iOS a moment to write, then come back as if the phone had closed the app.
        sleep(2)
        app.terminate()
        app.launch()
        expect(jar("Housing: $1,000.00"), timeout: 60)

        // Finish the pile.
        tap(button("Rest chip"))
        tap(button("Add selected chip to Housing"))
        sleep(3)
        snap("4-finished")
        tap(button("Share my split"))
        sleep(1)
        snap("5-share")
        tap(button("Share…"))
        expect(app.otherElements["ActivityListView"], timeout: 20)
        sleep(2)
        snap("6-share-sheet")

        // Reminders ask iOS for permission, then stay on.
        app.terminate()
        app.launch()
        expect(jar("Housing: $1,000.00"), timeout: 60)
        openSettings()
        let reminder = app.webViews.descendants(matching: .any)
            .matching(NSPredicate(format: "label == %@ AND value IN {'0', '1'}", "Payday reminder")).firstMatch
        tap(reminder)
        let allow = XCUIApplication(bundleIdentifier: "com.apple.springboard").buttons["Allow"]
        expect(allow, timeout: 20)
        snap("7-permission")
        allow.tap()
        sleep(2)
        snap("8-settings")
        app.terminate()
        app.launch()
        openSettings()
        sleep(2)
        snap("9-reminder-still-on")
        XCTAssertEqual(reminder.value as? String, "1", "The reminder didn't stay on")
    }
}
