package com.oneglass.widgets.widgets

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF
import android.graphics.Shader
import android.os.BatteryManager
import android.widget.RemoteViews
import com.oneglass.widgets.R
import com.oneglass.widgets.SamsungAppLauncher

class BatteryWidgetProvider : AppWidgetProvider() {

    companion object {
        const val ACTION_REFRESH_BATTERY = "com.oneglass.widgets.ACTION_REFRESH_BATTERY"

        fun updateWidget(context: Context, manager: AppWidgetManager, widgetId: Int) {
            val bm = context.getSystemService(Context.BATTERY_SERVICE) as BatteryManager
            var pct = bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY)

            val sticky = context.registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
            if (pct !in 0..100) {
                val level = sticky?.getIntExtra(BatteryManager.EXTRA_LEVEL, 85) ?: 85
                val scale = sticky?.getIntExtra(BatteryManager.EXTRA_SCALE, 100) ?: 100
                pct = ((level * 100f) / scale.coerceAtLeast(1)).toInt().coerceIn(0, 100)
            }

            val status = sticky?.getIntExtra(BatteryManager.EXTRA_STATUS, -1) ?: -1
            val isCharging = status == BatteryManager.BATTERY_STATUS_CHARGING ||
                status == BatteryManager.BATTERY_STATUS_FULL

            val views = RemoteViews(context.packageName, R.layout.widget_battery)
            views.setImageViewBitmap(R.id.battery_canvas, renderDualRings(pct, isCharging))

            val pi = PendingIntent.getBroadcast(
                context,
                3001,
                Intent(context, BatteryWidgetProvider::class.java).apply {
                    action = ACTION_REFRESH_BATTERY
                },
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.battery_root, pi)
            manager.updateAppWidget(widgetId, views)
        }

        private fun renderDualRings(phonePct: Int, isCharging: Boolean): Bitmap {
            val w = 480
            val h = 210
            val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
            val canvas = Canvas(bmp)

            val radius = 76f
            val stroke = 20f
            val cy = 104f

            // Left Ring: Smartphone Battery (fills almost full height)
            drawBatteryRing(
                canvas = canvas,
                cx = 132f,
                cy = cy,
                r = radius,
                stroke = stroke,
                pct = phonePct,
                isCharging = isCharging
            )

            // Right Ring: Large translucent secondary accessory slot (#26FFFFFF)
            drawEmptyRing(
                canvas = canvas,
                cx = 348f,
                cy = cy,
                r = radius,
                stroke = stroke
            )

            return bmp
        }

        private fun drawBatteryRing(
            canvas: Canvas,
            cx: Float,
            cy: Float,
            r: Float,
            stroke: Float,
            pct: Int,
            isCharging: Boolean
        ) {
            val rect = RectF(cx - r, cy - r, cx + r, cy + r)

            // Track (#26FFFFFF)
            val trackPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                style = Paint.Style.STROKE
                strokeWidth = stroke
                strokeCap = Paint.Cap.ROUND
                color = Color.parseColor("#26FFFFFF")
            }
            canvas.drawArc(rect, 135f, 270f, false, trackPaint)

            // Active lavender gradient arc (#B9A2FF -> #8A6FE8)
            val activePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                style = Paint.Style.STROKE
                strokeWidth = stroke
                strokeCap = Paint.Cap.ROUND
                shader = LinearGradient(
                    cx - r,
                    cy - r,
                    cx + r,
                    cy + r,
                    Color.parseColor("#B9A2FF"),
                    Color.parseColor("#8A6FE8"),
                    Shader.TileMode.CLAMP
                )
            }
            val sweep = (pct.coerceIn(0, 100) / 100f) * 270f
            canvas.drawArc(rect, 135f, sweep, false, activePaint)

            // Large crisp white phone icon in center
            val phonePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = Color.WHITE
                style = Paint.Style.FILL
            }
            val phoneRect = RectF(cx - 21f, cy - 42f, cx + 21f, cy + 16f)
            canvas.drawRoundRect(phoneRect, 8f, 8f, phonePaint)

            // Speaker pill / charging bolt inside phone glyph
            val innerPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = Color.parseColor("#1D1E2A")
                style = Paint.Style.FILL
            }
            if (isCharging) {
                val bolt = Path().apply {
                    moveTo(cx + 3f, cy - 30f)
                    lineTo(cx - 10f, cy - 11f)
                    lineTo(cx - 1f, cy - 11f)
                    lineTo(cx - 4f, cy + 5f)
                    lineTo(cx + 10f, cy - 15f)
                    lineTo(cx + 1f, cy - 15f)
                    close()
                }
                canvas.drawPath(bolt, innerPaint)
            } else {
                canvas.drawRoundRect(RectF(cx - 6f, cy - 35f, cx + 6f, cy - 31f), 2f, 2f, innerPaint)
            }

            // Large bold battery number in bottom ring opening (~16sp bold equivalent)
            val textPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = Color.WHITE
                textSize = 44f
                textAlign = Paint.Align.CENTER
                isFakeBoldText = true
            }
            canvas.drawText(pct.toString(), cx, cy + 72f, textPaint)
        }

        private fun drawEmptyRing(
            canvas: Canvas,
            cx: Float,
            cy: Float,
            r: Float,
            stroke: Float
        ) {
            val rect = RectF(cx - r, cy - r, cx + r, cy + r)
            val trackPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                style = Paint.Style.STROKE
                strokeWidth = stroke
                strokeCap = Paint.Cap.ROUND
                color = Color.parseColor("#26FFFFFF")
            }
            canvas.drawArc(rect, 135f, 270f, false, trackPaint)
        }
    }

    override fun onUpdate(context: Context, manager: AppWidgetManager, appWidgetIds: IntArray) {
        appWidgetIds.forEach { updateWidget(context, manager, it) }
    }

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        if (intent.action == ACTION_REFRESH_BATTERY) {
            val manager = AppWidgetManager.getInstance(context)
            val ids = manager.getAppWidgetIds(ComponentName(context, BatteryWidgetProvider::class.java))
            ids.forEach { updateWidget(context, manager, it) }
            SamsungAppLauncher.openBatteryCare(context)
        }
    }
}
