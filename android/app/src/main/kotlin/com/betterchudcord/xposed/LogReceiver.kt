package com.betterchudcord.xposed

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import java.io.File

/** Receives the runtime log mirror from the module running inside Discord. */
class LogReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val log = intent.getStringExtra("log") ?: return
        val dir = File(context.filesDir, "runtime")
        if (!dir.exists() && !dir.mkdirs()) return
        val target = File(dir, "phoenix-runtime.log")
        val tmp = File(dir, "phoenix-runtime.log.tmp")
        tmp.writeText(log)
        if (!tmp.renameTo(target)) {
            target.writeText(log)
            tmp.delete()
        }
        context.getSharedPreferences("runtime_log", Context.MODE_PRIVATE)
            .edit()
            .putLong("updated_at", System.currentTimeMillis())
            .commit()
    }
}
