# Add project specific ProGuard rules here.
# App native modules (keep NoonApkInstaller @ReactMethod)
-keep class com.noon.quran.** { *; }

# react-native-reanimated
-keep class com.swmansion.reanimated.** { *; }
-keep class com.facebook.react.turbomodule.** { *; }
-keep class com.facebook.react.bridge.** { *; }

# react-native-track-player & KotlinAudio & ExoPlayer
-keep class com.doublesymmetry.** { *; }
-keep class com.google.android.exoplayer2.** { *; }
-dontwarn com.google.android.exoplayer2.**

# react-native-svg & FlashList & AsyncStorage
-keep class com.horcrux.svg.** { *; }
-keep class com.shopify.reactnative.flash_list.** { *; }
-keep class com.reactnativecommunity.asyncstorage.** { *; }

# Expo modules
-keep class expo.modules.** { *; }
-keepclassmembers class * {
    @expo.modules.core.interfaces.ExpoMethod <methods>;
}
