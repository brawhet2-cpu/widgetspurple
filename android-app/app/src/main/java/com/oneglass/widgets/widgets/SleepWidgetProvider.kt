package com.oneglass.widgets.widgets

import android.app.NotificationManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.provider.Settings
import android.view.View
import android.widget.RemoteViews
import com.oneglass.widgets.R

class SleepWidgetProvider : AppWidgetProvider() {

    companion object {
        const val ACTION_TOGGLE_SLEEP = "com.oneglass.widgets.ACTION_TOGGLE_SLEEP"

        fun isDndGranted(context: Context): Boolean {
            val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            return nm.isNotificationPolicyAccessGranted
        }

        fun updateWidget(context: Context, manager: AppWidgetManager, widgetId: Int) {
            val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            val dndActive = nm.currentInterruptionFilter != NotificationManager.INTERRUPTION_FILTER_ALL

            val views = RemoteViews(context.packageName, R.layout.widget_sleep)
            views.setInt(
                R.id.sleep_icon,
                "setBackgroundResource",
                if (dndActive) R.drawable.bg_glass_well_active else R.drawable.bg_glass_well
            )
            views.setViewVisibility(R.id.sleep_active_dot, if (dndActive) View.VISIBLE else View.GONE)
            views.setTextViewText(R.id.sleep_title, "Сон")
            views.setTextViewText(R.id.sleep_status, if (dndActive) "Вкл." else "Выкл.")

            val pi = PendingIntent.getBroadcast(
                context,
                6001,
                Intent(context, SleepWidgetProvider::class.java).apply {
                    action = ACTION_TOGGLE_SLEEP
                },
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.sleep_root, pi)
            manager.updateAppWidget(widgetId, views)
        }
    }

    override fun onUpdate(context: Context, manager: AppWidgetManager, appWidgetIds: IntArray) {
        appWidgetIds.forEach { updateWidget(context, manager, it) }
    }

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        if (intent.action == ACTION_TOGGLE_SLEEP) {
            val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            if (nm.isNotificationPolicyAccessGranted) {
                val currentlyOn =
                    nm.currentInterruptionFilter != NotificationManager.INTERRUPTION_FILTER_ALL
                nm.setInterruptionFilter(
                    if (currentlyOn) NotificationManager.INTERRUPTION_FILTER_ALL
                    else NotificationManager.INTERRUPTION_FILTER_PRIORITY
                )
            } else {
                val settingsIntent = Intent(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                context.startActivity(settingsIntent)
            }

            // Immediately refresh widget UI
            val manager = AppWidgetManager.getInstance(context)
            val ids = manager.getAppWidgetIds(ComponentName(context, SleepWidgetProvider::class.java))
            ids.forEach { updateWidget(context, manager, it) }
        }
    }
}
