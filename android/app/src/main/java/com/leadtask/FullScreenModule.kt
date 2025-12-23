package com.leadtask

import android.content.Intent
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.ReadableMap

class FullScreenModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "FullScreenModule"

    @ReactMethod
    fun showFullScreenNotification(data: ReadableMap) {
        val intent = Intent(reactApplicationContext, FullScreenNotificationActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK
            putExtra("leadId", data.getString("leadId") ?: "")
            putExtra("leadName", data.getString("leadName") ?: "New Lead")
            putExtra("location", data.getString("location") ?: "Unknown")
            putExtra("matchScore", data.getString("matchScore") ?: "75")
            putExtra("phone", data.getString("phone") ?: "")
            putExtra("email", data.getString("email") ?: "")
            putExtra("latitude", data.getString("latitude") ?: "")
            putExtra("longitude", data.getString("longitude") ?: "")
        }
        reactApplicationContext.startActivity(intent)
    }
}
