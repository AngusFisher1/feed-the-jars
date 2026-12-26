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

    private func tap(_ element: XCUIElement, file: StaticString = #filePath, line: UInt = #line) {
        XCTAssertTrue(element.waitForExistence(timeout: 20), "Missing: \(element)", file: file, line: line)
        element.tap()
    }

    func testPlayShareAndRemember() {
        app.launch()
        XCTAssertTrue(button("Play with sample numbers").waitForExistence(timeout: 60))
        snap("1-setup")
        tap(button("Play with sample numbers"))
        XCTAssertTrue(button("Skip").waitForExistence(timeout: 20))
        snap("2-tour")
        tap(button("Skip"))

        // Tap a chip, then a jar.
        tap(button("$1,000 chip"))
        tap(button("Add selected chip to Housing"))
        XCTAssertTrue(jar("Housing: $1,000.00").waitForExistence(timeout: 10))
        // Then drag one.
        tap(button("$1,000 chip")) // put it down first
        button("$500 chip").press(forDuration: 0.1, thenDragTo: jar("Groceries: "))
        XCTAssertTrue(jar("Groceries: $500.00").waitForExistence(timeout: 10))
        snap("3-game")

        // Give iOS a moment to write, then come back as if the phone had closed the app.
        sleep(2)
        app.terminate()
        app.launch()
        XCTAssertTrue(jar("Housing: $1,000.00").waitForExistence(timeout: 60), "The save was lost")

        // Finish the pile.
        tap(button("Rest chip"))
        tap(button("Add selected chip to Savings"))
        sleep(3)
        snap("4-finished")
        tap(button("Share my split"))
        sleep(1)
        snap("5-share")
        tap(button("Share…"))
        XCTAssertTrue(app.otherElements["ActivityListView"].waitForExistence(timeout: 20))
        sleep(2)
        snap("6-share-sheet")

        // Reminders ask iOS for permission, then stay on.
        app.terminate()
        app.launch()
        XCTAssertTrue(jar("Housing: $1,000.00").waitForExistence(timeout: 60))
        tap(button("Settings"))
        let reminder = app.webViews.descendants(matching: .any)
            .matching(NSPredicate(format: "label == %@ AND value != nil", "Payday reminder")).firstMatch
        tap(reminder)
        let allow = XCUIApplication(bundleIdentifier: "com.apple.springboard").buttons["Allow"]
        XCTAssertTrue(allow.waitForExistence(timeout: 20))
        snap("7-permission")
        allow.tap()
        sleep(2)
        snap("8-settings")
        app.terminate()
        app.launch()
        tap(button("Settings"))
        sleep(2)
        snap("9-reminder-still-on")
        XCTAssertEqual(reminder.value as? String, "1", "The reminder didn't stay on")
    }
}
