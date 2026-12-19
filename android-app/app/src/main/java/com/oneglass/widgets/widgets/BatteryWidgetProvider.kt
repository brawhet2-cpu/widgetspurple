package com.oneglass.widgets.widgets

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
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
            views.setTextViewText(R.id.battery_status, if (isCharging) "Зарядка" else "Батарея")
            views.setTextViewText(R.id.battery_percent, "$pct%")
            views.setProgressBar(R.id.battery_progress, 100, pct, false)

            views.setImageViewResource(
                R.id.battery_icon,
                if (isCharging) R.drawable.ic_bolt_white else R.drawable.ic_battery_glyph
            )
            views.setInt(
                R.id.battery_icon,
                "setBackgroundResource",
                if (isCharging) R.drawable.bg_glass_well_active else R.drawable.bg_glass_well
            )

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
