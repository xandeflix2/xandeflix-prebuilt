package com.xandeflix.prebuilt;

import android.app.Activity;
import android.content.pm.ActivityInfo;
import android.content.res.Configuration;
import android.content.Intent;
import android.graphics.Rect;
import android.os.Build;
import android.os.Bundle;
import android.util.Log;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.WebSettings;

import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import androidx.core.graphics.Insets;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.Plugin;
import com.xandeflix.prebuilt.debug.DebugProvisioner;
import com.xandeflix.prebuilt.player.NativeAndroidPlayerPlugin;
import com.xandeflix.prebuilt.player.NativePlayerPlugin;
import com.xandeflix.prebuilt.security.LocalSecureSourceStorePlugin;
import com.xandeflix.prebuilt.security.PendingDeviceReactivationStorePlugin;
import com.xandeflix.prebuilt.source.LargeSourceTransportPlugin;
import com.xandeflix.prebuilt.update.AppUpdatesPlugin;
import com.xandeflix.prebuilt.intro.AppIntroPolicy;
import com.xandeflix.prebuilt.intro.AppIntroController;
import com.xandeflix.prebuilt.intro.AppIntroPlugin;
import androidx.core.splashscreen.SplashScreen;

public class MainActivity extends BridgeActivity {
    private static final AppIntroPolicy.ProcessAdmission INTRO_ADMISSION = new AppIntroPolicy.ProcessAdmission();
    private AppIntroPolicy.Session appIntroSession = new AppIntroPolicy.Session(false);
    private AppIntroController appIntro;
    private boolean appIntroComplete = true;
    private boolean destroying;
    private Runnable introCompletionListener;
    public boolean isAppIntroComplete() { return appIntroComplete; }
    public String appIntroReason() { return appIntroSession.reason().name(); }
    public void whenAppIntroComplete(Runnable listener) {
        if (appIntroComplete) listener.run(); else introCompletionListener = listener;
    }
    // UI-thread only. Weak keys avoid retaining destroyed activity windows.
    private static final java.util.Map<View, Boolean> fullscreenDecorViews = new java.util.WeakHashMap<>();
    public static int phoneUiOrientation(int smallestScreenWidthDp, int uiMode, boolean fullscreen) {
        if (smallestScreenWidthDp <= 0 || smallestScreenWidthDp >= 600
                || (uiMode & Configuration.UI_MODE_TYPE_MASK) == Configuration.UI_MODE_TYPE_TELEVISION) {
            return ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED;
        }
        return fullscreen ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
                : ActivityInfo.SCREEN_ORIENTATION_PORTRAIT;
    }

    static int smallestNormalWindowDp(int widthPixels, int heightPixels, float density, int fallbackDp) {
        if (widthPixels <= 0 || heightPixels <= 0 || !(density > 0) || Float.isInfinite(density)) {
            return fallbackDp;
        }
        return (int) (Math.min(widthPixels, heightPixels) / density);
    }

    private static int smallestNormalWindowDp(Activity activity, Configuration configuration) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R) return configuration.smallestScreenWidthDp;
        Rect bounds = activity.getWindowManager().getMaximumWindowMetrics().getBounds();
        return smallestNormalWindowDp(bounds.width(), bounds.height(),
                activity.getResources().getDisplayMetrics().density, configuration.smallestScreenWidthDp);
    }

    private static boolean isWindowed(Activity activity) {
        // Android includes picture-in-picture in multi-window mode.
        return Build.VERSION.SDK_INT >= Build.VERSION_CODES.N && activity.isInMultiWindowMode();
    }

    static boolean shouldReleaseTabletOrientation(int smallestDp, int uiMode, int requested) {
        return smallestDp >= 600
                && (uiMode & Configuration.UI_MODE_TYPE_MASK) != Configuration.UI_MODE_TYPE_TELEVISION
                && requested != ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED;
    }

    public static void applyPhoneUiOrientation(Activity activity, boolean fullscreen) {
        if (activity == null) return;
        try {
            if (isWindowed(activity)) return;
            Configuration configuration = activity.getResources().getConfiguration();
            int orientation = phoneUiOrientation(smallestNormalWindowDp(activity, configuration),
                    configuration.uiMode, fullscreen);
            if (orientation != ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED
                    && activity.getRequestedOrientation() != orientation) {
                activity.setRequestedOrientation(orientation);
            }
        } catch (Exception ignored) {
        }
    }

    public static boolean shouldUseImmersiveSystemBars(int uiMode) {
        return shouldUseImmersiveSystemBars(uiMode, false);
    }

    public static boolean shouldUseImmersiveSystemBars(int uiMode, boolean fullscreenVideo) {
        return fullscreenVideo
                || (uiMode & Configuration.UI_MODE_TYPE_MASK) == Configuration.UI_MODE_TYPE_TELEVISION;
    }

    public static void applyAppSystemUiPolicy(Window window) {
        if (window == null) return;
        applyAppSystemUiPolicy(window, Boolean.TRUE.equals(fullscreenDecorViews.get(window.getDecorView())));
    }

    public static void applyAppSystemUiPolicy(Window window, boolean fullscreenVideo) {
        if (window == null) {
            return;
        }
        fullscreenDecorViews.put(window.getDecorView(), fullscreenVideo);
        if (!shouldUseImmersiveSystemBars(window.getContext().getResources().getConfiguration().uiMode, fullscreenVideo)) {
            try {
                window.clearFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN);
                View decor = window.getDecorView();
                // Keep edge-to-edge geometry; bindSafeInsets reserves the visible bars once.
                decor.setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                        | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
                WindowCompat.setDecorFitsSystemWindows(window, false);
                window.setStatusBarColor(android.graphics.Color.rgb(11, 15, 24));
                window.setNavigationBarColor(android.graphics.Color.rgb(11, 15, 24));
                WindowInsetsControllerCompat controller = WindowCompat.getInsetsController(window, decor);
                controller.setAppearanceLightStatusBars(false);
                controller.setAppearanceLightNavigationBars(false);
                controller.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_DEFAULT);
                controller.show(WindowInsetsCompat.Type.systemBars());
                ViewCompat.requestApplyInsets(decor);
            } catch (Exception ignored) {
            }
            return;
        }
        try {
            WindowCompat.setDecorFitsSystemWindows(window, false);
            window.setStatusBarColor(android.graphics.Color.TRANSPARENT);
            window.setNavigationBarColor(android.graphics.Color.TRANSPARENT);
            WindowInsetsControllerCompat controller =
                    WindowCompat.getInsetsController(window, window.getDecorView());
            if (controller != null) {
                controller.hide(WindowInsetsCompat.Type.systemBars());
                controller.setSystemBarsBehavior(
                        WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } catch (Exception ignored) {
        }
        ViewCompat.requestApplyInsets(window.getDecorView());
        try {
            View decorView = window.getDecorView();
            if (decorView != null) {
                decorView.setSystemUiVisibility(
                        View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                                | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                                | View.SYSTEM_UI_FLAG_FULLSCREEN);
            }
        } catch (Exception ignored) {
        }
    }

    public static void bindSafeInsets(final View target) {
        if (target == null) {
            return;
        }
        final View insetsRoot = target.getRootView();
        final View contentContainer = insetsRoot.findViewById(android.R.id.content) != null
                ? insetsRoot.findViewById(android.R.id.content)
                : insetsRoot;
        contentContainer.setPadding(0, 0, 0, 0);
        target.setPadding(0, 0, 0, 0);
        // Capacitor's WebView margin handler must not also reserve these insets.
        ViewCompat.setOnApplyWindowInsetsListener(target, null);
        if (target.getLayoutParams() instanceof ViewGroup.MarginLayoutParams) {
            ViewGroup.MarginLayoutParams margins = (ViewGroup.MarginLayoutParams) target.getLayoutParams();
            margins.setMargins(0, 0, 0, 0);
            target.setLayoutParams(margins);
        }
        ViewCompat.setOnApplyWindowInsetsListener(insetsRoot, (view, insets) -> insets);
        ViewCompat.setOnApplyWindowInsetsListener(contentContainer, (view, insets) -> {
            if (shouldUseImmersiveSystemBars(view.getResources().getConfiguration().uiMode,
                    Boolean.TRUE.equals(fullscreenDecorViews.get(insetsRoot)))) {
                view.setPadding(0, 0, 0, 0);
                return insets;
            }
            Insets safe = insets.getInsets(WindowInsetsCompat.Type.systemBars()
                    | WindowInsetsCompat.Type.displayCutout() | WindowInsetsCompat.Type.ime());
            view.setPadding(safe.left, safe.top, safe.right, safe.bottom);
            return WindowInsetsCompat.CONSUMED;
        });
        ViewCompat.requestApplyInsets(contentContainer);
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        SplashScreen.installSplashScreen(this);
        Intent launch = getIntent();
        boolean launcher = launch != null && Intent.ACTION_MAIN.equals(launch.getAction())
                && (launch.hasCategory(Intent.CATEGORY_LAUNCHER) || launch.hasCategory(Intent.CATEGORY_LEANBACK_LAUNCHER));
        boolean admitted = INTRO_ADMISSION.claim(launcher, savedInstanceState != null, launch != null && launch.getData() != null);
        appIntroSession = new AppIntroPolicy.Session(admitted);
        appIntroComplete = !admitted;
        if (!admitted) applyPhoneUiOrientation(this, false);
        Log.i("XF_INTRO07", "ACTIVITY_CREATE eligible=" + admitted + " atMs=" + android.os.SystemClock.elapsedRealtime());
        registerPlugin(AppIntroPlugin.class);
        registerPlugin(NativeAndroidPlayerPlugin.class);
        registerPlugin(NativePlayerPlugin.class);
        registerPlugin(LocalSecureSourceStorePlugin.class);
        registerPlugin(com.xandeflix.prebuilt.security.LocalParentalControlPlugin.class);
        registerPlugin(PendingDeviceReactivationStorePlugin.class);
        registerPlugin(LargeSourceTransportPlugin.class);
        registerPlugin(AppUpdatesPlugin.class);
        registerPlugin(com.xandeflix.prebuilt.network.NetworkStatusPlugin.class);
        registerPlugin(com.xandeflix.prebuilt.artwork.ArtworkCachePlugin.class);
        registerPlugin(com.xandeflix.prebuilt.cast.GoogleCastPlugin.class);
        registerPlugin(com.xandeflix.prebuilt.trailer.PublicTrailerPlugin.class);
        super.onCreate(savedInstanceState);
        applyAppSystemUiPolicy(getWindow(), !appIntroComplete);
        if (getBridge() != null && getBridge().getWebView() != null) {
            if (admitted) getBridge().getWebView().setBackgroundColor(android.graphics.Color.BLACK);
            getBridge().getWebView().getSettings().setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
            bindSafeInsets(getBridge().getWebView());
        }
        Log.i(
                "R2F3B_SECURE_PREFLIGHT",
                LocalSecureSourceStorePlugin.buildSanitizedPreflight(this, true).toString());
        DebugProvisioner.handleIntent(this, getIntent());
        if (admitted) {
            try {
                appIntro = new AppIntroController(this, appIntroSession, this::completeAppIntro);
                appIntro.attach();
            } catch (RuntimeException | OutOfMemoryError error) {
                appIntroSession.finish(AppIntroPolicy.Reason.INITIALIZATION_ERROR);
                completeAppIntro();
            }
        }
    }

    private void completeAppIntro() {
        if (appIntroComplete) return;
        appIntroComplete = true;
        if (!destroying) {
            applyPhoneUiOrientation(this, false);
            applyAppSystemUiPolicy(getWindow(), false);
        }
        Runnable listener = introCompletionListener; introCompletionListener = null;
        if (listener != null) listener.run();
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        if (appIntro != null && !appIntroComplete) appIntro.finish(AppIntroPolicy.Reason.NEW_INTENT, false);
        applyAppSystemUiPolicy(getWindow());
        DebugProvisioner.handleIntent(this, intent);
    }

    private void restoreUiOrientation() {
        if (!appIntroComplete || isWindowed(this)) return;
        try {
            Configuration configuration = getResources().getConfiguration();
            int smallestDp = smallestNormalWindowDp(this, configuration);
            if (smallestDp >= 600) {
                if (shouldReleaseTabletOrientation(smallestDp, configuration.uiMode, getRequestedOrientation())) {
                    setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED);
                }
                return;
            }
            NativeAndroidPlayerPlugin player = nativePlayerPlugin();
            applyPhoneUiOrientation(this, player != null && player.isPreviewFullscreen());
        } catch (RuntimeException ignored) {
        }
    }

    @Override
    public void onConfigurationChanged(Configuration configuration) {
        super.onConfigurationChanged(configuration);
        if (hasWindowFocus()) restoreUiOrientation();
    }

    private boolean isFireTvDevice() {
        return "Amazon".equalsIgnoreCase(Build.MANUFACTURER)
                && (getResources().getConfiguration().uiMode & Configuration.UI_MODE_TYPE_MASK) == Configuration.UI_MODE_TYPE_TELEVISION;
    }

    private void unbindIdleCustomTabsOnFireTv() {
        if (!isFireTvDevice() || getBridge() == null) return;
        try {
            com.getcapacitor.PluginHandle handle = getBridge().getPlugin("Browser");
            if (handle == null || handle.getInstance() == null) return;
            java.lang.reflect.Method pause = handle.getInstance().getClass().getDeclaredMethod("handleOnPause");
            pause.setAccessible(true);
            pause.invoke(handle.getInstance());
        } catch (Throwable ignored) {
            // Optional Fire TV RAM relief; Browser.open() still launches normally without pre-binding.
        }
    }

    @Override
    public void unbindService(android.content.ServiceConnection conn) {
        try {
            super.unbindService(conn);
        } catch (IllegalArgumentException e) {
            if (isFireTvDevice() && e.getMessage() != null && e.getMessage().contains("Service not registered")) {
                Log.i("XF_FIRETV_TRIM", "Ignored duplicate unbindService after Fire TV CustomTabs relief");
                return;
            }
            throw e;
        }
    }

    @Override
    public void onResume() {
        super.onResume();
        XandeflixApplication.setFireTvForeground(isFireTvDevice());
        unbindIdleCustomTabsOnFireTv();
        restoreUiOrientation();
        applyAppSystemUiPolicy(getWindow(), !appIntroComplete);
        if (appIntro != null && !appIntroComplete) appIntro.onResume();
        if (getBridge() != null && getBridge().getWebView() != null) {
            ViewCompat.requestApplyInsets(getBridge().getWebView());
        }
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) {
            restoreUiOrientation();
            applyAppSystemUiPolicy(getWindow(), !appIntroComplete);
        }
    }

    @Override
    public void onBackPressed() {
        if (appIntro != null && appIntro.skipBack()) return;
        if (getBridge() != null && getBridge().getPlugin("NativeAndroidPlayer") != null) {
            Plugin plugin = getBridge().getPlugin("NativeAndroidPlayer").getInstance();
            if (plugin instanceof NativeAndroidPlayerPlugin) {
                NativeAndroidPlayerPlugin nativePlayer = (NativeAndroidPlayerPlugin) plugin;
                if (nativePlayer.dismissLivePanel()) return;
                if (nativePlayer.exitPreviewFullscreenFromActivity()) {
                    applyAppSystemUiPolicy(getWindow());
                    return;
                }
                if (nativePlayer.dispatchAndroidBackButton()) {
                    applyAppSystemUiPolicy(getWindow());
                    return;
                }
            }
        }
        super.onBackPressed();
    }

    private NativeAndroidPlayerPlugin nativePlayerPlugin() {
        if (getBridge() == null || getBridge().getPlugin("NativeAndroidPlayer") == null) return null;
        Plugin plugin = getBridge().getPlugin("NativeAndroidPlayer").getInstance();
        return plugin instanceof NativeAndroidPlayerPlugin ? (NativeAndroidPlayerPlugin)plugin : null;
    }
    @Override public boolean dispatchKeyEvent(android.view.KeyEvent event) {
        if (appIntro != null && appIntro.dispatchKey(event)) return true;
        NativeAndroidPlayerPlugin plugin=nativePlayerPlugin();
        if(plugin!=null && plugin.dispatchLiveKey(event))return true;
        return super.dispatchKeyEvent(event);
    }
    @Override public void onUserLeaveHint() {
        super.onUserLeaveHint(); NativeAndroidPlayerPlugin plugin=nativePlayerPlugin();
        if(plugin!=null)plugin.onUserLeaveForPip();
    }
    @Override public void onPictureInPictureModeChanged(boolean pip, Configuration configuration) {
        super.onPictureInPictureModeChanged(pip,configuration);
        NativeAndroidPlayerPlugin plugin=nativePlayerPlugin();if(plugin!=null)plugin.onPipModeChanged(pip);
        if (!pip && hasWindowFocus()) restoreUiOrientation();
    }
    @Override public void onStop() {
        XandeflixApplication.setFireTvForeground(false);
        if (appIntro != null && !appIntroComplete) appIntro.background();
        super.onStop();NativeAndroidPlayerPlugin plugin=nativePlayerPlugin();
        if(plugin!=null)plugin.onHostStopped();
    }
    @Override public void onPause() {
        XandeflixApplication.setFireTvForeground(false);
        if (appIntro != null && !appIntroComplete) appIntro.background();
        super.onPause();
    }
    @Override public void onDestroy() {
        XandeflixApplication.setFireTvForeground(false);
        destroying = true;
        if (appIntro != null) appIntro.background();
        introCompletionListener = null;
        appIntro = null;
        super.onDestroy();
    }
    @Override public void onTrimMemory(int level) {
        if (level >= android.content.ComponentCallbacks2.TRIM_MEMORY_RUNNING_LOW && appIntro != null && !appIntroComplete)
            appIntro.finish(AppIntroPolicy.Reason.LOW_MEMORY, true);
        if (isFireTvDevice() && XandeflixApplication.isFireTvForeground()) {
            Log.i("XF_FIRETV_TRIM", "Suppressed foreground Activity.onTrimMemory level=" + level);
            return;
        }
        super.onTrimMemory(level);
    }
}
