package com.oneglass.widgets.widgets

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.hardware.camera2.CameraCharacteristics
import android.hardware.camera2.CameraManager
import android.os.PowerManager
import android.provider.Settings
import android.widget.RemoteViews
import com.oneglass.widgets.R

class QuickPowerWidgetProvider : AppWidgetProvider() {

    companion object {
        const val ACTION_TOGGLE_POWER = "com.oneglass.widgets.ACTION_TOGGLE_POWER"
        const val ACTION_TOGGLE_TORCH = "com.oneglass.widgets.ACTION_TOGGLE_TORCH"

        fun updateWidget(context: Context, manager: AppWidgetManager, widgetId: Int) {
            val pm = context.getSystemService(Context.POWER_SERVICE) as PowerManager
            val powerSaveOn = pm.isPowerSaveMode
            val prefs = context.getSharedPreferences("oneglass_prefs", Context.MODE_PRIVATE)
            val torchOn = prefs.getBoolean("torch_on", false)

            val views = RemoteViews(context.packageName, R.layout.widget_quickpower)
            views.setInt(
                R.id.btn_power_mode,
                "setBackgroundResource",
                if (powerSaveOn) R.drawable.bg_glass_well_active else R.drawable.bg_glass_well
            )
            views.setInt(
                R.id.btn_torch_slot,
                "setBackgroundResource",
                if (torchOn) R.drawable.bg_glass_well_active else R.drawable.bg_glass_well
            )
            views.setTextViewText(R.id.torch_indicator, if (torchOn) "ON" else "")

            val powerIntent = Intent(context, QuickPowerWidgetProvider::class.java).apply {
                action = ACTION_TOGGLE_POWER
            }
            val powerPi = PendingIntent.getBroadcast(
                context,
                1007,
                powerIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.btn_power_mode, powerPi)

            val torchIntent = Intent(context, QuickPowerWidgetProvider::class.java).apply {
                action = ACTION_TOGGLE_TORCH
            }
            val torchPi = PendingIntent.getBroadcast(
                context,
                1008,
                torchIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.btn_torch_slot, torchPi)

            manager.updateAppWidget(widgetId, views)
        }

        private fun toggleFlashlight(context: Context) {
            try {
                val cm = context.getSystemService(Context.CAMERA_SERVICE) as CameraManager
                val cameraId = cm.cameraIdList.firstOrNull { id ->
                    cm.getCameraCharacteristics(id)
                        .get(CameraCharacteristics.FLASH_INFO_AVAILABLE) == true
                } ?: return

                val prefs = context.getSharedPreferences("oneglass_prefs", Context.MODE_PRIVATE)
                val next = !prefs.getBoolean("torch_on", false)
                cm.setTorchMode(cameraId, next)
                prefs.edit().putBoolean("torch_on", next).apply()
            } catch (_: Exception) {
                // Ignore if device has no flash or camera busy
            }
        }
    }

    override fun onUpdate(context: Context, manager: AppWidgetManager, appWidgetIds: IntArray) {
        appWidgetIds.forEach { updateWidget(context, manager, it) }
    }

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        when (intent.action) {
            ACTION_TOGGLE_POWER -> {
                val batteryIntent = Intent(Settings.ACTION_BATTERY_SAVER_SETTINGS).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                context.startActivity(batteryIntent)
            }
            ACTION_TOGGLE_TORCH -> {
                toggleFlashlight(context)
            }
        }
        if (intent.action == ACTION_TOGGLE_POWER || intent.action == ACTION_TOGGLE_TORCH) {
            val manager = AppWidgetManager.getInstance(context)
            val ids = manager.getAppWidgetIds(ComponentName(context, QuickPowerWidgetProvider::class.java))
            ids.forEach { updateWidget(context, manager, it) }
        }
    }
}
