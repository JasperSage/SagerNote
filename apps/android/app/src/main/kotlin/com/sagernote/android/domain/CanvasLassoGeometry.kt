package com.sagernote.android.domain

import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import kotlin.math.abs

/** Geometry shared by the board's freehand selection gesture and its tests. */
object CanvasLassoGeometry {
    fun shouldStartLasso(
        start: Offset,
        current: Offset,
        viewport: Size,
        touchSlop: Float,
        leftEdgeWidth: Float,
        rightEdgeWidth: Float
    ): Boolean {
        val dx = abs(current.x - start.x)
        val dy = abs(current.y - start.y)
        if (dx < touchSlop && dy < touchSlop) return false

        val startsAtEdge = start.x <= leftEdgeWidth || viewport.width - start.x <= rightEdgeWidth
        return startsAtEdge || dx >= dy * 0.66f
    }

    fun enclosedCardIds(
        points: List<Offset>,
        cardBounds: Map<String, Rect>,
        minimumArea: Float
    ): Set<String> {
        if (points.size < 4 || polygonArea(points) < minimumArea) return emptySet()
        return cardBounds.filterValues { bounds -> contains(points, bounds.center) }.keys
    }

    fun polygonArea(points: List<Offset>): Float {
        if (points.size < 3) return 0f
        var twiceArea = 0f
        var previous = points.last()
        points.forEach { current ->
            twiceArea += previous.x * current.y - current.x * previous.y
            previous = current
        }
        return abs(twiceArea) / 2f
    }

    private fun contains(polygon: List<Offset>, point: Offset): Boolean {
        var inside = false
        var previousIndex = polygon.lastIndex
        for (index in polygon.indices) {
            val current = polygon[index]
            val previous = polygon[previousIndex]
            val crosses = (current.y > point.y) != (previous.y > point.y)
            if (crosses) {
                val crossingX = (previous.x - current.x) * (point.y - current.y) /
                    (previous.y - current.y) + current.x
                if (point.x < crossingX) inside = !inside
            }
            previousIndex = index
        }
        return inside
    }
}
