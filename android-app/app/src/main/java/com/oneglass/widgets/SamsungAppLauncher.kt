package com.oneglass.widgets

import android.content.ComponentName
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
        if (tryStart(context, Intent("com.samsung.android.app.routines.ACTION_LAUNCH_MODES"))) return
        launchFallback(context, Intent(Settings.ACTION_SETTINGS))
    }

    fun openDigitalWellbeing(context: Context) {
        // 1. Samsung Digital Wellbeing (com.samsung.android.forest)
        if (launchPackage(context, PKG_DIGITAL_WELLBEING)) return
        if (tryStart(context, Intent().apply {
                component = ComponentName(
                    PKG_DIGITAL_WELLBEING,
                    "com.samsung.android.forest.home.HomeActivity"
                )
            })
        ) return
        if (tryStart(context, Intent("com.samsung.android.forest.OPEN_DASHBOARD").apply {
                setPackage(PKG_DIGITAL_WELLBEING)
            })
        ) return
        // 2. Google Digital Wellbeing
        if (launchPackage(context, PKG_GOOGLE_WELLBEING)) return
        // 3. System Digital Wellbeing settings screen
        if (tryStart(context, Intent("android.settings.DIGITAL_WELLBEING_SETTINGS"))) return
        if (tryStart(context, Intent("com.samsung.android.settings.action.DIGITAL_WELLBEING"))) return
        launchFallback(context, Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS))
    }

    fun openClock(context: Context) {
        if (launchPackage(context, PKG_CLOCK)) return
        launchFallback(context, Intent(AlarmClock.ACTION_SHOW_ALARMS))
    }

    fun openBatteryCare(context: Context) {
        if (launchPackage(context, PKG_DEVICE_CARE)) return
        if (tryStart(context, Intent("com.samsung.android.sm.ACTION_BATTERY"))) return
        launchFallback(context, Intent(Intent.ACTION_POWER_USAGE_SUMMARY))
    }

    fun openDeviceCare(context: Context) {
        if (launchPackage(context, PKG_DEVICE_CARE)) return
        if (tryStart(context, Intent("com.samsung.android.sm.ACTION_DASHBOARD"))) return
        if (tryStart(context, Intent("com.samsung.android.sm.ACTION_RAM"))) return
        launchFallback(context, Intent(Settings.ACTION_INTERNAL_STORAGE_SETTINGS))
    }

    fun openWeather(context: Context) {
        if (launchPackage(context, PKG_WEATHER_DAEMON)) return
        if (launchPackage(context, PKG_WEATHER_ALT)) return
        tryStart(context, Intent("com.samsung.android.weather.intent.action.DETAIL"))
    }

    fun openWifiPanel(context: Context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            if (tryStart(context, Intent(Settings.Panel.ACTION_WIFI))) return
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

    private fun tryStart(context: Context, intent: Intent): Boolean {
        return try {
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            context.startActivity(intent)
            true
        } catch (_: Exception) {
            false
        }
    }

    private fun launchFallback(context: Context, intent: Intent) {
        tryStart(context, intent)
    }
}
