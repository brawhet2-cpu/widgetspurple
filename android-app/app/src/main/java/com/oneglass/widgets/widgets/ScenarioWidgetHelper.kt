package com.oneglass.widgets.widgets

import android.app.NotificationManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.media.AudioManager
import android.provider.Settings
import android.view.View
import android.widget.RemoteViews
import com.oneglass.widgets.R
import com.oneglass.widgets.SamsungAppLauncher

object ScenarioWidgetHelper {

    const val ACTION_SAMSUNG_ROUTINES = "samsung_routines"
    const val ACTION_WIFI_PANEL = "wifi_panel"
    const val ACTION_BLUETOOTH = "bluetooth_settings"
    const val ACTION_RINGER_TOGGLE = "ringer_toggle"
    const val ACTION_LAUNCH_APP = "launch_app"

    fun getTitle(context: Context, slot: Int): String {
        val prefs = context.getSharedPreferences("oneglass_prefs", Context.MODE_PRIVATE)
        val fallback = if (slot == 1) "Быстрая зарядка" else "Без звука"
        return prefs.getString("scenario_${slot}_title", fallback)?.ifBlank { fallback } ?: fallback
    }

    fun getActionType(context: Context, slot: Int): String {
        val prefs = context.getSharedPreferences("oneglass_prefs", Context.MODE_PRIVATE)
        val fallback = if (slot == 1) ACTION_SAMSUNG_ROUTINES else ACTION_RINGER_TOGGLE
        return prefs.getString("scenario_${slot}_action", fallback) ?: fallback
    }

    fun getTargetPackage(context: Context, slot: Int): String {
        val prefs = context.getSharedPreferences("oneglass_prefs", Context.MODE_PRIVATE)
        return prefs.getString("scenario_${slot}_pkg", "") ?: ""
    }

    fun updateWidget(
        context: Context,
        manager: AppWidgetManager,
        widgetId: Int,
        slot: Int,
        providerClass: Class<*>,
        broadcastAction: String,
        requestCode: Int
    ) {
        val title = getTitle(context, slot)
        val actionType = getActionType(context, slot)
        val pkg = getTargetPackage(context, slot)

        val audio = context.getSystemService(Context.AUDIO_SERVICE) as AudioManager
        val ringerMode = audio.ringerMode

        val (iconRes, statusText, isActive) = when (actionType) {
            ACTION_SAMSUNG_ROUTINES -> Triple(R.drawable.ic_bolt_white, "Режимы Samsung", true)
            ACTION_WIFI_PANEL -> Triple(R.drawable.ic_wifi, "Панель Wi-Fi", false)
            ACTION_BLUETOOTH -> Triple(R.drawable.ic_bluetooth, "Bluetooth", false)
            ACTION_RINGER_TOGGLE -> {
                when (ringerMode) {
                    AudioManager.RINGER_MODE_SILENT -> Triple(R.drawable.ic_sound_off, "Без звука", true)
                    AudioManager.RINGER_MODE_VIBRATE -> Triple(R.drawable.ic_sound_off, "Вибрация", true)
                    else -> Triple(R.drawable.ic_sound_off, "Звук вкл.", false)
                }
            }
            ACTION_LAUNCH_APP -> {
                val appName = resolveAppLabel(context, pkg)
                Triple(R.drawable.ic_apps, appName.ifEmpty { "Приложение" }, false)
            }
            else -> Triple(R.drawable.ic_bolt_white, "Нажмите", false)
        }

        val views = RemoteViews(context.packageName, R.layout.widget_scenario)
        views.setTextViewText(R.id.scenario_title, title)
        views.setTextViewText(R.id.scenario_status, statusText)
        views.setImageViewResource(R.id.scenario_icon, iconRes)
        views.setInt(
            R.id.scenario_icon,
            "setBackgroundResource",
            if (isActive) R.drawable.bg_glass_well_active else R.drawable.bg_glass_well
        )
        views.setViewVisibility(R.id.scenario_active_dot, if (isActive) View.VISIBLE else View.GONE)

        val pi = PendingIntent.getBroadcast(
            context,
            requestCode,
            Intent(context, providerClass).apply { action = broadcastAction },
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        views.setOnClickPendingIntent(R.id.scenario_root, pi)
        manager.updateAppWidget(widgetId, views)
    }

    fun executeAction(
        context: Context,
        slot: Int,
        providerClass: Class<*>,
        broadcastAction: String,
        requestCode: Int
    ) {
        val actionType = getActionType(context, slot)
        val pkg = getTargetPackage(context, slot)

        when (actionType) {
            ACTION_SAMSUNG_ROUTINES -> SamsungAppLauncher.openModesAndRoutines(context)
            ACTION_WIFI_PANEL -> SamsungAppLauncher.openWifiPanel(context)
            ACTION_BLUETOOTH -> SamsungAppLauncher.openBluetoothSettings(context)
            ACTION_RINGER_TOGGLE -> toggleRingerMode(context)
            ACTION_LAUNCH_APP -> SamsungAppLauncher.openAppPackage(context, pkg)
            else -> SamsungAppLauncher.openModesAndRoutines(context)
        }

        val manager = AppWidgetManager.getInstance(context)
        val ids = manager.getAppWidgetIds(ComponentName(context, providerClass))
        ids.forEach {
            updateWidget(context, manager, it, slot, providerClass, broadcastAction, requestCode)
        }
    }

    private fun toggleRingerMode(context: Context) {
        try {
            val audio = context.getSystemService(Context.AUDIO_SERVICE) as AudioManager
            val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            val nextMode = when (audio.ringerMode) {
                AudioManager.RINGER_MODE_NORMAL -> AudioManager.RINGER_MODE_VIBRATE
                AudioManager.RINGER_MODE_VIBRATE -> {
                    if (nm.isNotificationPolicyAccessGranted) AudioManager.RINGER_MODE_SILENT
                    else AudioManager.RINGER_MODE_NORMAL
                }
                else -> AudioManager.RINGER_MODE_NORMAL
            }
            audio.ringerMode = nextMode
        } catch (_: SecurityException) {
            val intent = Intent(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(intent)
        } catch (_: Exception) {
            // Ignore audio mode restriction
        }
    }

    private fun resolveAppLabel(context: Context, pkg: String): String {
        if (pkg.isBlank()) return ""
        return try {
            val info = context.packageManager.getApplicationInfo(pkg, 0)
            context.packageManager.getApplicationLabel(info).toString()
        } catch (_: Exception) {
            ""
        }
    }
}
