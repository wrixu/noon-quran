package com.noon.quran

import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import androidx.core.content.FileProvider
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import java.io.File

class NoonApkInstallerModule(reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext) {

  override fun getName(): String = "NoonApkInstaller"

  @ReactMethod
  fun getAppVersion(promise: Promise) {
    try {
      val map = Arguments.createMap()
      map.putString("versionName", BuildConfig.VERSION_NAME)
      map.putInt("versionCode", BuildConfig.VERSION_CODE)
      map.putString("applicationId", BuildConfig.APPLICATION_ID)
      promise.resolve(map)
    } catch (e: Exception) {
      promise.reject("VERSION_ERROR", e.message, e)
    }
  }

  @ReactMethod
  fun canRequestPackageInstalls(promise: Promise) {
    try {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
        val allowed = reactApplicationContext.packageManager.canRequestPackageInstalls()
        promise.resolve(allowed)
      } else {
        promise.resolve(true)
      }
    } catch (e: Exception) {
      promise.reject("PERMISSION_CHECK_ERROR", e.message, e)
    }
  }

  @ReactMethod
  fun openInstallPermissionSettings(promise: Promise) {
    try {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
        val intent = Intent(
          Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
          Uri.parse("package:" + reactApplicationContext.packageName)
        ).apply {
          addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        reactApplicationContext.startActivity(intent)
        promise.resolve(true)
      } else {
        promise.resolve(true)
      }
    } catch (e: Exception) {
      try {
        val fallback = Intent(
          Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
          Uri.parse("package:" + reactApplicationContext.packageName)
        ).apply {
          addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        reactApplicationContext.startActivity(fallback)
        promise.resolve(true)
      } catch (e2: Exception) {
        promise.reject("SETTINGS_ERROR", e2.message, e2)
      }
    }
  }

  @ReactMethod
  fun installApk(filePath: String, promise: Promise) {
    try {
      val cleanPath = if (filePath.startsWith("file://")) {
        Uri.parse(filePath).path ?: filePath.removePrefix("file://")
      } else {
        filePath
      }

      val apkFile = File(cleanPath)
      if (!apkFile.exists() || apkFile.length() < 10240) {
        promise.reject("INVALID_APK", "ملف التحديث غير موجود أو غير مكتمل")
        return
      }

      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O &&
        !reactApplicationContext.packageManager.canRequestPackageInstalls()
      ) {
        promise.reject("PERMISSION_REQUIRED", "يرجى السماح بتثبيت التحديثات من إعدادات النظام")
        return
      }

      val authority = "${BuildConfig.APPLICATION_ID}.noon.fileprovider"
      val contentUri: Uri = FileProvider.getUriForFile(
        reactApplicationContext,
        authority,
        apkFile
      )

      val installIntent = Intent(Intent.ACTION_VIEW).apply {
        setDataAndType(contentUri, "application/vnd.android.package-archive")
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
      }

      reactApplicationContext.startActivity(installIntent)
      promise.resolve(true)
    } catch (e: Exception) {
      promise.reject("INSTALL_ERROR", e.message, e)
    }
  }
}
