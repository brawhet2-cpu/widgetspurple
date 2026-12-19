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
import android.graphics.Path
import android.graphics.RectF
import android.graphics.drawable.BitmapDrawable
import android.graphics.drawable.Drawable
import android.os.Build
import android.os.Process
import android.provider.Settings
import android.view.View
import android.widget.RemoteViews
import com.oneglass.widgets.R
import com.oneglass.widgets.SamsungAppLauncher
import java.util.Calendar

class ScreenTimeWidgetProvider : AppWidgetProvider() {

    private data class AppUsageRow(
        val label: String,
        val durationMs: Long,
        val icon: Bitmap?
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
                views.setTextViewText(R.id.screentime_total, "—")
                views.setViewVisibility(R.id.screentime_permission_box, View.VISIBLE)
                views.setViewVisibility(R.id.screentime_apps_container, View.GONE)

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
            views.setTextViewText(R.id.screentime_total, formatDuration(totalMs))

            val iconIds = intArrayOf(R.id.app_icon_1, R.id.app_icon_2, R.id.app_icon_3)
            val nameIds = intArrayOf(R.id.app_name_1, R.id.app_name_2, R.id.app_name_3)
            val timeIds = intArrayOf(R.id.app_time_1, R.id.app_time_2, R.id.app_time_3)

            for (i in 0 until 3) {
                val row = topApps.getOrNull(i)
                if (row != null) {
                    views.setTextViewText(nameIds[i], row.label)
                    views.setTextViewText(timeIds[i], formatDuration(row.durationMs))
                    if (row.icon != null) {
                        views.setImageViewBitmap(iconIds[i], row.icon)
                    } else {
                        views.setImageViewResource(iconIds[i], R.drawable.ic_apps)
                    }
                } else {
                    views.setTextViewText(nameIds[i], "—")
                    views.setTextViewText(timeIds[i], "")
                    views.setImageViewResource(iconIds[i], R.drawable.ic_apps)
                }
            }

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

        private fun queryTodayUsage(context: Context): Pair<List<AppUsageRow>, Long> {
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
                if (stats.isNullOrEmpty()) return emptyList<AppUsageRow>() to 0L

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
                    // Only count launchable user apps so system services don't pollute list
                    if (pm.getLaunchIntentForPackage(pkg) == null) continue
                    aggregated[pkg] = (aggregated[pkg] ?: 0L) + ms
                }

                val totalMs = aggregated.values.sum()
                val top3 = aggregated.entries
                    .sortedByDescending { it.value }
                    .take(3)
                    .mapNotNull { (pkg, ms) ->
                        resolveAppRow(pm, pkg, ms)
                    }

                top3 to totalMs
            } catch (_: Exception) {
                emptyList<AppUsageRow>() to 0L
            }
        }

        private fun resolveAppRow(pm: PackageManager, pkg: String, ms: Long): AppUsageRow? {
            return try {
                val appInfo = pm.getApplicationInfo(pkg, 0)
                val humanLabel = pm.getApplicationLabel(appInfo).toString().trim()
                    .ifEmpty { pkg.substringAfterLast('.') }
                val iconDrawable = pm.getApplicationIcon(appInfo)
                val bitmap = drawableToCircularBitmap(iconDrawable, 72)
                AppUsageRow(label = humanLabel, durationMs = ms, icon = bitmap)
            } catch (_: Exception) {
                null
            }
        }

        private fun drawableToCircularBitmap(drawable: Drawable, sizePx: Int): Bitmap {
            val output = Bitmap.createBitmap(sizePx, sizePx, Bitmap.Config.ARGB_8888)
            val canvas = Canvas(output)
            val clipPath = Path().apply {
                addOval(RectF(0f, 0f, sizePx.toFloat(), sizePx.toFloat()), Path.Direction.CW)
            }
            canvas.clipPath(clipPath)
            if (drawable is BitmapDrawable && drawable.bitmap != null) {
                val src = drawable.bitmap
                val dst = RectF(0f, 0f, sizePx.toFloat(), sizePx.toFloat())
                canvas.drawBitmap(src, null, dst, null)
            } else {
                drawable.setBounds(0, 0, sizePx, sizePx)
                drawable.draw(canvas)
            }
            return output
        }

        private fun formatDuration(ms: Long): String {
            val totalMinutes = (ms / 60_000L).toInt()
            if (totalMinutes <= 0) return "0 м"
            val hours = totalMinutes / 60
            val mins = totalMinutes % 60
            return if (hours > 0) "$hours ч $mins м" else "$mins м"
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
