package com.oneglass.widgets

import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Intent
import android.graphics.Color
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import android.view.Gravity
import android.view.View
import android.widget.AdapterView
import android.widget.ArrayAdapter
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.Spinner
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import com.oneglass.widgets.widgets.AnalogClockWidgetProvider
import com.oneglass.widgets.widgets.BatteryWidgetProvider
import com.oneglass.widgets.widgets.DeviceCareWidgetProvider
import com.oneglass.widgets.widgets.Scenario1WidgetProvider
import com.oneglass.widgets.widgets.Scenario2WidgetProvider
import com.oneglass.widgets.widgets.ScenarioWidgetHelper
import com.oneglass.widgets.widgets.ScreenTimeWidgetProvider
import com.oneglass.widgets.widgets.SleepWidgetProvider
import com.oneglass.widgets.widgets.WeatherClockWidgetProvider

class MainActivity : AppCompatActivity() {

    private data class AppEntry(val label: String, val packageName: String)

    private val actionKeys = listOf(
        ScenarioWidgetHelper.ACTION_SAMSUNG_ROUTINES,
        ScenarioWidgetHelper.ACTION_WIFI_PANEL,
        ScenarioWidgetHelper.ACTION_BLUETOOTH,
        ScenarioWidgetHelper.ACTION_RINGER_TOGGLE,
        ScenarioWidgetHelper.ACTION_LAUNCH_APP
    )

    private val actionLabels = listOf(
        "Режимы и сценарии Samsung",
        "Панель Wi-Fi",
        "Настройки Bluetooth",
        "Без звука / Вибрация",
        "Запуск выбранного приложения"
    )

    private var installedApps: List<AppEntry> = emptyList()

    private lateinit var statusPermUsage: TextView
    private lateinit var statusPermDnd: TextView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        val prefs = getSharedPreferences("oneglass_prefs", MODE_PRIVATE)

        statusPermUsage = findViewById(R.id.status_perm_usage)
        statusPermDnd = findViewById(R.id.status_perm_dnd)

        findViewById<View>(R.id.btn_perm_usage).setOnClickListener {
            startActivity(Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS))
        }

        findViewById<View>(R.id.btn_perm_dnd).setOnClickListener {
            startActivity(Intent(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS))
        }

        // Weather City Config
        val cityInput = findViewById<EditText>(R.id.input_city)
        cityInput.setText(prefs.getString("weather_city", "Облучье"))

        findViewById<View>(R.id.btn_save_city).setOnClickListener {
            val city = cityInput.text.toString().trim().ifEmpty { "Облучье" }
            prefs.edit().putString("weather_city", city).apply()
            sendBroadcast(Intent(this, WeatherClockWidgetProvider::class.java).apply {
                action = WeatherClockWidgetProvider.ACTION_REFRESH_WEATHER
            })
            Toast.makeText(this, "Погода для «$city» обновляется", Toast.LENGTH_SHORT).show()
        }

        // Load installed launchable apps for Scenario 1 & 2 app picker
        installedApps = loadInstalledApps()

        val title1Input = findViewById<EditText>(R.id.input_scenario1_title)
        val action1Spinner = findViewById<Spinner>(R.id.spinner_scenario1_action)
        val app1Spinner = findViewById<Spinner>(R.id.spinner_scenario1_app)

        val title2Input = findViewById<EditText>(R.id.input_scenario2_title)
        val action2Spinner = findViewById<Spinner>(R.id.spinner_scenario2_action)
        val app2Spinner = findViewById<Spinner>(R.id.spinner_scenario2_app)

        setupScenarioControls(
            slot = 1,
            titleInput = title1Input,
            actionSpinner = action1Spinner,
            appSpinner = app1Spinner
        )

        setupScenarioControls(
            slot = 2,
            titleInput = title2Input,
            actionSpinner = action2Spinner,
            appSpinner = app2Spinner
        )

        findViewById<View>(R.id.btn_save_scenarios).setOnClickListener {
            saveScenario(1, title1Input, action1Spinner, app1Spinner)
            saveScenario(2, title2Input, action2Spinner, app2Spinner)
            refreshAllWidgets()
            Toast.makeText(this, "Сценарии сохранены и виджеты обновлены", Toast.LENGTH_SHORT).show()
        }

        setupPinWidgetButtons()
    }

    override fun onResume() {
        super.onResume()
        updatePermissionIndicators()
        refreshAllWidgets()
    }

    private fun updatePermissionIndicators() {
        val usageOk = ScreenTimeWidgetProvider.hasUsageAccess(this)
        statusPermUsage.text = if (usageOk) "Выдано" else "Не выдано"
        statusPermUsage.setTextColor(
            if (usageOk) Color.parseColor("#B9A2FF") else Color.parseColor("#CCFFFFFF")
        )

        val dndOk = SleepWidgetProvider.isDndGranted(this)
        statusPermDnd.text = if (dndOk) "Выдано" else "Не выдано"
        statusPermDnd.setTextColor(
            if (dndOk) Color.parseColor("#B9A2FF") else Color.parseColor("#CCFFFFFF")
        )
    }

    private fun setupScenarioControls(
        slot: Int,
        titleInput: EditText,
        actionSpinner: Spinner,
        appSpinner: Spinner
    ) {
        titleInput.setText(ScenarioWidgetHelper.getTitle(this, slot))

        val actionAdapter = ArrayAdapter(this, R.layout.item_spinner_dark, actionLabels)
        actionAdapter.setDropDownViewResource(R.layout.item_spinner_dark)
        actionSpinner.adapter = actionAdapter

        val savedAction = ScenarioWidgetHelper.getActionType(this, slot)
        val actionIdx = actionKeys.indexOf(savedAction).coerceAtLeast(0)
        actionSpinner.setSelection(actionIdx)

        val appLabels = installedApps.map { it.label }.ifEmpty { listOf("Нет приложений") }
        val appAdapter = ArrayAdapter(this, R.layout.item_spinner_dark, appLabels)
        appAdapter.setDropDownViewResource(R.layout.item_spinner_dark)
        appSpinner.adapter = appAdapter

        val savedPkg = ScenarioWidgetHelper.getTargetPackage(this, slot)
        val appIdx = installedApps.indexOfFirst { it.packageName == savedPkg }.coerceAtLeast(0)
        appSpinner.setSelection(appIdx)

        appSpinner.visibility =
            if (savedAction == ScenarioWidgetHelper.ACTION_LAUNCH_APP) View.VISIBLE else View.GONE

        actionSpinner.onItemSelectedListener = object : AdapterView.OnItemSelectedListener {
            override fun onItemSelected(
                parent: AdapterView<*>?,
                view: View?,
                position: Int,
                id: Long
            ) {
                val chosenKey = actionKeys.getOrElse(position) { ScenarioWidgetHelper.ACTION_SAMSUNG_ROUTINES }
                appSpinner.visibility =
                    if (chosenKey == ScenarioWidgetHelper.ACTION_LAUNCH_APP) View.VISIBLE else View.GONE
            }

            override fun onNothingSelected(parent: AdapterView<*>?) {}
        }
    }

    private fun saveScenario(
        slot: Int,
        titleInput: EditText,
        actionSpinner: Spinner,
        appSpinner: Spinner
    ) {
        val prefs = getSharedPreferences("oneglass_prefs", MODE_PRIVATE)
        val defaultTitle = if (slot == 1) "Быстрая зарядка" else "Без звука"
        val title = titleInput.text.toString().trim().ifEmpty { defaultTitle }
        val actionKey = actionKeys.getOrElse(actionSpinner.selectedItemPosition) {
            ScenarioWidgetHelper.ACTION_SAMSUNG_ROUTINES
        }
        val targetPkg = if (actionKey == ScenarioWidgetHelper.ACTION_LAUNCH_APP && installedApps.isNotEmpty()) {
            installedApps.getOrNull(appSpinner.selectedItemPosition)?.packageName ?: ""
        } else {
            ""
        }

        prefs.edit()
            .putString("scenario_${slot}_title", title)
            .putString("scenario_${slot}_action", actionKey)
            .putString("scenario_${slot}_pkg", targetPkg)
            .apply()
    }

    private fun loadInstalledApps(): List<AppEntry> {
        return try {
            val pm = packageManager
            val mainIntent = Intent(Intent.ACTION_MAIN, null).apply {
                addCategory(Intent.CATEGORY_LAUNCHER)
            }
            val resolved = pm.queryIntentActivities(mainIntent, 0)
            resolved
                .mapNotNull { info ->
                    val pkg = info.activityInfo?.packageName ?: return@mapNotNull null
                    if (pkg == packageName) return@mapNotNull null
                    val label = info.loadLabel(pm)?.toString()?.trim().orEmpty()
                    if (label.isEmpty()) return@mapNotNull null
                    AppEntry(label = label, packageName = pkg)
                }
                .distinctBy { it.packageName }
                .sortedBy { it.label.lowercase() }
        } catch (_: Exception) {
            emptyList()
        }
    }

    private fun setupPinWidgetButtons() {
        val container = findViewById<LinearLayout>(R.id.widget_pin_list)
        val widgets = listOf(
            "1. Часы (2×2)" to AnalogClockWidgetProvider::class.java,
            "2. Экранное время (2×2)" to ScreenTimeWidgetProvider::class.java,
            "3. Батарея (2×1)" to BatteryWidgetProvider::class.java,
            "4. Оптимизация ОЗУ и памяти (4×1)" to DeviceCareWidgetProvider::class.java,
            "5. Погода и время (4×1)" to WeatherClockWidgetProvider::class.java,
            "6. Режим «Сон» (2×1)" to SleepWidgetProvider::class.java,
            "7. Сценарий 1 (2×1)" to Scenario1WidgetProvider::class.java,
            "8. Сценарий 2 (2×1)" to Scenario2WidgetProvider::class.java
        )

        val manager = AppWidgetManager.getInstance(this)
        val density = resources.displayMetrics.density

        widgets.forEach { (title, clazz) ->
            val btn = TextView(this).apply {
                text = "+  $title"
                setTextColor(Color.WHITE)
                textSize = 14f
                gravity = Gravity.CENTER_VERTICAL
                setBackgroundResource(R.drawable.bg_glass_pill_control)
                val padH = (14 * density).toInt()
                val padV = (12 * density).toInt()
                setPadding(padH, padV, padH, padV)
                val lp = LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT,
                    LinearLayout.LayoutParams.WRAP_CONTENT
                )
                lp.topMargin = (8 * density).toInt()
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

    private fun refreshAllWidgets() {
        val manager = AppWidgetManager.getInstance(this)

        manager.getAppWidgetIds(ComponentName(this, ScreenTimeWidgetProvider::class.java))
            .forEach { ScreenTimeWidgetProvider.updateWidget(this, manager, it) }

        manager.getAppWidgetIds(ComponentName(this, BatteryWidgetProvider::class.java))
            .forEach { BatteryWidgetProvider.updateWidget(this, manager, it) }

        manager.getAppWidgetIds(ComponentName(this, DeviceCareWidgetProvider::class.java))
            .forEach { DeviceCareWidgetProvider.updateWidget(this, manager, it) }

        manager.getAppWidgetIds(ComponentName(this, WeatherClockWidgetProvider::class.java))
            .forEach { WeatherClockWidgetProvider.renderCached(this, manager, it) }

        manager.getAppWidgetIds(ComponentName(this, SleepWidgetProvider::class.java))
            .forEach { SleepWidgetProvider.updateWidget(this, manager, it) }

        manager.getAppWidgetIds(ComponentName(this, Scenario1WidgetProvider::class.java))
            .forEach {
                ScenarioWidgetHelper.updateWidget(
                    this,
                    manager,
                    it,
                    1,
                    Scenario1WidgetProvider::class.java,
                    Scenario1WidgetProvider.ACTION_RUN_SCENARIO_1,
                    7001
                )
            }

        manager.getAppWidgetIds(ComponentName(this, Scenario2WidgetProvider::class.java))
            .forEach {
                ScenarioWidgetHelper.updateWidget(
                    this,
                    manager,
                    it,
                    2,
                    Scenario2WidgetProvider::class.java,
                    Scenario2WidgetProvider.ACTION_RUN_SCENARIO_2,
                    8001
                )
            }
    }
}
