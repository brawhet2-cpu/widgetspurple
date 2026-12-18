package com.oneglass.widgets.widgets

import android.app.ActivityManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.Shader
import android.os.Environment
import android.os.StatFs
import android.widget.RemoteViews
import com.oneglass.widgets.R
import com.oneglass.widgets.SamsungAppLauncher
import java.util.Locale

class DeviceCareWidgetProvider : AppWidgetProvider() {

    companion object {
        const val ACTION_OPTIMIZE_DEVICE = "com.oneglass.widgets.ACTION_OPTIMIZE_DEVICE"

        fun updateWidget(context: Context, manager: AppWidgetManager, widgetId: Int) {
            val stat = StatFs(Environment.getDataDirectory().path)
            val totalStorageGb = (stat.blockCountLong * stat.blockSizeLong) / (1024.0 * 1024.0 * 1024.0)
            val freeStorageGb = (stat.availableBlocksLong * stat.blockSizeLong) / (1024.0 * 1024.0 * 1024.0)
            val usedStorageGb = (totalStorageGb - freeStorageGb).coerceAtLeast(0.0)

            val am = context.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
            val memInfo = ActivityManager.MemoryInfo()
            am.getMemoryInfo(memInfo)
            val totalRamGb = memInfo.totalMem / (1024.0 * 1024.0 * 1024.0)
            val usedRamGb = ((memInfo.totalMem - memInfo.availMem).coerceAtLeast(0L)) / (1024.0 * 1024.0 * 1024.0)

            val views = RemoteViews(context.packageName, R.layout.widget_devicecare)
            views.setImageViewBitmap(
                R.id.devicecare_bars,
                renderBars(usedStorageGb, totalStorageGb, usedRamGb, totalRamGb)
            )

            val optIntent = Intent(context, DeviceCareWidgetProvider::class.java).apply {
                action = ACTION_OPTIMIZE_DEVICE
            }
            val pi = PendingIntent.getBroadcast(
                context,
                1005,
                optIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.devicecare_broom, pi)
            views.setOnClickPendingIntent(R.id.devicecare_root, pi)

            manager.updateAppWidget(widgetId, views)
        }

        private fun formatRu(value: Double): String {
            return String.format(Locale("ru"), "%.1f", value)
        }

        private fun renderBars(
            storageUsed: Double,
            storageTotal: Double,
            ramUsed: Double,
            ramTotal: Double
        ): Bitmap {
            val w = 520
            val h = 112
            val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
            val canvas = Canvas(bmp)

            val storageRatio = if (storageTotal > 0) (storageUsed / storageTotal).toFloat().coerceIn(0.08f, 1f) else 0.5f
            val ramRatio = if (ramTotal > 0) (ramUsed / ramTotal).toFloat().coerceIn(0.08f, 1f) else 0.5f

            val storageLabel = "${formatRu(storageUsed)} ГБ / ${storageTotal.toInt()} ГБ"
            val ramLabel = "${formatRu(ramUsed)} ГБ / ${Math.round(ramTotal)} ГБ"

            drawSingleBar(
                canvas,
                RectF(0f, 4f, w.toFloat(), 50f),
                storageRatio,
                Color.parseColor("#E3E5F8"),
                Color.parseColor("#C5C2F0"),
                Color.parseColor("#141522"),
                storageLabel
            )

            drawSingleBar(
                canvas,
                RectF(0f, 62f, w.toFloat(), 108f),
                ramRatio,
                Color.parseColor("#9C99D4"),
                Color.parseColor("#C5C2F0"),
                Color.parseColor("#F5F6FE"),
                ramLabel
            )

            return bmp
        }

        private fun drawSingleBar(
            canvas: Canvas,
            bounds: RectF,
            ratio: Float,
            startColor: Int,
            endColor: Int,
            textColor: Int,
            label: String
        ) {
            val radius = bounds.height() / 2f
            val trackPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = Color.argb(115, 16, 17, 26)
            }
            canvas.drawRoundRect(bounds, radius, radius, trackPaint)

            val fillRight = (bounds.left + bounds.width() * ratio).coerceAtLeast(bounds.left + bounds.height())
            val fillRect = RectF(bounds.left, bounds.top, fillRight, bounds.bottom)
            val fillPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                shader = LinearGradient(
                    fillRect.left,
                    fillRect.top,
                    fillRect.right,
                    fillRect.top,
                    startColor,
                    endColor,
                    Shader.TileMode.CLAMP
                )
            }
            canvas.drawRoundRect(fillRect, radius, radius, fillPaint)

            val textPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = textColor
                textSize = 23f
                textAlign = Paint.Align.RIGHT
                isFakeBoldText = true
            }
            val textY = bounds.centerY() - ((textPaint.descent() + textPaint.ascent()) / 2f)
            canvas.drawText(label, bounds.right - 18f, textY, textPaint)
        }
    }

    override fun onUpdate(context: Context, manager: AppWidgetManager, appWidgetIds: IntArray) {
        appWidgetIds.forEach { updateWidget(context, manager, it) }
    }

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        if (intent.action == ACTION_OPTIMIZE_DEVICE) {
            Runtime.getRuntime().gc()
            val manager = AppWidgetManager.getInstance(context)
            val ids = manager.getAppWidgetIds(ComponentName(context, DeviceCareWidgetProvider::class.java))
            ids.forEach { updateWidget(context, manager, it) }
            SamsungAppLauncher.openDeviceCare(context)
        }
    }
}
