package com.oneglass.widgets.widgets

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent

class Scenario1WidgetProvider : AppWidgetProvider() {

    companion object {
        const val ACTION_RUN_SCENARIO_1 = "com.oneglass.widgets.ACTION_RUN_SCENARIO_1"
    }

    override fun onUpdate(context: Context, manager: AppWidgetManager, appWidgetIds: IntArray) {
        appWidgetIds.forEach { id ->
            ScenarioWidgetHelper.updateWidget(
                context = context,
                manager = manager,
                widgetId = id,
                slot = 1,
                providerClass = Scenario1WidgetProvider::class.java,
                broadcastAction = ACTION_RUN_SCENARIO_1,
                requestCode = 7001
            )
        }
    }

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        if (intent.action == ACTION_RUN_SCENARIO_1) {
            ScenarioWidgetHelper.executeAction(
                context = context,
                slot = 1,
                providerClass = Scenario1WidgetProvider::class.java,
                broadcastAction = ACTION_RUN_SCENARIO_1,
                requestCode = 7001
            )
        }
    }
}
