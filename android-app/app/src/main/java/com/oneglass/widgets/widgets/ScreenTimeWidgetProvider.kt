package com.oneglass.widgets.widgets

import android.app.AppOpsManager
import android.app.PendingIntent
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
                views.setViewVisibility(R.id.screentime_permission_box, View.VISIBLE)
                views.setViewVisibility(R.id.screentime_apps_container, View.GONE)
                views.setTextViewText(R.id.screentime_total, formatStyledDuration(0L))
                views.setImageViewBitmap(R.id.screentime_bar, drawSegmentedBar(emptyList()))

                val grantPi = PendingIntent.getBroadcast(
                    context,
                    2002,
                    Intent(context, ScreenTimeWidgetProvider::class.java).apply {
                        action = ACTION_GRANT_USAGE
                    },
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
                views.setOnClickPendingIntent(R.id.screentime_root, grantPi)
                views.setOnClickPendingIntent(R.id.screentime_permission_box, grantPi)
                manager.updateAppWidget(widgetId, views)
                return
            }

            views.setViewVisibility(R.id.screentime_permission_box, View.GONE)
            views.setViewVisibility(R.id.screentime_apps_container, View.VISIBLE)

            val (topApps, totalMs) = queryTodayUsage(context)
            views.setTextViewText(R.id.screentime_total, formatStyledDuration(totalMs))

            val nameIds = intArrayOf(R.id.app_name_1, R.id.app_name_2, R.id.app_name_3)
            for (i in 0 until 3) {
                val item = topApps.getOrNull(i)
                views.setTextViewText(nameIds[i], item?.label ?: "—")
            }

            val segmentValues = topApps.map { it.durationMs.toFloat().coerceAtLeast(1f) }
            views.setImageViewBitmap(R.id.screentime_bar, drawSegmentedBar(segmentValues))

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
                val stats = usm.queryUsageStats(UsageStatsManager.INTERVAL_DAILY, startOfDay, now)
                if (stats.isNullOrEmpty()) return emptyList<AppUsageItem>() to 0L

                val pm = context.packageManager
                val homeIntent = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME)
                val launcherPkgs = pm.queryIntentActivities(homeIntent, 0)
                    .mapNotNull { it.activityInfo?.packageName }
                    .toSet()

                val aggregated = mutableMapOf<String, Long>()
                for (item in stats) {
                    val pkg = item.packageName ?: continue
                    val ms = item.totalTimeInForeground
                    if (ms < 10_000L) continue
                    if (pkg == context.packageName || pkg in launcherPkgs) continue
                    if (pkg == "com.android.systemui" || pkg == "android") continue
                    if (pm.getLaunchIntentForPackage(pkg) == null) continue
                    aggregated[pkg] = (aggregated[pkg] ?: 0L) + ms
                }

                val totalMs = aggregated.values.sum()
                val top3 = aggregated.entries
                    .sortedByDescending { it.value }
                    .take(3)
                    .mapNotNull { (pkg, ms) -> resolveAppItem(pm, pkg, ms) }

                top3 to totalMs
            } catch (_: Exception) {
                emptyList<AppUsageItem>() to 0L
            }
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
                sb.setSpan(AbsoluteSizeSpan(26, true), start, sb.length, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE)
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

        private fun drawSegmentedBar(values: List<Float>): Bitmap {
            val w = 480
            val h = 56
            val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
            val canvas = Canvas(bmp)
            val paint = Paint(Paint.ANTI_ALIAS_FLAG)
            val radius = h / 2f

            // Track background (#26FFFFFF)
            paint.color = Color.parseColor("#26FFFFFF")
            canvas.drawRoundRect(RectF(0f, 0f, w.toFloat(), h.toFloat()), radius, radius, paint)

            if (values.isEmpty()) return bmp

            val sum = values.sum().coerceAtLeast(1f) * 1.14f
            val colors = intArrayOf(
                Color.parseColor("#8A6FE8"),
                Color.parseColor("#A992FA"),
                Color.parseColor("#6EC6FF")
            )

            canvas.save()
            val clipPath = Path().apply {
                addRoundRect(RectF(0f, 0f, w.toFloat(), h.toFloat()), radius, radius, Path.Direction.CW)
            }
            canvas.clipPath(clipPath)

            var left = 0f
            values.forEachIndexed { idx, v ->
                val segW = (v / sum) * w.toFloat()
                paint.color = colors.getOrElse(idx) { colors.last() }
                canvas.drawRect(left, 0f, left + segW, h.toFloat(), paint)
                left += segW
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
