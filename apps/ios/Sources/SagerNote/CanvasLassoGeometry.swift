import CoreGraphics

enum CanvasLassoGeometry {
    /// Coordinates are in the canvas viewport; the left edge remains available for system back navigation.
    static func shouldStartLasso(
        start: CGPoint,
        current: CGPoint,
        viewport: CGSize,
        touchSlop: CGFloat,
        rightEdgeWidth: CGFloat
    ) -> Bool {
        let dx = abs(current.x - start.x)
        let dy = abs(current.y - start.y)
        guard dx >= touchSlop || dy >= touchSlop else { return false }

        let startsAtCanvasEdge = viewport.width - start.x <= rightEdgeWidth
        return startsAtCanvasEdge || dx >= dy * 0.66
    }

    static func enclosedCardIDs(
        points: [CGPoint],
        cardBounds: [String: CGRect],
        minimumArea: CGFloat
    ) -> Set<String> {
        guard points.count >= 4, polygonArea(points) >= minimumArea else { return [] }
        return Set(cardBounds.compactMap { id, bounds in
            contains(points, point: CGPoint(x: bounds.midX, y: bounds.midY)) ? id : nil
        })
    }

    static func newSelectionIDs(existing: Set<String>, enclosed: Set<String>) -> Set<String> {
        enclosed.subtracting(existing)
    }

    static func polygonArea(_ points: [CGPoint]) -> CGFloat {
        guard points.count >= 3 else { return 0 }
        var twiceArea: CGFloat = 0
        var previous = points[points.count - 1]
        for current in points {
            twiceArea += previous.x * current.y - current.x * previous.y
            previous = current
        }
        return abs(twiceArea) / 2
    }

    private static func contains(_ polygon: [CGPoint], point: CGPoint) -> Bool {
        var inside = false
        var previousIndex = polygon.count - 1
        for index in polygon.indices {
            let current = polygon[index]
            let previous = polygon[previousIndex]
            let crosses = (current.y > point.y) != (previous.y > point.y)
            if crosses {
                let crossingX = (previous.x - current.x) * (point.y - current.y) /
                    (previous.y - current.y) + current.x
                if point.x < crossingX { inside.toggle() }
            }
            previousIndex = index
        }
        return inside
    }
}
