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

class QuickPowerWidgetProvider : AppWidgetProvider() {

    companion object {
        const val ACTION_OPEN_ROUTINES_FAST_CHARGE =
            "com.oneglass.widgets.ACTION_OPEN_ROUTINES_FAST_CHARGE"
        const val ACTION_OPEN_ROUTINES_SLOT =
            "com.oneglass.widgets.ACTION_OPEN_ROUTINES_SLOT"

        fun updateWidget(context: Context, manager: AppWidgetManager, widgetId: Int) {
            val prefs = context.getSharedPreferences("oneglass_prefs", Context.MODE_PRIVATE)
            val routineToggled = prefs.getBoolean("fast_charge_routine_active", true)

            // Also detect live charging status from system battery broadcast
            val sticky = context.registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
            val status = sticky?.getIntExtra(BatteryManager.EXTRA_STATUS, -1) ?: -1
            val isCharging = status == BatteryManager.BATTERY_STATUS_CHARGING ||
                status == BatteryManager.BATTERY_STATUS_FULL

            val views = RemoteViews(context.packageName, R.layout.widget_quickpower)
            views.setInt(
                R.id.btn_power_mode,
                "setBackgroundResource",
                if (routineToggled || isCharging) R.drawable.bg_glass_well_active
                else R.drawable.bg_glass_well
            )
            views.setInt(R.id.btn_torch_slot, "setBackgroundResource", R.drawable.bg_glass_well)
            views.setTextViewText(R.id.torch_indicator, "")

            val fastChargePi = PendingIntent.getBroadcast(
                context,
                1007,
                Intent(context, QuickPowerWidgetProvider::class.java).apply {
                    action = ACTION_OPEN_ROUTINES_FAST_CHARGE
                },
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.btn_power_mode, fastChargePi)

            val slotPi = PendingIntent.getBroadcast(
                context,
                1008,
                Intent(context, QuickPowerWidgetProvider::class.java).apply {
                    action = ACTION_OPEN_ROUTINES_SLOT
                },
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.btn_torch_slot, slotPi)

            manager.updateAppWidget(widgetId, views)
        }
    }

    override fun onUpdate(context: Context, manager: AppWidgetManager, appWidgetIds: IntArray) {
        appWidgetIds.forEach { updateWidget(context, manager, it) }
    }

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        when (intent.action) {
            ACTION_OPEN_ROUTINES_FAST_CHARGE -> {
                val prefs = context.getSharedPreferences("oneglass_prefs", Context.MODE_PRIVATE)
                val next = !prefs.getBoolean("fast_charge_routine_active", true)
                prefs.edit().putBoolean("fast_charge_routine_active", next).apply()
                SamsungAppLauncher.openModesAndRoutines(context)
                val manager = AppWidgetManager.getInstance(context)
                val ids = manager.getAppWidgetIds(
                    ComponentName(context, QuickPowerWidgetProvider::class.java)
                )
                ids.forEach { updateWidget(context, manager, it) }
            }
            ACTION_OPEN_ROUTINES_SLOT -> {
                SamsungAppLauncher.openModesAndRoutines(context)
            }
        }
    }
}
