package com.oneglass.widgets

import android.Manifest
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import com.oneglass.widgets.widgets.AnalogClockWidgetProvider
import com.oneglass.widgets.widgets.BatteryWidgetProvider
import com.oneglass.widgets.widgets.DeviceCareWidgetProvider
import com.oneglass.widgets.widgets.QuickPowerWidgetProvider
import com.oneglass.widgets.widgets.ScreenTimeWidgetProvider
import com.oneglass.widgets.widgets.SleepWidgetProvider
import com.oneglass.widgets.widgets.WeatherClockWidgetProvider

class MainActivity : AppCompatActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        val prefs = getSharedPreferences("oneglass_prefs", MODE_PRIVATE)
        val cityInput = findViewById<EditText>(R.id.input_city)
        cityInput.setText(prefs.getString("weather_city", "Облучье"))

        findViewById<Button>(R.id.btn_save_city).setOnClickListener {
            val city = cityInput.text.toString().trim().ifEmpty { "Облучье" }
            prefs.edit().putString("weather_city", city).apply()
            sendBroadcast(Intent(this, WeatherClockWidgetProvider::class.java).apply {
                action = WeatherClockWidgetProvider.ACTION_REFRESH_WEATHER
            })
            Toast.makeText(this, "Погода для «$city» обновляется", Toast.LENGTH_SHORT).show()
        }

        findViewById<Button>(R.id.btn_perm_usage).setOnClickListener {
            startActivity(Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS))
        }

        findViewById<Button>(R.id.btn_perm_dnd).setOnClickListener {
            startActivity(Intent(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS))
        }

        findViewById<Button>(R.id.btn_perm_bt).setOnClickListener {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                if (ContextCompat.checkSelfPermission(
                        this,
                        Manifest.permission.BLUETOOTH_CONNECT
                    ) != PackageManager.PERMISSION_GRANTED
                ) {
                    ActivityCompat.requestPermissions(
                        this,
                        arrayOf(Manifest.permission.BLUETOOTH_CONNECT),
                        101
                    )
                } else {
                    Toast.makeText(this, "Доступ к Bluetooth уже выдан", Toast.LENGTH_SHORT).show()
                }
            } else {
                Toast.makeText(this, "Для этой версии Android разрешение не требуется", Toast.LENGTH_SHORT).show()
            }
        }

        val container = findViewById<LinearLayout>(R.id.widget_pin_list)
        val widgets = listOf(
            "Режим «Сон» (2×1)" to SleepWidgetProvider::class.java,
            "Экранное время (2×2)" to ScreenTimeWidgetProvider::class.java,
            "Аналоговые часы (2×2)" to AnalogClockWidgetProvider::class.java,
            "Заряд батареи (2×1)" to BatteryWidgetProvider::class.java,
            "Оптимизация ОЗУ и памяти (4×1)" to DeviceCareWidgetProvider::class.java,
            "Погода и время (4×1)" to WeatherClockWidgetProvider::class.java,
            "Сценарии · Быстрая зарядка (2×1)" to QuickPowerWidgetProvider::class.java
        )

        val manager = AppWidgetManager.getInstance(this)
        widgets.forEach { (title, clazz) ->
            val btn = Button(this).apply {
                text = "+ $title"
                isAllCaps = false
                setTextColor(0xFFF4F5FC.toInt())
                setBackgroundColor(0xFF171825.toInt())
                val lp = LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT,
                    LinearLayout.LayoutParams.WRAP_CONTENT
                )
                lp.topMargin = 14
                layoutParams = lp
                setOnClickListener {
                    val provider = ComponentName(this@MainActivity, clazz)
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && manager.isRequestPinAppWidgetSupported) {
                        manager.requestPinAppWidget(provider, null, null)
                    } else {
                        Toast.makeText(
                            this@MainActivity,
                            "Добавьте виджет через удержание рабочего стола → Виджеты → OneGlass UI",
                            Toast.LENGTH_LONG
                        ).show()
                    }
                }
            }
            container.addView(btn)
        }
    }
}
