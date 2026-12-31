package app.crittercompass;
import android.app.*;
import android.content.*;
import android.content.pm.*;
import android.net.*;
import android.os.Build;
import java.net.URL;
import java.io.*;
import java.util.*;
import java.security.MessageDigest;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONObject;

final class Updates {
 static final String RAW="https://raw.githubusercontent.com/Bin2hellnbak/Critter-Compass/main/release/";
 static final String BASE="https://github.com/Bin2hellnbak/Critter-Compass/releases/";
 final Main a;
 final SharedPreferences prefs;
 volatile HttpsURLConnection connection;
 volatile int generation;
 Thread thread;
 AlertDialog dialog;
 boolean visible,fromSettings,installerOpened;
 JSONObject available;
 Updates(Main main){a=main;prefs=a.getSharedPreferences("updates",0);}
 void start(){
  visible=true;
  if(installerOpened){installerOpened=false;return;}
  if(fromSettings){
   fromSettings=false;
   if(allowed())install();else message("Installation permission was not granted.");
  }else if(prefs.getBoolean("auto",true))check(false);
 }
 void cancel(){
  generation++;
  if(thread!=null)thread.interrupt();
  HttpsURLConnection old=connection;
  if(old!=null)new Thread(old::disconnect).start();
  if(dialog!=null)dialog.dismiss();
 }
 void stop(){visible=false;cancel();}
 boolean current(int id){return id==generation&&!Thread.currentThread().isInterrupted();}
 void post(int id,Runnable r){a.runOnUiThread(()->{if(visible&&current(id))r.run();});}
 void message(String text){
  if(dialog!=null)dialog.dismiss();
  dialog=new AlertDialog.Builder(a,a.dialogTheme()).setTitle("Critter Compass updates").setMessage(text).setPositiveButton("Close",null).show();
 }
 void options(){
  cancel();
  dialog=new AlertDialog.Builder(a,a.dialogTheme()).setTitle("Critter Compass updates").setMultiChoiceItems(new String[]{"Check on open","Wi-Fi only for downloads"},
    new boolean[]{prefs.getBoolean("auto",true),prefs.getBoolean("wifi",true)},
    (d,i,on)->prefs.edit().putBoolean(i==0?"auto":"wifi",on).apply())
    .setPositiveButton("Check now",(d,i)->check(true)).setNegativeButton("Close",null).show();
 }
 Network wifi(){
  ConnectivityManager cm=a.getSystemService(ConnectivityManager.class);
  Network net=cm.getActiveNetwork();
  NetworkCapabilities c=cm.getNetworkCapabilities(net);
  return c!=null&&c.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)?net:null;
 }
 InputStream open(String path,int id,Network net)throws IOException{
  URL url=new URL(path);
  for(int hops=0;hops<5;hops++){
   if(!current(id))throw new InterruptedIOException();
   String h=url.getHost();
   if(!url.getProtocol().equals("https")||!(h.equals("github.com")||h.endsWith(".githubusercontent.com")))throw new IOException();
   HttpsURLConnection con=(HttpsURLConnection)(net==null?url.openConnection():net.openConnection(url));
   connection=con;
   con.setConnectTimeout(8000);con.setReadTimeout(15000);
   con.setInstanceFollowRedirects(false);con.setUseCaches(false);con.setRequestProperty("User-Agent","CritterCompass-Android");
   if(!current(id))throw new InterruptedIOException();
   int status=con.getResponseCode();
   if(status==200)return new BufferedInputStream(con.getInputStream());
   String next=con.getHeaderField("Location");con.disconnect();
   if(status<300||status>=400||next==null)throw new IOException();
   url=new URL(url,next);
  }
  throw new IOException();
 }
 int installed()throws Exception{return a.getPackageManager().getPackageInfo(a.getPackageName(),0).versionCode;}
 void check(boolean manual){
  cancel();int id=generation;
  if(manual)message("Checking GitHub…");
  thread=new Thread(()->{
   try{
    InputStream source;
    try{source=open(BASE+"latest/download/update.json",id,null);}
    catch(IOException unavailable){source=open(RAW+"update.json",id,null);}
    try(InputStream in=source){
    ByteArrayOutputStream data=new ByteArrayOutputStream();
    for(int ch;(ch=in.read())!=-1;){
     if(data.size()>=8192||!current(id))throw new IOException();
     data.write(ch);
    }
    JSONObject m=new JSONObject(data.toString("UTF-8"));
    int code=m.getInt("code");
    if(code<=installed()){
     if(manual)post(id,()->message("You have the latest version."));
     return;
    }
    if(!m.getString("tag").matches("v[0-9]+[.][0-9]+([.][0-9]+)?")||!m.getString("sha").matches("[0-9a-f]{64}")||
       m.getLong("size")<=0||m.getLong("size")>16777216)throw new IOException();
    post(id,()->{available=m;offer();});
    }
   }catch(Exception ex){if(manual)post(id,()->message("Couldn’t check GitHub. Try again later."));}
  },"Version check");thread.start();
 }
 void offer(){
  if(dialog!=null)dialog.dismiss();
  long bytes=available.optLong("size");
  String details=available.optString("notes");
  boolean limited=prefs.getBoolean("wifi",true)&&wifi()==null;
  String info=details+"\n\n"+String.format(Locale.UK,"%.0f KB",bytes/1024.0)+(limited?" · Wi-Fi unavailable":"");
  dialog=new AlertDialog.Builder(a,a.dialogTheme()).setTitle("Critter Compass "+available.optString("tag")+" available").setMessage(info)
    .setNegativeButton("Later",null).setPositiveButton("Update",(d,i)->{
     if(!limited){download(false);return;}
     dialog=new AlertDialog.Builder(a,a.dialogTheme()).setTitle("Use mobile data once?")
      .setMessage("Wi-Fi is unavailable. Your Wi-Fi preference will stay on for future downloads.")
      .setNegativeButton("Cancel",null).setPositiveButton("Use data",(v,j)->download(true)).show();
    }).show();
 }
 void verify(File file,JSONObject m)throws Exception{
  MessageDigest digest=MessageDigest.getInstance("SHA-256");
  try(InputStream in=new FileInputStream(file)){
   byte[] buf=new byte[65536];int n;
   while((n=in.read(buf))!=-1){if(Thread.currentThread().isInterrupted())throw new InterruptedIOException();digest.update(buf,0,n);}
  }
  StringBuilder hex=new StringBuilder();for(byte b:digest.digest())hex.append(String.format(Locale.ROOT,"%02x",b&255));
  if(!hex.toString().equals(m.getString("sha")))throw new IOException();
  PackageManager pm=a.getPackageManager();
  PackageInfo next=pm.getPackageArchiveInfo(file.getAbsolutePath(),PackageManager.GET_SIGNING_CERTIFICATES);
  PackageInfo ours=pm.getPackageInfo(a.getPackageName(),PackageManager.GET_SIGNING_CERTIFICATES);
  if(next==null||!ours.packageName.equals(next.packageName)||next.versionCode!=m.getInt("code")||next.versionCode<=ours.versionCode
     ||ours.signingInfo==null || next.signingInfo==null || ours.signingInfo.getApkContentsSigners().length==0
     ||!Arrays.equals(ours.signingInfo.getApkContentsSigners(),next.signingInfo.getApkContentsSigners()))throw new IOException();
 }
 void download(boolean allowData){
  cancel();int id=generation;JSONObject m=available;
  dialog=new AlertDialog.Builder(a,a.dialogTheme()).setTitle("Updating Critter Compass").setMessage("Downloading and verifying… Keep this screen open.")
   .setCancelable(false).setNegativeButton("Cancel",(d,w)->cancel()).show();
  thread=new Thread(()->{
   File tmp=null;
   try{
    boolean only=!allowData&&prefs.getBoolean("wifi",true);
    Network net=only?wifi():null;
    if(only&&net==null)throw new IOException();
    tmp=File.createTempFile("release-",".apk",a.getCacheDir());
    InputStream source;
    try{source=open(BASE+"download/"+m.getString("tag")+"/CritterCompass.apk",id,net);}
    catch(IOException unavailable){source=open(RAW+"CritterCompass.apk",id,net);}
    try(InputStream in=source;OutputStream out=new BufferedOutputStream(new FileOutputStream(tmp))){
     byte[] buf=new byte[32768];int n;long remaining=m.getLong("size");
     while((n=in.read(buf))!=-1){
      if(!current(id)||(remaining-=n)<0)throw new IOException();
      out.write(buf,0,n);
     }
     if(remaining!=0)throw new EOFException();
    }
    verify(tmp,m);
    if(current(id)&&tmp.renameTo(UpdateFile.apk(a)))post(id,()->{dialog.dismiss();install();});
    else throw new IOException();
   }catch(Exception e){post(id,()->{dialog.dismiss();message("Couldn’t download or verify update.");});}
   finally{if(tmp!=null)tmp.delete();}
  },"Signed update");thread.start();
 }
 boolean allowed(){return Build.VERSION.SDK_INT<26||a.getPackageManager().canRequestPackageInstalls();}
 void install(){
  try{
   if(!allowed()){
    fromSettings=true;
    a.startActivity(new Intent(android.provider.Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,Uri.parse("package:"+a.getPackageName())));
    return;
   }
   installerOpened=true;
   a.startActivity(new Intent(Intent.ACTION_INSTALL_PACKAGE,UpdateFile.URI).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION));
  }catch(Exception e){fromSettings=installerOpened=false;message("Android could not open the installer.");}
 }
}
