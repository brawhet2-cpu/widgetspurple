package com.oneglass.widgets.widgets

import android.app.PendingIntent
import android.app.usage.UsageStatsManager
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.RectF
import android.widget.RemoteViews
import com.oneglass.widgets.R
import com.oneglass.widgets.SamsungAppLauncher
import java.util.Calendar

class ScreenTimeWidgetProvider : AppWidgetProvider() {

    companion object {
        const val ACTION_REFRESH_SCREENTIME = "com.oneglass.widgets.ACTION_REFRESH_SCREENTIME"
        const val ACTION_OPEN_WELLBEING = "com.oneglass.widgets.ACTION_OPEN_WELLBEING"

        fun updateWidget(context: Context, manager: AppWidgetManager, widgetId: Int) {
            val views = RemoteViews(context.packageName, R.layout.widget_screentime)

            val (topApps, totalMinutes) = queryTodayUsage(context)
            val labels = listOf(R.id.app_row_1, R.id.app_row_2, R.id.app_row_3)

            for (i in 0 until 3) {
                val entry = topApps.getOrNull(i)
                val text = if (entry != null) "• ${entry.first}" else "• —"
                views.setTextViewText(labels[i], text)
            }

            val hours = totalMinutes / 60
            val mins = totalMinutes % 60
            val totalLabel = if (hours > 0) "${hours} ч ${mins} мин" else "$mins мин"
            views.setTextViewText(R.id.screentime_total, totalLabel)

            val segments = topApps.map { it.second.toFloat().coerceAtLeast(1f) }
            views.setImageViewBitmap(R.id.screentime_bar, drawSegmentedBar(segments))

            val refreshIntent = Intent(context, ScreenTimeWidgetProvider::class.java).apply {
                action = ACTION_REFRESH_SCREENTIME
            }
            val refreshPi = PendingIntent.getBroadcast(
                context,
                1002,
                refreshIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.screentime_refresh, refreshPi)

            val openIntent = Intent(context, ScreenTimeWidgetProvider::class.java).apply {
                action = ACTION_OPEN_WELLBEING
            }
            val openPi = PendingIntent.getBroadcast(
                context,
                1003,
                openIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.screentime_root, openPi)

            manager.updateAppWidget(widgetId, views)
        }

        private fun queryTodayUsage(context: Context): Pair<List<Pair<String, Int>>, Int> {
            return try {
                val usm = context.getSystemService(Context.USAGE_STATS_SERVICE) as UsageStatsManager
                val cal = Calendar.getInstance().apply {
                    set(Calendar.HOUR_OF_DAY, 0)
                    set(Calendar.MINUTE, 0)
                    set(Calendar.SECOND, 0)
                    set(Calendar.MILLISECOND, 0)
                }
                val now = System.currentTimeMillis()
                val stats = usm.queryUsageStats(UsageStatsManager.INTERVAL_DAILY, cal.timeInMillis, now)
                if (stats.isNullOrEmpty()) {
                    return fallbackUsage()
                }

                val pm = context.packageManager
                val aggregated = mutableMapOf<String, Long>()
                for (item in stats) {
                    val ms = item.totalTimeInForeground
                    if (ms >= 60_000L && item.packageName != context.packageName) {
                        aggregated[item.packageName] = (aggregated[item.packageName] ?: 0L) + ms
                    }
                }

                if (aggregated.isEmpty()) return fallbackUsage()

                val totalMin = (aggregated.values.sum() / 60_000L).toInt().coerceAtLeast(1)
                val top3 = aggregated.entries
                    .sortedByDescending { it.value }
                    .take(3)
                    .map { (pkg, ms) ->
                        val appLabel = try {
                            val info = pm.getApplicationInfo(pkg, 0)
                            pm.getApplicationLabel(info).toString()
                        } catch (_: Exception) {
                            pkg.substringAfterLast('.')
                        }
                        appLabel to (ms / 60_000L).toInt().coerceAtLeast(1)
                    }
                top3 to totalMin
            } catch (_: Exception) {
                fallbackUsage()
            }
        }

        private fun fallbackUsage(): Pair<List<Pair<String, Int>>, Int> {
            return listOf("Нет доступа" to 1, "Откройте" to 1, "OneGlass UI" to 1) to 0
        }

        private fun drawSegmentedBar(values: List<Float>): Bitmap {
            val w = 420
            val h = 44
            val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
            val canvas = Canvas(bmp)
            val paint = Paint(Paint.ANTI_ALIAS_FLAG)
            val radius = h / 2f

            paint.color = Color.argb(115, 16, 17, 26)
            canvas.drawRoundRect(RectF(0f, 0f, w.toFloat(), h.toFloat()), radius, radius, paint)

            val sum = values.sum().coerceAtLeast(1f) * 1.15f
            val colors = intArrayOf(
                Color.parseColor("#C5C2F0"),
                Color.parseColor("#9C99D4"),
                Color.argb(165, 172, 175, 206)
            )

            canvas.save()
            val clipPath = android.graphics.Path().apply {
                addRoundRect(RectF(2f, 2f, w - 2f, h - 2f), radius, radius, android.graphics.Path.Direction.CW)
            }
            canvas.clipPath(clipPath)

            var left = 2f
            values.forEachIndexed { idx, v ->
                val segW = (v / sum) * (w - 4f)
                paint.color = colors.getOrElse(idx) { colors.last() }
                canvas.drawRect(left, 2f, left + segW, h - 2f, paint)
                left += segW + 2f
            }
            canvas.restore()
            return bmp
        }
    }

    override fun onUpdate(context: Context, manager: AppWidgetManager, appWidgetIds: IntArray) {
        appWidgetIds.forEach { updateWidget(context, manager, it) }
    }

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        when (intent.action) {
            ACTION_REFRESH_SCREENTIME -> {
                val manager = AppWidgetManager.getInstance(context)
                val ids = manager.getAppWidgetIds(ComponentName(context, ScreenTimeWidgetProvider::class.java))
                ids.forEach { updateWidget(context, manager, it) }
            }
            ACTION_OPEN_WELLBEING -> {
                SamsungAppLauncher.openDigitalWellbeing(context)
            }
        }
    }
}
