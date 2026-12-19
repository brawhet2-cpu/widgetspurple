package com.oneglass.widgets

import android.content.Context
import android.content.Intent
import android.os.Build
import android.provider.AlarmClock
import android.provider.Settings

object SamsungAppLauncher {

    private const val PKG_ROUTINES = "com.samsung.android.app.routines"
    private const val PKG_DIGITAL_WELLBEING = "com.samsung.android.forest"
    private const val PKG_GOOGLE_WELLBEING = "com.google.android.apps.wellbeing"
    private const val PKG_CLOCK = "com.sec.android.app.clockpackage"
    private const val PKG_DEVICE_CARE = "com.samsung.android.lool"
    private const val PKG_WEATHER_DAEMON = "com.sec.android.daemonapp"
    private const val PKG_WEATHER_ALT = "com.samsung.android.weather"

    fun openModesAndRoutines(context: Context) {
        if (launchPackage(context, PKG_ROUTINES)) return
        launchFallback(context, Intent(Settings.ACTION_SETTINGS))
    }

    fun openDigitalWellbeing(context: Context) {
        if (launchPackage(context, PKG_DIGITAL_WELLBEING)) return
        if (launchPackage(context, PKG_GOOGLE_WELLBEING)) return
        launchFallback(context, Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS))
    }

    fun openClock(context: Context) {
        if (launchPackage(context, PKG_CLOCK)) return
        launchFallback(context, Intent(AlarmClock.ACTION_SHOW_ALARMS))
    }

    fun openBatteryCare(context: Context) {
        if (launchPackage(context, PKG_DEVICE_CARE)) return
        launchFallback(context, Intent(Intent.ACTION_POWER_USAGE_SUMMARY))
    }

    fun openDeviceCare(context: Context) {
        if (launchPackage(context, PKG_DEVICE_CARE)) return
        launchFallback(context, Intent(Settings.ACTION_INTERNAL_STORAGE_SETTINGS))
    }

    fun openWeather(context: Context) {
        if (launchPackage(context, PKG_WEATHER_DAEMON)) return
        if (launchPackage(context, PKG_WEATHER_ALT)) return
        try {
            val intent = Intent("com.samsung.android.weather.intent.action.DETAIL").apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(intent)
        } catch (_: Exception) {
            // No Samsung weather activity available
        }
    }

    fun openWifiPanel(context: Context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            try {
                val panelIntent = Intent(Settings.Panel.ACTION_WIFI).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                context.startActivity(panelIntent)
                return
            } catch (_: Exception) {
                // fallback below
            }
        }
        launchFallback(context, Intent(Settings.ACTION_WIFI_SETTINGS))
    }

    fun openBluetoothSettings(context: Context) {
        launchFallback(context, Intent(Settings.ACTION_BLUETOOTH_SETTINGS))
    }

    fun openAppPackage(context: Context, packageName: String) {
        if (packageName.isNotBlank() && launchPackage(context, packageName)) return
        launchFallback(context, Intent(Settings.ACTION_SETTINGS))
    }

    fun launchPackage(context: Context, packageName: String): Boolean {
        return try {
            val intent = context.packageManager.getLaunchIntentForPackage(packageName)
            if (intent != null) {
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                context.startActivity(intent)
                true
            } else {
                false
            }
        } catch (_: Exception) {
            false
        }
    }

    private fun launchFallback(context: Context, intent: Intent) {
        try {
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            context.startActivity(intent)
        } catch (_: Exception) {
            // Ignore if fallback activity not found
        }
    }
}
