package app.crittercompass;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.*;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.Color;
import android.location.*;
import android.net.Uri;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.*;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONObject;

/** Only packaged scripts can run in this WebView. No remote document or frame is allowed. */
public final class Main extends Activity implements LocationListener {
    private static final String HOME = "https://guide.invalid/";
    private static final String UA = "CritterCompass/1.2 (https://github.com/Bin2hellnbak/Critter-Compass)";
    private android.widget.FrameLayout frame;
    private String preferredTheme;
    private boolean systemNight(){
        return (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK)==Configuration.UI_MODE_NIGHT_YES;
    }
    private boolean dark(){
        return "dark".equals(preferredTheme) || ("system".equals(preferredTheme) && systemNight());
    }
    int dialogTheme(){
        return dark()?android.R.style.Theme_Material_Dialog_Alert:android.R.style.Theme_Material_Light_Dialog_Alert;
    }
    private void recolour(){
        if(web==null)return;
        int bg=dark()?Color.rgb(17,28,25):Color.rgb(250,249,244);
        frame.setBackgroundColor(bg);
        web.setBackgroundColor(bg);
        getWindow().setStatusBarColor(bg);
        getWindow().setNavigationBarColor(bg);
        getWindow().getDecorView().setSystemUiVisibility(dark()?0:View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
    }
    @Override public void onConfigurationChanged(Configuration next){
        super.onConfigurationChanged(next);
        recolour();
        js("window.appearance && appearance()");
    }
    private WebView web;
    private LocationManager locations;
    private Updates updates;
    private final Handler ui = new Handler(Looper.getMainLooper());
    private boolean visible, locating, pending;
    private Location best;
    private String csv;
    private final Runnable timeout = this::finishFix;

    @Override @SuppressLint({"SetJavaScriptEnabled","AddJavascriptInterface"})
    public void onCreate(Bundle state) {
        super.onCreate(state);
        locations = getSystemService(LocationManager.class);
        updates = new Updates(this);
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(250,249,244));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowContentAccess(false);
        s.setAllowFileAccess(false);
        s.setGeolocationEnabled(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        if (Build.VERSION.SDK_INT >= 33) s.setAlgorithmicDarkeningAllowed(false);
        s.setUserAgentString(s.getUserAgentString()+" CritterCompass/1.2");
        web.setWebViewClient(new Client());
        web.addJavascriptInterface(new Phone(), "Phone");
        frame = new android.widget.FrameLayout(this);
        frame.addView(web);
        frame.setBackgroundColor(Color.rgb(250,249,244));
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            frame.setOnApplyWindowInsetsListener((v, insets) -> {
                android.graphics.Insets i = insets.getInsets(WindowInsets.Type.systemBars() |
                    WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(i.left,i.top,i.right,i.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        preferredTheme=getSharedPreferences("display",0).getString("theme","system");
        recolour();
        setContentView(frame);
        web.loadUrl(HOME+"index.html");
    }

    private static WebResourceResponse error(int status) {
        return new WebResourceResponse("text/plain","UTF-8",status,"Unavailable",
            Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));
    }

    // Fixed routes, no cookies, redirects, credentials, or arbitrary network proxy.
    private static String endpoint(String path) {
        if(path.matches("/inat/v[12]/(observations(/species_counts|/histogram)?|taxa(/[0-9,]+)?)"))
            return "https://api.inaturalist.org"+path.substring(5);
        if(path.equals("/nbn/occurrences/search")) return "https://records-ws.nbnatlas.org/occurrences/search";
        if(path.equals("/gbif/occurrence/search")) return "https://api.gbif.org/v1/occurrence/search";
        if(path.matches("/uk/postcodes/[A-Z0-9]{5,7}")) return "https://api.postcodes.io"+path.substring(3);
        if(path.matches("/wiki/[A-Za-z_()0-9.%'-]+")) return "https://en.wikipedia.org/api/rest_v1/page/summary/"+path.substring(6);
        return null;
    }

    static WebResourceResponse api(String route, String query) throws IOException {
        URL url = new URL(route+(query==null?"":"?"+query));
        HttpsURLConnection c=(HttpsURLConnection)url.openConnection();
        c.setConnectTimeout(10500);
        c.setReadTimeout(18000);
        c.setInstanceFollowRedirects(false);
        c.setRequestProperty("User-Agent",UA);
        c.setRequestProperty("Accept","application/json");
        try {
            int code=c.getResponseCode();
            if(code!=200) return error(code>=400&&code<600?code:502);
            try(InputStream stream=c.getInputStream(); ByteArrayOutputStream bytes=new ByteArrayOutputStream()){
                byte[] buf=new byte[16384]; int n;
                while((n=stream.read(buf))!=-1){
                    if(bytes.size()+n>10000000) throw new IOException("Response too large");
                    bytes.write(buf,0,n);
                }
                return new WebResourceResponse("application/json","UTF-8",200,"OK",
                    Collections.singletonMap("Cache-Control","no-store"),new ByteArrayInputStream(bytes.toByteArray()));
            }
        } finally { c.disconnect(); }
    }

    private final class Client extends WebViewClient {
        @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest req) {
            if(req.isForMainFrame() && req.hasGesture()) external(req.getUrl().toString());
            return true;
        }
        @Override public WebResourceResponse shouldInterceptRequest(WebView w, WebResourceRequest req){
            Uri u=req.getUrl();
            if(!"GET".equals(req.getMethod()) || !"https".equals(u.getScheme())) return error(403);
            String path=u.getEncodedPath();
            if(!"guide.invalid".equals(u.getAuthority())){
                if(!req.isForMainFrame() && "inaturalist-open-data.s3.amazonaws.com".equals(u.getAuthority())
                   && path.matches("/photos/[0-9a-zA-Z./_-]+")) return null;
                return error(403);
            }
            try {
                String route=endpoint(path);
                if(route!=null && !req.isForMainFrame()) return api(route,u.getEncodedQuery());
                if(path.equals("/calls.bin"))return new WebResourceResponse("application/octet-stream",null,getAssets().open("calls.bin"));
                if(!path.matches("/(index.html|app.js|model.js|birds.js|guide.js|sounds.js|style.css|robin.jpg|magpie.jpg|owl-[0-9]+\\.jpg)"))return error(404);
                String type=path.endsWith(".html")?"text/html":path.endsWith(".js")?"application/javascript":
                    path.endsWith(".css")?"text/css":"image/jpeg";
                return new WebResourceResponse(type,type.startsWith("image")?null:"UTF-8",getAssets().open(path.substring(1)));
            } catch(Exception ex){return error(503);}
        }
    }

    private void external(String text) {
        Uri u=Uri.parse(text);
        String host=u.getHost();
        if(!"https".equals(u.getScheme()) || host==null ||
            !host.matches("((www|static)\\.inaturalist\\.org|en\\.wikipedia\\.org|commons\\.wikimedia\\.org|creativecommons\\.org|github\\.com|([a-z-]+\\.)*nbnatlas\\.org|postcodes\\.io|www\\.wildlifetrusts\\.org|www\\.gbif\\.org|www\\.bto\\.org|www\\.woodlandtrust\\.org\\.uk|bou\\.org\\.uk)")) return;
        try { startActivity(new Intent(Intent.ACTION_VIEW,u)); }
        catch(Exception e){ notice("No browser available"); }
    }
    private void notice(String m){Toast.makeText(this,m,Toast.LENGTH_SHORT).show();}
    private void js(String script){if(web!=null)web.evaluateJavascript(script,null);}

    public final class Phone {
        @JavascriptInterface public boolean night(){return systemNight();}
        @JavascriptInterface public void appearance(String value){
            if(!"system".equals(value)&&!"dark".equals(value)&&!"light".equals(value))return;
            ui.post(()->{
                if(web==null)return;
                preferredTheme=value;
                getSharedPreferences("display",0).edit().putString("theme",value).apply();
                recolour();
            });
        }
        @JavascriptInterface public void open(String url) { ui.post(()->external(url)); }
        @JavascriptInterface public void options() { ui.post(()->{if(visible)updates.options();}); }
        @JavascriptInterface public void tick() { ui.post(()->{if(visible)web.performHapticFeedback(HapticFeedbackConstants.CONTEXT_CLICK);}); }
        @JavascriptInterface public void settings() { ui.post(()->{
            try{ startActivity(new Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:"+getPackageName()))); }
            catch(Exception ex){notice("Open Android settings for location access");}
        }); }
        @JavascriptInterface public void locate() { ui.post(()->{
            if(!visible){pending=true;return;}
            if(!allowed()) requestPermissions(new String[]{Manifest.permission.ACCESS_COARSE_LOCATION,Manifest.permission.ACCESS_FINE_LOCATION},2);
            else findFix();
        }); }
        @JavascriptInterface public void cancelFix() { ui.post(()->{pending=false;stopFix();}); }
        @JavascriptInterface public void exportCsv(String records){ui.post(()->{
            if(!visible || records.length()>8000000)return;
            csv=records;
            try{startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                .setType("text/csv").putExtra(Intent.EXTRA_TITLE,"Critter-Compass.csv"),7);}
            catch(Exception e){notice("No file picker available");csv=null;}
        });}
    }
    @Override protected void onActivityResult(int request,int result,Intent intent){
        super.onActivityResult(request,result,intent);
        if(request!=7)return;
        String copy=csv; csv=null;
        if(result!=RESULT_OK || intent==null || intent.getData()==null) return;
        if(copy==null){notice("Please retry the export");return;}
        new Thread(()->{
            try(OutputStream out=getContentResolver().openOutputStream(intent.getData())){
                out.write(copy.getBytes(StandardCharsets.UTF_8));
                ui.post(()->notice("Sightings exported"));
            }catch(Exception ex){ui.post(()->notice("Couldn’t save file"));}
        }).start();
    }

    private boolean allowed(){return checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION)==PackageManager.PERMISSION_GRANTED;}
    @Override public void onRequestPermissionsResult(int code,String[] p,int[] granted){
        super.onRequestPermissionsResult(code,p,granted);
        if(code==2){
            if(!allowed()){pending=false;js("window.fixFailed && fixFailed('denied')");}
            else if(visible)findFix();else pending=true;
        }
    }
    @SuppressLint("MissingPermission") private void findFix(){
        stopFix(); best=null; locating=true;
        boolean listening=false;
        for(String provider:new String[]{"fused","network","gps"}) {
            try{
                if(!locations.isProviderEnabled(provider))continue;
                locations.requestLocationUpdates(provider,1200,0,this,Looper.getMainLooper());
                listening=true;
                consider(locations.getLastKnownLocation(provider));
            }catch(RuntimeException ignored){}
        }
        if(!listening || (best!=null&&best.getAccuracy()<=80))finishFix();
        else ui.postDelayed(timeout,15000);
    }
    private void consider(Location l){
        if(l==null||!l.hasAccuracy()||l.getAccuracy()>5000||l.getAccuracy()<=0)return;
        long age=SystemClock.elapsedRealtimeNanos()-l.getElapsedRealtimeNanos();
        if(age<0 || age>90000000000L)return;
        if(best==null || l.getAccuracy()<best.getAccuracy())best=l;
    }
    @Override public void onLocationChanged(Location l){
        if(!locating)return;
        consider(l);
        if(best!=null && (best.getAccuracy()<=100 || checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION)!=PackageManager.PERMISSION_GRANTED))
            finishFix();
    }
    private void stopFix(){
        locating=false;
        ui.removeCallbacks(timeout);
        if(locations!=null)locations.removeUpdates(this);
    }
    private void finishFix(){
        stopFix();
        if(best==null){js("window.fixFailed && fixFailed('unavailable')");return;}
        double lat=Math.round(best.getLatitude()*1000)/1000.0, lon=Math.round(best.getLongitude()*1000)/1000.0;
        int metres=(int)Math.ceil(best.getAccuracy());
        best=null;
        js("window.onFix && onFix("+lat+","+lon+","+metres+")");
        if(Geocoder.isPresent())new Thread(()->{
            try {
                List<Address> list=new Geocoder(this,Locale.UK).getFromLocation(lat,lon,1);
                if(list==null||list.isEmpty())return;
                Address a=list.get(0);
                String area=a.getLocality()!=null?a.getLocality():a.getSubAdminArea();
                if(area!=null)ui.post(()->js("window.onArea && onArea("+lat+","+lon+","+JSONObject.quote(area)+")"));
            }catch(Exception ignored){}
        },"Area label").start();
    }
    @Override public void onStatusChanged(String p,int status,Bundle extras){}
    @Override public void onProviderEnabled(String p){}
    @Override public void onProviderDisabled(String p){}
    @Override public void onBackPressed(){
        web.evaluateJavascript("window.goBack ? goBack() : false",value->{
            if(!"true".equals(value))moveTaskToBack(true);
        });
    }
    @Override protected void onStart(){
        super.onStart(); visible=true; web.onResume(); updates.start();
        if(pending){pending=false;new Phone().locate();}
        else js("window.resumeApp && resumeApp()");
    }
    @Override protected void onStop(){
        visible=false;
        if(locating){pending=true;stopFix();}
        js("window.stopSound && stopSound()");
        web.onPause(); updates.stop(); super.onStop();
    }
    @Override protected void onDestroy(){
        stopFix();
        web.removeJavascriptInterface("Phone");
        web.destroy();web=null;
        super.onDestroy();
    }
}
