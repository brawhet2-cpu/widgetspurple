package com.oneglass.widgets.widgets

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews
import com.oneglass.widgets.R
import com.oneglass.widgets.SamsungAppLauncher

class AnalogClockWidgetProvider : AppWidgetProvider() {

    companion object {
        const val ACTION_OPEN_CLOCK = "com.oneglass.widgets.ACTION_OPEN_CLOCK"
    }

    override fun onUpdate(context: Context, manager: AppWidgetManager, appWidgetIds: IntArray) {
        appWidgetIds.forEach { id ->
            val views = RemoteViews(context.packageName, R.layout.widget_clock)
            val openIntent = Intent(context, AnalogClockWidgetProvider::class.java).apply {
                action = ACTION_OPEN_CLOCK
            }
            val pi = PendingIntent.getBroadcast(
                context,
                1001,
                openIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.clock_root, pi)
            manager.updateAppWidget(id, views)
        }
    }

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        if (intent.action == ACTION_OPEN_CLOCK) {
            SamsungAppLauncher.openClock(context)
        }
    }
}
