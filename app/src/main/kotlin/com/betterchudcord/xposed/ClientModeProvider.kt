package com.betterchudcord.xposed

import android.content.ContentProvider
import android.content.ContentValues
import android.content.Context
import android.database.Cursor
import android.net.Uri
import android.os.Bundle

/**
 * Read-only bridge so the LSPosed entry running inside Discord can read the client
 * selection saved by [SettingsActivity] without requiring root access.
 */
class ClientModeProvider : ContentProvider() {

    override fun onCreate(): Boolean = true

    override fun call(method: String, arg: String?, extras: Bundle?): Bundle? {
        if (method != ClientMode.METHOD_GET) return null
        val ctx = context ?: return null
        val prefs = ctx.getSharedPreferences(ClientMode.PREFS, Context.MODE_PRIVATE)
        val mode = prefs.getString(ClientMode.KEY, "") ?: ""
        return Bundle().apply { putString(ClientMode.KEY, mode) }
    }

    override fun query(
        uri: Uri,
        projection: Array<out String>?,
        selection: String?,
        selectionArgs: Array<out String>?,
        sortOrder: String?,
    ): Cursor? = null

    override fun getType(uri: Uri): String? = null

    override fun insert(uri: Uri, values: ContentValues?): Uri? = null

    override fun delete(uri: Uri, selection: String?, selectionArgs: Array<out String>?): Int = 0

    override fun update(
        uri: Uri,
        values: ContentValues?,
        selection: String?,
        selectionArgs: Array<out String>?,
    ): Int = 0
}
