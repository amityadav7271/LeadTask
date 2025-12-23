package com.leadtask

import android.app.KeyguardManager
import android.app.NotificationManager
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.Bundle
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.view.WindowManager
import android.widget.Button
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity

class FullScreenNotificationActivity : AppCompatActivity() {

    private var vibrator: Vibrator? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
            setShowWhenLocked(true)
            setTurnScreenOn(true)
            val keyguardManager = getSystemService(Context.KEYGUARD_SERVICE) as KeyguardManager
            keyguardManager.requestDismissKeyguard(this, null)
        } else {
            @Suppress("DEPRECATION")
            window.addFlags(
                WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or
                WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON or
                WindowManager.LayoutParams.FLAG_DISMISS_KEYGUARD
            )
        }

        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)

        setContentView(R.layout.activity_fullscreen_notification)

        val leadName = intent.getStringExtra("leadName") ?: "New Lead"
        val location = intent.getStringExtra("location") ?: "Unknown Location"
        val matchScore = intent.getStringExtra("matchScore") ?: "75"

        setupUI(leadName, location, matchScore)

        startVibration()
    }

    private fun setupUI(leadName: String, location: String, matchScore: String) {
        findViewById<TextView>(R.id.tvLeadName).text = leadName
        findViewById<TextView>(R.id.tvLocation).text = location
        findViewById<TextView>(R.id.tvMatchScore).text = "$matchScore% Match"

        val initials = leadName.split(" ")
            .mapNotNull { it.firstOrNull()?.uppercaseChar() }
            .take(2)
            .joinToString("")
        findViewById<TextView>(R.id.tvAvatar).text = initials

        findViewById<Button>(R.id.btnAccept).setOnClickListener {
            handleAction("accept")
        }

        findViewById<Button>(R.id.btnDecline).setOnClickListener {
            handleAction("decline")
        }
    }

    private fun handleAction(action: String) {
        stopVibration()
        cancelNotifications()

        val intent = Intent(this, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            putExtra("notificationAction", action)
            putExtra("leadId", this@FullScreenNotificationActivity.intent.getStringExtra("leadId"))
            putExtra("leadName", this@FullScreenNotificationActivity.intent.getStringExtra("leadName"))
            putExtra("location", this@FullScreenNotificationActivity.intent.getStringExtra("location"))
            putExtra("matchScore", this@FullScreenNotificationActivity.intent.getStringExtra("matchScore"))
            putExtra("phone", this@FullScreenNotificationActivity.intent.getStringExtra("phone"))
            putExtra("email", this@FullScreenNotificationActivity.intent.getStringExtra("email"))
            putExtra("latitude", this@FullScreenNotificationActivity.intent.getStringExtra("latitude"))
            putExtra("longitude", this@FullScreenNotificationActivity.intent.getStringExtra("longitude"))
        }
        startActivity(intent)
        finish()
    }

    private fun startVibration() {
        vibrator = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            val vibratorManager = getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as VibratorManager
            vibratorManager.defaultVibrator
        } else {
            @Suppress("DEPRECATION")
            getSystemService(Context.VIBRATOR_SERVICE) as Vibrator
        }

        val pattern = longArrayOf(0, 500, 200, 500, 200, 500)

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            vibrator?.vibrate(VibrationEffect.createWaveform(pattern, 0))
        } else {
            @Suppress("DEPRECATION")
            vibrator?.vibrate(pattern, 0)
        }
    }

    private fun stopVibration() {
        vibrator?.cancel()
    }

    private fun cancelNotifications() {
        val notificationManager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        notificationManager.cancelAll()
    }

    override fun onDestroy() {
        super.onDestroy()
        stopVibration()
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
    }
}
