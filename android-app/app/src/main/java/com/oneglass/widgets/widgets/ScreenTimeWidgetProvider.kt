package com.oneglass.widgets.widgets

import android.app.AppOpsManager
import android.app.PendingIntent
import android.app.usage.UsageEvents
import android.app.usage.UsageStatsManager
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF
import android.os.Build
import android.os.Process
import android.provider.Settings
import android.text.SpannableStringBuilder
import android.text.Spanned
import android.text.style.AbsoluteSizeSpan
import android.view.View
import android.widget.RemoteViews
import com.oneglass.widgets.R
import com.oneglass.widgets.SamsungAppLauncher
import java.util.Calendar

class ScreenTimeWidgetProvider : AppWidgetProvider() {

    private data class AppUsageItem(
        val label: String,
        val durationMs: Long
    )

    companion object {
        const val ACTION_REFRESH_SCREENTIME = "com.oneglass.widgets.ACTION_REFRESH_SCREENTIME"
        const val ACTION_OPEN_WELLBEING = "com.oneglass.widgets.ACTION_OPEN_WELLBEING"
        const val ACTION_GRANT_USAGE = "com.oneglass.widgets.ACTION_GRANT_USAGE"

        private val EXCLUDED_PACKAGES = setOf(
            "com.sec.android.app.launcher",
            "com.android.systemui",
            "android",
            "com.samsung.android.honeyboard",
            "com.google.android.inputmethod.latin",
            "com.samsung.android.incallui",
            "com.samsung.android.app.aodservice"
        )

        fun hasUsageAccess(context: Context): Boolean {
            val appOps = context.getSystemService(Context.APP_OPS_SERVICE) as AppOpsManager
            val mode = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                appOps.unsafeCheckOpNoThrow(
                    AppOpsManager.OPSTR_GET_USAGE_STATS,
                    Process.myUid(),
                    context.packageName
                )
            } else {
                @Suppress("DEPRECATION")
                appOps.checkOpNoThrow(
                    AppOpsManager.OPSTR_GET_USAGE_STATS,
                    Process.myUid(),
                    context.packageName
                )
            }
            return mode == AppOpsManager.MODE_ALLOWED
        }

        fun updateWidget(context: Context, manager: AppWidgetManager, widgetId: Int) {
            val views = RemoteViews(context.packageName, R.layout.widget_screentime)

            // Refresh button always recalculates real stats and updates the widget
            val refreshPi = PendingIntent.getBroadcast(
                context,
                2001,
                Intent(context, ScreenTimeWidgetProvider::class.java).apply {
                    action = ACTION_REFRESH_SCREENTIME
                },
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.screentime_refresh, refreshPi)

            if (!hasUsageAccess(context)) {
                views.setViewVisibility(R.id.app_row_1, View.VISIBLE)
                views.setViewVisibility(R.id.app_dot_1, View.GONE)
                views.setTextViewText(R.id.app_name_1, "Дайте доступ в настройках")
                views.setViewVisibility(R.id.app_row_2, View.GONE)
                views.setViewVisibility(R.id.app_row_3, View.GONE)
                views.setTextViewText(R.id.screentime_total, formatStyledDuration(0L))
                views.setImageViewBitmap(R.id.screentime_bar, drawSegmentedBar(emptyList(), 0L))

                val grantPi = PendingIntent.getBroadcast(
                    context,
                    2002,
                    Intent(context, ScreenTimeWidgetProvider::class.java).apply {
                        action = ACTION_GRANT_USAGE
                    },
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
                views.setOnClickPendingIntent(R.id.screentime_root, grantPi)
                manager.updateAppWidget(widgetId, views)
                return
            }

            val (topApps, totalMs) = queryTodayUsage(context)
            views.setTextViewText(R.id.screentime_total, formatStyledDuration(totalMs))

            val rowIds = intArrayOf(R.id.app_row_1, R.id.app_row_2, R.id.app_row_3)
            val nameIds = intArrayOf(R.id.app_name_1, R.id.app_name_2, R.id.app_name_3)

            if (topApps.isEmpty()) {
                views.setViewVisibility(R.id.app_row_1, View.VISIBLE)
                views.setViewVisibility(R.id.app_dot_1, View.GONE)
                views.setTextViewText(R.id.app_name_1, "Сегодня пока нет данных")
                views.setViewVisibility(R.id.app_row_2, View.GONE)
                views.setViewVisibility(R.id.app_row_3, View.GONE)
            } else {
                views.setViewVisibility(R.id.app_dot_1, View.VISIBLE)
                for (i in 0 until 3) {
                    val item = topApps.getOrNull(i)
                    if (item != null) {
                        views.setViewVisibility(rowIds[i], View.VISIBLE)
                        views.setTextViewText(nameIds[i], item.label)
                    } else {
                        views.setViewVisibility(rowIds[i], View.GONE)
                    }
                }
            }

            val segmentValues = topApps.map { it.durationMs.toFloat().coerceAtLeast(0f) }
            views.setImageViewBitmap(R.id.screentime_bar, drawSegmentedBar(segmentValues, totalMs))

            // Main card opens Samsung Digital Wellbeing (com.samsung.android.forest)
            val openPi = PendingIntent.getBroadcast(
                context,
                2003,
                Intent(context, ScreenTimeWidgetProvider::class.java).apply {
                    action = ACTION_OPEN_WELLBEING
                },
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.screentime_root, openPi)

            manager.updateAppWidget(widgetId, views)
        }

        private fun queryTodayUsage(context: Context): Pair<List<AppUsageItem>, Long> {
            return try {
                val usm = context.getSystemService(Context.USAGE_STATS_SERVICE) as UsageStatsManager
                val cal = Calendar.getInstance().apply {
                    set(Calendar.HOUR_OF_DAY, 0)
                    set(Calendar.MINUTE, 0)
                    set(Calendar.SECOND, 0)
                    set(Calendar.MILLISECOND, 0)
                }
                val startOfDay = cal.timeInMillis
                val now = System.currentTimeMillis()

                val pm = context.packageManager
                val homeIntent = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME)
                val launcherPkgs = pm.queryIntentActivities(homeIntent, 0)
                    .mapNotNull { it.activityInfo?.packageName }
                    .toSet()

                // 1. Accurate today-only (00:00 -> now) calculation via UsageEvents
                val aggregated = computeUsageFromEvents(usm, startOfDay, now)

                // 2. Fallback to queryAndAggregateUsageStats if UsageEvents returned nothing
                if (aggregated.isEmpty()) {
                    val statsMap = usm.queryAndAggregateUsageStats(startOfDay, now)
                    for ((pkg, stat) in statsMap) {
                        val ms = stat.totalTimeInForeground
                        if (ms > 0L) {
                            aggregated[pkg] = (aggregated[pkg] ?: 0L) + ms
                        }
                    }
                }

                // Filter out launchers, system UI, and this widget app
                val filtered = mutableMapOf<String, Long>()
                for ((pkg, ms) in aggregated) {
                    if (ms < 10_000L) continue
                    if (pkg == context.packageName) continue
                    if (pkg in EXCLUDED_PACKAGES || pkg in launcherPkgs) continue
                    if (pm.getLaunchIntentForPackage(pkg) == null) continue
                    filtered[pkg] = ms
                }

                val totalMs = filtered.values.sum()
                val top3 = filtered.entries
                    .sortedByDescending { it.value }
                    .take(3)
                    .mapNotNull { (pkg, ms) -> resolveAppItem(pm, pkg, ms) }

                top3 to totalMs
            } catch (_: Exception) {
                emptyList<AppUsageItem>() to 0L
            }
        }

        private fun computeUsageFromEvents(
            usm: UsageStatsManager,
            startOfDay: Long,
            now: Long
        ): MutableMap<String, Long> {
            val totals = mutableMapOf<String, Long>()
            val activeStart = mutableMapOf<String, Long>()
            val events = usm.queryEvents(startOfDay, now) ?: return totals
            val event = UsageEvents.Event()

            while (events.hasNextEvent()) {
                events.getNextEvent(event)
                val pkg = event.packageName ?: continue
                val ts = event.timeStamp.coerceIn(startOfDay, now)

                when (event.eventType) {
                    UsageEvents.Event.ACTIVITY_RESUMED -> {
                        activeStart[pkg] = ts
                    }
                    UsageEvents.Event.ACTIVITY_PAUSED,
                    UsageEvents.Event.ACTIVITY_STOPPED -> {
                        val started = activeStart.remove(pkg)
                        if (started != null && ts > started) {
                            totals[pkg] = (totals[pkg] ?: 0L) + (ts - started)
                        }
                    }
                    UsageEvents.Event.SCREEN_NON_INTERACTIVE,
                    UsageEvents.Event.DEVICE_SHUTDOWN -> {
                        // Close any open foreground session when screen turns off
                        for ((openPkg, started) in activeStart) {
                            if (ts > started) {
                                totals[openPkg] = (totals[openPkg] ?: 0L) + (ts - started)
                            }
                        }
                        activeStart.clear()
                    }
                }
            }

            // Close any app still actively open right now (cap single open session to 2h safety)
            for ((openPkg, started) in activeStart) {
                val delta = (now - started).coerceIn(0L, 2 * 60 * 60 * 1000L)
                if (delta > 0L) {
                    totals[openPkg] = (totals[openPkg] ?: 0L) + delta
                }
            }
            return totals
        }

        private fun resolveAppItem(pm: PackageManager, pkg: String, ms: Long): AppUsageItem? {
            return try {
                val appInfo = pm.getApplicationInfo(pkg, 0)
                val label = pm.getApplicationLabel(appInfo).toString().trim()
                    .ifEmpty { pkg.substringAfterLast('.') }
                AppUsageItem(label = label, durationMs = ms)
            } catch (_: Exception) {
                null
            }
        }

        private fun formatStyledDuration(ms: Long): CharSequence {
            val totalMinutes = (ms / 60_000L).toInt().coerceAtLeast(0)
            val hours = totalMinutes / 60
            val mins = totalMinutes % 60
            val sb = SpannableStringBuilder()

            fun appendNum(text: String) {
                val start = sb.length
                sb.append(text)
                sb.setSpan(AbsoluteSizeSpan(28, true), start, sb.length, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE)
            }

            fun appendUnit(text: String) {
                val start = sb.length
                sb.append(text)
                sb.setSpan(AbsoluteSizeSpan(15, true), start, sb.length, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE)
            }

            if (hours > 0) {
                appendNum(hours.toString())
                appendUnit(" ч. ")
                appendNum(mins.toString())
                appendUnit(" мин.")
            } else {
                appendNum(mins.toString())
                appendUnit(" мин.")
            }
            return sb
        }

        private fun drawSegmentedBar(values: List<Float>, totalMs: Long): Bitmap {
            // 480x66 matches 22dp height with 11dp corner radius (33px at 3x density)
            val w = 480
            val h = 66
            val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
            val canvas = Canvas(bmp)
            val paint = Paint(Paint.ANTI_ALIAS_FLAG)
            val radius = h / 2f

            // Airy translucent track (#24FFFFFF)
            paint.color = Color.parseColor("#24FFFFFF")
            canvas.drawRoundRect(RectF(0f, 0f, w.toFloat(), h.toFloat()), radius, radius, paint)

            if (values.isEmpty() || totalMs <= 0L) return bmp

            val denom = maxOf(totalMs.toFloat(), values.sum().coerceAtLeast(1f))
            val colors = intArrayOf(
                Color.parseColor("#9D94FF"),
                Color.parseColor("#C2BCFF"),
                Color.parseColor("#736BBE")
            )

            canvas.save()
            val clipPath = Path().apply {
                addRoundRect(RectF(0f, 0f, w.toFloat(), h.toFloat()), radius, radius, Path.Direction.CW)
            }
            canvas.clipPath(clipPath)

            var left = 0f
            values.forEachIndexed { idx, v ->
                val segW = (v / denom) * w.toFloat()
                if (segW > 0f) {
                    paint.color = colors.getOrElse(idx) { colors.last() }
                    canvas.drawRect(left, 0f, left + segW, h.toFloat(), paint)
                    left += segW
                }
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
            ACTION_GRANT_USAGE -> {
                val settingsIntent = Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                context.startActivity(settingsIntent)
            }
            ACTION_OPEN_WELLBEING -> {
                SamsungAppLauncher.openDigitalWellbeing(context)
            }
        }
    }
}
