package com.oneglass.widgets.widgets

import android.app.ActivityManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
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
            // Storage (StatFs)
            val stat = StatFs(Environment.getDataDirectory().path)
            val totalStorageGb = (stat.blockCountLong * stat.blockSizeLong) / (1024.0 * 1024.0 * 1024.0)
            val freeStorageGb = (stat.availableBlocksLong * stat.blockSizeLong) / (1024.0 * 1024.0 * 1024.0)
            val usedStorageGb = (totalStorageGb - freeStorageGb).coerceAtLeast(0.0)
            val storagePct = if (totalStorageGb > 0.0) {
                ((usedStorageGb / totalStorageGb) * 100.0).toInt().coerceIn(5, 100)
            } else {
                50
            }

            // RAM (ActivityManager)
            val am = context.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
            val memInfo = ActivityManager.MemoryInfo()
            am.getMemoryInfo(memInfo)
            val totalRamGb = memInfo.totalMem / (1024.0 * 1024.0 * 1024.0)
            val usedRamGb = (memInfo.totalMem - memInfo.availMem).coerceAtLeast(0L) / (1024.0 * 1024.0 * 1024.0)
            val ramPct = if (totalRamGb > 0.0) {
                ((usedRamGb / totalRamGb) * 100.0).toInt().coerceIn(5, 100)
            } else {
                50
            }

            val ruLocale = Locale("ru")
            val storageText = "${String.format(ruLocale, "%.1f", usedStorageGb)} ГБ / ${Math.round(totalStorageGb)} ГБ"
            val ramText = "${String.format(ruLocale, "%.1f", usedRamGb)} ГБ / ${Math.round(totalRamGb)} ГБ"

            val views = RemoteViews(context.packageName, R.layout.widget_devicecare)
            views.setProgressBar(R.id.storage_progress, 100, storagePct, false)
            views.setTextViewText(R.id.storage_text, storageText)
            views.setProgressBar(R.id.ram_progress, 100, ramPct, false)
            views.setTextViewText(R.id.ram_text, ramText)

            val pi = PendingIntent.getBroadcast(
                context,
                4001,
                Intent(context, DeviceCareWidgetProvider::class.java).apply {
                    action = ACTION_OPTIMIZE_DEVICE
                },
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.devicecare_root, pi)
            views.setOnClickPendingIntent(R.id.devicecare_icon, pi)
            manager.updateAppWidget(widgetId, views)
        }
    }

    override fun onUpdate(context: Context, manager: AppWidgetManager, appWidgetIds: IntArray) {
        appWidgetIds.forEach { updateWidget(context, manager, it) }
    }

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        if (intent.action == ACTION_OPTIMIZE_DEVICE) {
            val manager = AppWidgetManager.getInstance(context)
            val ids = manager.getAppWidgetIds(ComponentName(context, DeviceCareWidgetProvider::class.java))
            ids.forEach { updateWidget(context, manager, it) }
            SamsungAppLauncher.openDeviceCare(context)
        }
    }
}
