package uk.joseph.popskitchenfamily;
import android.app.Activity;
import android.content.*;
import android.net.Uri;
import android.os.Bundle;
import android.provider.MediaStore;
import android.webkit.*;
import android.widget.Toast;
import java.io.File;
public class Main extends Activity {
 static final String HOME="https://contactjosephr04-sudo.github.io/pops-kitchen/";
 WebView web;
 ValueCallback<Uri[]> pending;
 final int grant=Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_WRITE_URI_PERMISSION;
 public void onCreate(Bundle state){
  super.onCreate(state);
  web=new WebView(this);
  web.setOnApplyWindowInsetsListener((view,insets)->{
   view.setPadding(insets.getSystemWindowInsetLeft(),insets.getSystemWindowInsetTop(),insets.getSystemWindowInsetRight(),insets.getSystemWindowInsetBottom());
   return insets;
  });
  setContentView(web);
  WebSettings settings=web.getSettings();
  settings.setJavaScriptEnabled(true);
  settings.setDomStorageEnabled(true);
  settings.setAllowFileAccess(false);
  settings.setUserAgentString(settings.getUserAgentString()+" PopsCamera/1");
  web.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return !r.getUrl().toString().startsWith(HOME);}
  });
  web.setWebChromeClient(new WebChromeClient(){
   public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> cb,FileChooserParams params){
    if(v.getUrl()==null || !v.getUrl().startsWith(HOME) || pending!=null){cb.onReceiveValue(null);return true;}
    pending=cb;
    try {
     if(params.isCaptureEnabled()){
      new File(getCacheDir(),"dish.jpg").delete();
      Intent take=new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
      take.putExtra(MediaStore.EXTRA_OUTPUT,Shot.URI);
      take.setClipData(ClipData.newRawUri("Dish",Shot.URI));
      take.addFlags(grant);
      startActivityForResult(take,1);
     } else startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("image/*").addCategory(Intent.CATEGORY_OPENABLE),2);
    } catch(Exception ex){pending=null;cb.onReceiveValue(null);Toast.makeText(Main.this,"Unable to open camera or gallery",Toast.LENGTH_LONG).show();}
    return true;
   }
  });
  web.loadUrl(HOME);
 }
 protected void onActivityResult(int req,int result,Intent data){
  super.onActivityResult(req,result,data);
  if(req==1)revokeUriPermission(Shot.URI,grant);
  if(pending==null)return;
  Uri uri=null;
  if(result==RESULT_OK){
   if(req==1 && new File(getCacheDir(),"dish.jpg").length()>0)uri=Shot.URI;
   if(req==2 && data!=null && data.getData()!=null && "content".equals(data.getData().getScheme()) && !Shot.URI.getAuthority().equals(data.getData().getAuthority()))uri=data.getData();
  }
  ValueCallback<Uri[]> cb=pending;pending=null;
  cb.onReceiveValue(uri==null?null:new Uri[]{uri});
 }
 public void onBackPressed(){if(web.canGoBack())web.goBack();else super.onBackPressed();}
}