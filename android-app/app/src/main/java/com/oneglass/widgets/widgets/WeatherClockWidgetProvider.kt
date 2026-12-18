package com.oneglass.widgets.widgets

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews
import com.oneglass.widgets.R
import com.oneglass.widgets.SamsungAppLauncher
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder
import java.util.concurrent.Executors

class WeatherClockWidgetProvider : AppWidgetProvider() {

    companion object {
        const val ACTION_REFRESH_WEATHER = "com.oneglass.widgets.ACTION_REFRESH_WEATHER"
        const val ACTION_OPEN_WEATHER = "com.oneglass.widgets.ACTION_OPEN_WEATHER"
        const val ACTION_OPEN_WEATHER_CLOCK = "com.oneglass.widgets.ACTION_OPEN_WEATHER_CLOCK"
        private val executor = Executors.newSingleThreadExecutor()

        fun renderCached(context: Context, manager: AppWidgetManager, widgetId: Int) {
            val prefs = context.getSharedPreferences("oneglass_prefs", Context.MODE_PRIVATE)
            val city = prefs.getString("weather_city", "Облучье") ?: "Облучье"
            val temp = prefs.getString("weather_temp_cached", "--°") ?: "--°"

            val views = RemoteViews(context.packageName, R.layout.widget_weather)
            views.setTextViewText(R.id.weather_city, city)
            views.setTextViewText(R.id.weather_temp, temp)

            val weatherPi = PendingIntent.getBroadcast(
                context,
                1006,
                Intent(context, WeatherClockWidgetProvider::class.java).apply {
                    action = ACTION_OPEN_WEATHER
                },
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.weather_icon, weatherPi)
            views.setOnClickPendingIntent(R.id.weather_info_section, weatherPi)

            val clockPi = PendingIntent.getBroadcast(
                context,
                1010,
                Intent(context, WeatherClockWidgetProvider::class.java).apply {
                    action = ACTION_OPEN_WEATHER_CLOCK
                },
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.weather_clock_section, clockPi)

            manager.updateAppWidget(widgetId, views)
        }

        fun fetchAndRefresh(context: Context, onDone: () -> Unit) {
            executor.execute {
                try {
                    val prefs = context.getSharedPreferences("oneglass_prefs", Context.MODE_PRIVATE)
                    val city = prefs.getString("weather_city", "Облучье") ?: "Облучье"
                    val encodedCity = URLEncoder.encode(city, "UTF-8")

                    val geoUrl = URL("https://geocoding-api.open-meteo.com/v1/search?name=$encodedCity&count=1&language=ru&format=json")
                    val geoJson = JSONObject(readUrl(geoUrl))
                    val results = geoJson.optJSONArray("results")
                    if (results != null && results.length() > 0) {
                        val first = results.getJSONObject(0)
                        val lat = first.getDouble("latitude")
                        val lon = first.getDouble("longitude")
                        val resolvedName = first.optString("name", city)

                        val weatherUrl = URL("https://api.open-meteo.com/v1/forecast?latitude=$lat&longitude=$lon&current=temperature_2m")
                        val weatherJson = JSONObject(readUrl(weatherUrl))
                        val tempVal = Math.round(
                            weatherJson.getJSONObject("current").getDouble("temperature_2m")
                        )

                        prefs.edit()
                            .putString("weather_city", resolvedName)
                            .putString("weather_temp_cached", "${tempVal}°")
                            .apply()
                    }
                } catch (_: Exception) {
                    // Keep last cached weather if offline
                } finally {
                    val manager = AppWidgetManager.getInstance(context)
                    val ids = manager.getAppWidgetIds(
                        ComponentName(context, WeatherClockWidgetProvider::class.java)
                    )
                    ids.forEach { renderCached(context, manager, it) }
                    onDone()
                }
            }
        }

        private fun readUrl(url: URL): String {
            val conn = (url.openConnection() as HttpURLConnection).apply {
                connectTimeout = 8000
                readTimeout = 8000
                requestMethod = "GET"
            }
            return try {
                conn.inputStream.bufferedReader().use { it.readText() }
            } finally {
                conn.disconnect()
            }
        }
    }

    override fun onUpdate(context: Context, manager: AppWidgetManager, appWidgetIds: IntArray) {
        appWidgetIds.forEach { renderCached(context, manager, it) }
        val pendingResult = goAsync()
        fetchAndRefresh(context) { pendingResult.finish() }
    }

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        when (intent.action) {
            ACTION_REFRESH_WEATHER -> {
                val pendingResult = goAsync()
                fetchAndRefresh(context) { pendingResult.finish() }
            }
            ACTION_OPEN_WEATHER -> {
                SamsungAppLauncher.openWeather(context)
                val pendingResult = goAsync()
                fetchAndRefresh(context) { pendingResult.finish() }
            }
            ACTION_OPEN_WEATHER_CLOCK -> {
                SamsungAppLauncher.openClock(context)
            }
        }
    }
}
