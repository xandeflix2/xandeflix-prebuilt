package com.xandeflix.prebuilt.artwork;

import android.content.res.Configuration;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.os.Build;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.*;
import java.net.*;
import java.util.concurrent.*;

@CapacitorPlugin(name="ArtworkCache")
public class ArtworkCachePlugin extends Plugin {
    private final ThreadPoolExecutor executor=new ThreadPoolExecutor(2,2,30,TimeUnit.SECONDS,
            new ArrayBlockingQueue<>(64),new ThreadPoolExecutor.AbortPolicy());
    private ArtworkDiskCache cache;
    private boolean isFireTvLowRamDevice() {
        return "Amazon".equalsIgnoreCase(Build.MANUFACTURER)
                && getContext() != null
                && (getContext().getResources().getConfiguration().uiMode & Configuration.UI_MODE_TYPE_MASK) == Configuration.UI_MODE_TYPE_TELEVISION;
    }
    private static void downsampleForFireTv(File image, int width, int height) {
        int maxDim = height >= width ? 360 : 1280;
        if (width <= maxDim && height <= maxDim) return;
        int sample = 1;
        while ((width / (sample * 2)) >= maxDim || (height / (sample * 2)) >= maxDim) sample *= 2;
        Bitmap decoded = null;
        Bitmap scaled = null;
        try {
            BitmapFactory.Options decodeOpts = new BitmapFactory.Options();
            decodeOpts.inSampleSize = sample;
            decodeOpts.inPreferredConfig = Bitmap.Config.RGB_565;
            decoded = BitmapFactory.decodeFile(image.getAbsolutePath(), decodeOpts);
            if (decoded == null) return;
            int dw = decoded.getWidth(), dh = decoded.getHeight();
            Bitmap outBitmap = decoded;
            if (dw > maxDim || dh > maxDim) {
                float scale = Math.min((float) maxDim / dw, (float) maxDim / dh);
                int tw = Math.max(1, Math.round(dw * scale));
                int th = Math.max(1, Math.round(dh * scale));
                scaled = Bitmap.createScaledBitmap(decoded, tw, th, true);
                outBitmap = scaled;
            }
            File tmp = new File(image.getAbsolutePath() + ".down");
            try (FileOutputStream fos = new FileOutputStream(tmp)) {
                if (outBitmap.compress(Bitmap.CompressFormat.JPEG, 82, fos)) {
                    fos.flush();
                } else {
                    tmp.delete();
                    return;
                }
            }
            if (tmp.length() > 0 && tmp.length() < image.length()) {
                if (!tmp.renameTo(image)) {
                    image.delete();
                    tmp.renameTo(image);
                }
            } else {
                tmp.delete();
            }
        } catch (Throwable ignored) {
            // Keep original validated image if downsampling fails.
        } finally {
            if (scaled != null && scaled != decoded) scaled.recycle();
            if (decoded != null) decoded.recycle();
        }
    }
    @PluginMethod public void get(PluginCall call) {
        String uri=call.getString("uri");
        String scope=call.getString("scope", "legacy");
        if(scope==null || !(scope.equals("legacy") || scope.matches("s_[A-Za-z0-9_-]{8,80}"))) {call.reject("CACHE_INVALID_SCOPE");return;}
        if(uri==null || !(uri.startsWith("https://") || uri.startsWith("http://"))) {call.reject("CACHE_INVALID_URI");return;}
        final boolean fireTvLowRam = isFireTvLowRamDevice();
        synchronized(this) { if(cache==null)cache=new ArtworkDiskCache(new File(getContext().getCacheDir(),"artwork-v1"),
                150L*1024*1024,1000,30L*24*60*60*1000,8L*1024*1024); }
        try {
            File hit=cache.getCached(uri,scope,System.currentTimeMillis());
            if(hit!=null){
                boolean staleHero=false;
                if(fireTvLowRam && uri.contains("/w1280/")){
                    BitmapFactory.Options b=new BitmapFactory.Options(); b.inJustDecodeBounds=true;
                    BitmapFactory.decodeFile(hit.getAbsolutePath(),b);
                    if(b.outWidth>0 && b.outWidth<1000){ staleHero=true; hit.delete(); }
                }
                if(!staleHero){ resolve(call,hit); return; }
            }
        }
        catch(IOException ignored){call.reject("CACHE_UNAVAILABLE");return;}
        try { executor.execute(() -> {
            try {
                File file=cache.get(uri,scope,System.currentTimeMillis(),ArtworkCachePlugin::fetch,image -> {
                    BitmapFactory.Options options=new BitmapFactory.Options(); options.inJustDecodeBounds=true;
                    BitmapFactory.decodeFile(image.getAbsolutePath(),options);
                    boolean valid = options.outWidth>0 && options.outHeight>0 && (long)options.outWidth*options.outHeight<=80_000_000;
                    if (valid && fireTvLowRam) downsampleForFireTv(image, options.outWidth, options.outHeight);
                    return valid;
                });
                resolve(call,file);
            } catch(Exception ignored) {
                String code=ArtworkCacheFailurePolicy.sourceUnavailable(ignored)?"CACHE_SOURCE_UNAVAILABLE":"CACHE_UNAVAILABLE";
                call.reject(code,code);
            }
        }); } catch(RejectedExecutionException ignored) {call.reject("CACHE_BUSY");}
    }
    private static void resolve(PluginCall call,File file){JSObject result=new JSObject();result.put("path",Uri.fromFile(file).toString());call.resolve(result);}
    private static int remaining(long start) throws IOException {
        long left=7000-TimeUnit.NANOSECONDS.toMillis(System.nanoTime()-start);
        if(left<=0 || Thread.currentThread().isInterrupted())throw new IOException("CACHE_TIMEOUT");
        return (int)Math.max(1,Math.min(3500,left));
    }
    private static void fetch(String uri,OutputStream out) throws IOException {
        URL current=new URL(uri);long start=System.nanoTime();
        for(int redirects=0;redirects<=5;redirects++) {
            if(!"http".equals(current.getProtocol()) && !"https".equals(current.getProtocol()))throw new IOException("CACHE_PROTOCOL");
            HttpURLConnection conn=(HttpURLConnection)current.openConnection();conn.setConnectTimeout(remaining(start));conn.setReadTimeout(remaining(start));
            conn.setInstanceFollowRedirects(false);conn.setRequestProperty("Accept","image/*");
            try {
                int status;
                try {status=conn.getResponseCode();}catch(IOException error){throw new IOException("CACHE_TRANSPORT_FAILED",error);}
                if(status>=300 && status<=399) {String location=conn.getHeaderField("Location");if(location==null)throw new IOException("CACHE_REDIRECT");current=new URL(current,location);continue;}
                if(status!=200 || conn.getContentLengthLong()>8L*1024*1024)throw new IOException("CACHE_RESPONSE");
                InputStream source;
                try {source=conn.getInputStream();}catch(IOException error){throw new IOException("CACHE_TRANSPORT_FAILED",error);}
                try(InputStream input=source) {byte[] buffer=new byte[32768];int read;while(true){
                    conn.setReadTimeout(remaining(start));
                    try {read=input.read(buffer);}catch(IOException error){throw new IOException("CACHE_TRANSPORT_FAILED",error);}
                    if(read==-1)break;out.write(buffer,0,read);
                }}
                return;
            } finally {conn.disconnect();}
        }
        throw new IOException("CACHE_REDIRECT_LIMIT");
    }
    @Override protected void handleOnDestroy() {executor.shutdownNow();super.handleOnDestroy();}
}
