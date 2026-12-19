package com.oneglass.widgets.widgets

import android.app.ActivityManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews
import com.oneglass.widgets.R
import com.oneglass.widgets.SamsungAppLauncher
import java.util.Locale

class DeviceCareWidgetProvider : AppWidgetProvider() {

    companion object {
        const val ACTION_OPTIMIZE_DEVICE = "com.oneglass.widgets.ACTION_OPTIMIZE_DEVICE"

        fun updateWidget(context: Context, manager: AppWidgetManager, widgetId: Int) {
            val am = context.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
            val memInfo = ActivityManager.MemoryInfo()
            am.getMemoryInfo(memInfo)

            val availGb = memInfo.availMem / (1024.0 * 1024.0 * 1024.0)
            val ramText = String.format(Locale.US, "ОЗУ: %.1f ГБ своб.", availGb)

            val views = RemoteViews(context.packageName, R.layout.widget_devicecare)
            views.setTextViewText(R.id.devicecare_title, "Оптимизация")
            views.setTextViewText(R.id.devicecare_ram, ramText)

            val pi = PendingIntent.getBroadcast(
                context,
                4001,
                Intent(context, DeviceCareWidgetProvider::class.java).apply {
                    action = ACTION_OPTIMIZE_DEVICE
                },
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.devicecare_root, pi)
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
