package com.oneglass.widgets.widgets

import android.Manifest
import android.annotation.SuppressLint
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.bluetooth.BluetoothDevice
import android.bluetooth.BluetoothManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.RectF
import android.os.BatteryManager
import android.os.Build
import android.widget.RemoteViews
import androidx.core.content.ContextCompat
import com.oneglass.widgets.R
import com.oneglass.widgets.SamsungAppLauncher

class BatteryWidgetProvider : AppWidgetProvider() {

    companion object {
        const val ACTION_REFRESH_BATTERY = "com.oneglass.widgets.ACTION_REFRESH_BATTERY"

        fun updateWidget(context: Context, manager: AppWidgetManager, widgetId: Int) {
            val bm = context.getSystemService(Context.BATTERY_SERVICE) as BatteryManager
            var phonePct = bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY)
            if (phonePct < 0 || phonePct > 100) {
                val sticky = context.registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
                val level = sticky?.getIntExtra(BatteryManager.EXTRA_LEVEL, 83) ?: 83
                val scale = sticky?.getIntExtra(BatteryManager.EXTRA_SCALE, 100) ?: 100
                phonePct = ((level * 100f) / scale).toInt()
            }

            val btLevel = readConnectedBluetoothBattery(context)
            val bmp = renderBatteryRings(phonePct, btLevel)

            val views = RemoteViews(context.packageName, R.layout.widget_battery)
            views.setImageViewBitmap(R.id.battery_canvas, bmp)

            val refreshIntent = Intent(context, BatteryWidgetProvider::class.java).apply {
                action = ACTION_REFRESH_BATTERY
            }
            val pi = PendingIntent.getBroadcast(
                context,
                1004,
                refreshIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.battery_root, pi)
            manager.updateAppWidget(widgetId, views)
        }

        @SuppressLint("MissingPermission")
        private fun readConnectedBluetoothBattery(context: Context): Int? {
            return try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S &&
                    ContextCompat.checkSelfPermission(
                        context,
                        Manifest.permission.BLUETOOTH_CONNECT
                    ) != PackageManager.PERMISSION_GRANTED
                ) {
                    return null
                }
                val btManager = context.getSystemService(Context.BLUETOOTH_SERVICE) as? BluetoothManager
                val bonded = btManager?.adapter?.bondedDevices ?: return null
                val method = BluetoothDevice::class.java.getMethod("getBatteryLevel")
                for (device in bonded) {
                    val lvl = method.invoke(device) as? Int ?: -1
                    if (lvl in 1..100) return lvl
                }
                null
            } catch (_: Exception) {
                null
            }
        }

        private fun renderBatteryRings(phonePct: Int, btPct: Int?): Bitmap {
            val w = 420
            val h = 180
            val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
            val canvas = Canvas(bmp)

            drawRing(canvas, 118f, 92f, 58f, phonePct, Color.parseColor("#D4D1FA"), showPhone = true)
            drawRing(canvas, 302f, 92f, 58f, btPct, Color.parseColor("#9C99D4"), showPhone = false)
            return bmp
        }

        private fun drawRing(
            canvas: Canvas,
            cx: Float,
            cy: Float,
            r: Float,
            pct: Int?,
            color: Int,
            showPhone: Boolean
        ) {
            val rect = RectF(cx - r, cy - r, cx + r, cy + r)
            val trackPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                style = Paint.Style.STROKE
                strokeWidth = 13f
                strokeCap = Paint.Cap.ROUND
                this.color = Color.argb(46, 220, 222, 246)
            }
            canvas.drawArc(rect, 135f, 270f, false, trackPaint)

            if (pct != null) {
                val activePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                    style = Paint.Style.STROKE
                    strokeWidth = 13f
                    strokeCap = Paint.Cap.ROUND
                    this.color = color
                }
                val sweep = (pct.coerceIn(0, 100) / 100f) * 270f
                canvas.drawArc(rect, 135f, sweep, false, activePaint)

                val iconPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                    this.color = Color.parseColor("#F3F4FC")
                }
                if (showPhone) {
                    canvas.drawRoundRect(
                        RectF(cx - 12f, cy - 28f, cx + 12f, cy + 8f),
                        5f,
                        5f,
                        iconPaint
                    )
                } else {
                    canvas.drawCircle(cx - 10f, cy - 12f, 7f, iconPaint)
                    canvas.drawCircle(cx + 10f, cy - 12f, 7f, iconPaint)
                }

                val textPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                    this.color = Color.parseColor("#F4F5FC")
                    textSize = 34f
                    textAlign = Paint.Align.CENTER
                    isFakeBoldText = true
                }
                canvas.drawText(pct.toString(), cx, cy + 48f, textPaint)
            }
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
