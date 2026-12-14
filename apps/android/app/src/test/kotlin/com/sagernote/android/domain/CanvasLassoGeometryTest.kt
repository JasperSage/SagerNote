package com.sagernote.android.domain

import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class CanvasLassoGeometryTest {
    @Test
    fun horizontalAndEdgeStartsDrawSelectionWhileVerticalSwipesScroll() {
        val viewport = Size(400f, 800f)
        assertFalse(
            CanvasLassoGeometry.shouldStartLasso(
                start = Offset(150f, 150f), current = Offset(154f, 153f), viewport,
                touchSlop = 8f, leftEdgeWidth = 44f, rightEdgeWidth = 12f
            )
        )
        assertTrue(
            CanvasLassoGeometry.shouldStartLasso(
                start = Offset(150f, 150f), current = Offset(190f, 158f), viewport,
                touchSlop = 8f, leftEdgeWidth = 44f, rightEdgeWidth = 12f
            )
        )
        assertFalse(
            CanvasLassoGeometry.shouldStartLasso(
                start = Offset(150f, 150f), current = Offset(156f, 190f), viewport,
                touchSlop = 8f, leftEdgeWidth = 44f, rightEdgeWidth = 12f
            )
        )
        assertTrue(
            CanvasLassoGeometry.shouldStartLasso(
                start = Offset(12f, 150f), current = Offset(16f, 190f), viewport,
                touchSlop = 8f, leftEdgeWidth = 44f, rightEdgeWidth = 12f
            )
        )
    }

    @Test
    fun closedLassoSelectsCardCentersAndLeavesOutsideCardsAlone() {
        val rectangle = listOf(
            Offset(0f, 0f), Offset(100f, 0f), Offset(100f, 100f), Offset(0f, 100f)
        )
        val cards = mapOf(
            "inside" to Rect(25f, 25f, 45f, 45f),
            "outside" to Rect(120f, 30f, 160f, 70f)
        )

        assertEquals(setOf("inside"), CanvasLassoGeometry.enclosedCardIds(rectangle, cards, minimumArea = 900f))
    }

    @Test
    fun incompleteOrTinyPathsDoNotSelectCards() {
        val card = mapOf("card" to Rect(10f, 10f, 30f, 30f))
        assertTrue(CanvasLassoGeometry.enclosedCardIds(listOf(Offset(0f, 0f), Offset(50f, 0f), Offset(50f, 50f)), card, 1f).isEmpty())
        val small = listOf(Offset(0f, 0f), Offset(5f, 0f), Offset(5f, 5f), Offset(0f, 5f))
        assertTrue(CanvasLassoGeometry.enclosedCardIds(small, card, minimumArea = 900f).isEmpty())
    }
}
