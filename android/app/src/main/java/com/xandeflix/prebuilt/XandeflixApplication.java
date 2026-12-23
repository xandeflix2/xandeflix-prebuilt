package com.xandeflix.prebuilt;

import android.app.Application;
import android.content.res.Configuration;
import android.os.Build;
import android.util.Log;

/**
 * FIRETV-GPU-MEMORY-AND-HOME-STABILITY-01:
 * On 1 GB Amazon Fire TV Sticks, background Fire OS services periodically trigger
 * ComponentCallbacks2.onTrimMemory/onLowMemory broadcasts while Xandeflix is in the
 * foreground. Forwarding those callbacks to AmazonWebView causes Chromium to evict all
 * visible rasterized GPU tiles at once (~400ms dark-navy blink). Suppressing foreground
 * trim forwarding strictly on Amazon Fire TV keeps the active UI intact while allowing
 * normal memory release as soon as the app leaves foreground.
 */
public class XandeflixApplication extends Application {
    private static final String TAG = "XF_FIRETV_TRIM";
    private static volatile boolean fireTvForeground = false;

    public static void setFireTvForeground(boolean foreground) {
        fireTvForeground = foreground;
    }

    public static boolean isFireTvForeground() {
        return fireTvForeground;
    }

    private boolean isFireTvDevice() {
        return "Amazon".equalsIgnoreCase(Build.MANUFACTURER)
                && (getResources().getConfiguration().uiMode & Configuration.UI_MODE_TYPE_MASK)
                == Configuration.UI_MODE_TYPE_TELEVISION;
    }

    @Override
    public void onTrimMemory(int level) {
        if (fireTvForeground && isFireTvDevice()) {
            Log.i(TAG, "Suppressed foreground Application.onTrimMemory level=" + level);
            return;
        }
        super.onTrimMemory(level);
    }

    @Override
    public void onLowMemory() {
        if (fireTvForeground && isFireTvDevice()) {
            Log.i(TAG, "Suppressed foreground Application.onLowMemory");
            return;
        }
        super.onLowMemory();
    }
}
