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
        private val executor = Executors.newSingleThreadExecutor()

        fun renderCached(context: Context, manager: AppWidgetManager, widgetId: Int) {
            val prefs = context.getSharedPreferences("oneglass_prefs", Context.MODE_PRIVATE)
            val city = prefs.getString("weather_city", "Облучье") ?: "Облучье"
            val temp = prefs.getString("weather_temp_cached", "-2°") ?: "-2°"
            val status = prefs.getString("weather_status_cached", "Пасмурно") ?: "Пасмурно"
            val code = prefs.getInt("weather_code_cached", 3)
            val isDay = prefs.getInt("weather_is_day_cached", 0) == 1

            val views = RemoteViews(context.packageName, R.layout.widget_weather)
            views.setTextViewText(R.id.weather_temp, temp)
            views.setTextViewText(R.id.weather_meta, "$status · $city")
            views.setImageViewResource(R.id.weather_icon, pickWeatherIcon(code, isDay))

            val refreshPi = PendingIntent.getBroadcast(
                context,
                5001,
                Intent(context, WeatherClockWidgetProvider::class.java).apply {
                    action = ACTION_REFRESH_WEATHER
                },
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.weather_icon, refreshPi)

            val openPi = PendingIntent.getBroadcast(
                context,
                5002,
                Intent(context, WeatherClockWidgetProvider::class.java).apply {
                    action = ACTION_OPEN_WEATHER
                },
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.weather_root, openPi)

            manager.updateAppWidget(widgetId, views)
        }

        fun fetchAndRefresh(context: Context, onDone: () -> Unit) {
            executor.execute {
                try {
                    val prefs = context.getSharedPreferences("oneglass_prefs", Context.MODE_PRIVATE)
                    val city = prefs.getString("weather_city", "Облучье") ?: "Облучье"
                    val encodedCity = URLEncoder.encode(city, "UTF-8")

                    val geoUrl = URL(
                        "https://geocoding-api.open-meteo.com/v1/search?name=$encodedCity&count=1&language=ru&format=json"
                    )
                    val geoJson = JSONObject(readUrl(geoUrl))
                    val results = geoJson.optJSONArray("results")
                    if (results != null && results.length() > 0) {
                        val first = results.getJSONObject(0)
                        val lat = first.getDouble("latitude")
                        val lon = first.getDouble("longitude")
                        val resolvedName = first.optString("name", city)

                        val weatherUrl = URL(
                            "https://api.open-meteo.com/v1/forecast?latitude=$lat&longitude=$lon&current=temperature_2m,weather_code,is_day"
                        )
                        val weatherJson = JSONObject(readUrl(weatherUrl))
                        val current = weatherJson.getJSONObject("current")
                        val tempVal = Math.round(current.getDouble("temperature_2m"))
                        val code = current.optInt("weather_code", 3)
                        val isDay = current.optInt("is_day", 0)

                        prefs.edit()
                            .putString("weather_city", resolvedName)
                            .putString("weather_temp_cached", "${tempVal}°")
                            .putString("weather_status_cached", mapWmoStatus(code))
                            .putInt("weather_code_cached", code)
                            .putInt("weather_is_day_cached", isDay)
                            .apply()
                    }
                } catch (_: Exception) {
                    // Keep last cached forecast when offline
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

        private fun mapWmoStatus(code: Int): String {
            return when (code) {
                0 -> "Ясно"
                1, 2 -> "Облачно"
                3 -> "Пасмурно"
                45, 48 -> "Туман"
                51, 53, 55, 61, 63, 65, 80, 81, 82 -> "Дождь"
                71, 73, 75, 77, 85, 86 -> "Снег"
                95, 96, 99 -> "Гроза"
                else -> "Пасмурно"
            }
        }

        private fun pickWeatherIcon(code: Int, isDay: Boolean): Int {
            return when (code) {
                71, 73, 75, 77, 85, 86 -> R.drawable.ic_weather_snow
                51, 53, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99 -> R.drawable.ic_weather_rain
                else -> if (isDay) R.drawable.ic_weather_sun_cloud else R.drawable.ic_weather_cloud_moon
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
        }
    }
}
