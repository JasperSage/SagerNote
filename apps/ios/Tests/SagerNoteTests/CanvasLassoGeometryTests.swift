import XCTest
@testable import SagerNote

final class CanvasLassoGeometryTests: XCTestCase {
    func testHorizontalLassoAndCanvasEdgeAreDistinctFromVerticalScroll() {
        let viewport = CGSize(width: 390, height: 760)

        XCTAssertFalse(CanvasLassoGeometry.shouldStartLasso(
            start: CGPoint(x: 150, y: 150), current: CGPoint(x: 154, y: 153),
            viewport: viewport, touchSlop: 8, rightEdgeWidth: 24
        ))
        XCTAssertTrue(CanvasLassoGeometry.shouldStartLasso(
            start: CGPoint(x: 150, y: 150), current: CGPoint(x: 190, y: 158),
            viewport: viewport, touchSlop: 8, rightEdgeWidth: 24
        ))
        XCTAssertFalse(CanvasLassoGeometry.shouldStartLasso(
            start: CGPoint(x: 150, y: 150), current: CGPoint(x: 156, y: 190),
            viewport: viewport, touchSlop: 8, rightEdgeWidth: 24
        ))
        XCTAssertTrue(CanvasLassoGeometry.shouldStartLasso(
            start: CGPoint(x: 380, y: 150), current: CGPoint(x: 378, y: 190),
            viewport: viewport, touchSlop: 8, rightEdgeWidth: 24
        ))
        XCTAssertFalse(CanvasLassoGeometry.shouldStartLasso(
            start: CGPoint(x: 4, y: 150), current: CGPoint(x: 8, y: 190),
            viewport: viewport, touchSlop: 8, rightEdgeWidth: 24
        ), "The left edge remains available for the system back gesture.")
    }

    func testLassoAddsCardsWhoseCentersAreInsideAndIgnoresCardsOutside() {
        let rectangle = [
            CGPoint(x: 0, y: 0), CGPoint(x: 100, y: 0),
            CGPoint(x: 100, y: 100), CGPoint(x: 0, y: 100)
        ]
        let cards = [
            "inside": CGRect(x: 25, y: 25, width: 20, height: 20),
            "outside": CGRect(x: 120, y: 30, width: 40, height: 40)
        ]

        XCTAssertEqual(CanvasLassoGeometry.enclosedCardIDs(points: rectangle, cardBounds: cards, minimumArea: 900), ["inside"])
    }

    func testIncompleteAndSmallPathsDoNotSelectCards() {
        let card = ["card": CGRect(x: 10, y: 10, width: 20, height: 20)]
        let incomplete = [CGPoint(x: 0, y: 0), CGPoint(x: 50, y: 0), CGPoint(x: 50, y: 50)]
        let small = [
            CGPoint(x: 0, y: 0), CGPoint(x: 5, y: 0),
            CGPoint(x: 5, y: 5), CGPoint(x: 0, y: 5)
        ]

        XCTAssertTrue(CanvasLassoGeometry.enclosedCardIDs(points: incomplete, cardBounds: card, minimumArea: 1).isEmpty)
        XCTAssertTrue(CanvasLassoGeometry.enclosedCardIDs(points: small, cardBounds: card, minimumArea: 900).isEmpty)
    }

    func testLassoAddsOnlyCardsNotAlreadySelected() {
        let existing: Set<String> = ["selected-before"]
        let enclosed: Set<String> = ["selected-before", "newly-enclosed"]

        XCTAssertEqual(
            CanvasLassoGeometry.newSelectionIDs(existing: existing, enclosed: enclosed),
            ["newly-enclosed"]
        )
    }
}
