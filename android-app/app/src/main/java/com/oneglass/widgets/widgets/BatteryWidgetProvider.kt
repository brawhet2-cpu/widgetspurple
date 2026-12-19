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
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF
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
            // Massive thick Samsung-style dual rings filling almost the full 62dp inner height
            val w = 420
            val h = 192
            val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
            val canvas = Canvas(bmp)

            val stroke = 30f
            val radius = 77f
            val cy = 96f

            // Left Ring: Smartphone Battery (#9D94FF active arc)
            drawBatteryRing(
                canvas = canvas,
                cx = 96f,
                cy = cy,
                r = radius,
                stroke = stroke,
                pct = phonePct,
                isCharging = isCharging
            )

            // Right Ring: Secondary accessory slot (#28FFFFFF)
            drawEmptyRing(
                canvas = canvas,
                cx = 324f,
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

            // Empty track (#28FFFFFF)
            val trackPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                style = Paint.Style.STROKE
                strokeWidth = stroke
                strokeCap = Paint.Cap.ROUND
                color = Color.parseColor("#28FFFFFF")
            }
            canvas.drawArc(rect, 135f, 270f, false, trackPaint)

            // Thick chunky cool periwinkle arc (#9D94FF)
            val activePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                style = Paint.Style.STROKE
                strokeWidth = stroke
                strokeCap = Paint.Cap.ROUND
                color = Color.parseColor("#9D94FF")
            }
            val sweep = (pct.coerceIn(0, 100) / 100f) * 270f
            canvas.drawArc(rect, 135f, sweep, false, activePaint)

            // Crisp white phone icon centered inside the thick ring
            val phonePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = Color.WHITE
                style = Paint.Style.FILL
            }
            val phoneRect = RectF(cx - 19f, cy - 38f, cx + 19f, cy + 14f)
            canvas.drawRoundRect(phoneRect, 7f, 7f, phonePaint)

            val innerPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = Color.parseColor("#232536")
                style = Paint.Style.FILL
            }
            if (isCharging) {
                val bolt = Path().apply {
                    moveTo(cx + 3f, cy - 27f)
                    lineTo(cx - 9f, cy - 10f)
                    lineTo(cx - 1f, cy - 10f)
                    lineTo(cx - 4f, cy + 5f)
                    lineTo(cx + 9f, cy - 13f)
                    lineTo(cx + 1f, cy - 13f)
                    close()
                }
                canvas.drawPath(bolt, innerPaint)
            } else {
                canvas.drawRoundRect(RectF(cx - 5.5f, cy - 31f, cx + 5.5f, cy - 27.5f), 2f, 2f, innerPaint)
            }

            // Large bold battery percentage (~16sp+ bold #FFFFFF) in bottom arc gap
            val textPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = Color.WHITE
                textSize = 52f
                textAlign = Paint.Align.CENTER
                isFakeBoldText = true
            }
            canvas.drawText(pct.toString(), cx, cy + 78f, textPaint)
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
                color = Color.parseColor("#28FFFFFF")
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
