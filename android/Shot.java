package uk.joseph.popskitchenfamily;
import android.content.*;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.database.Cursor;
import java.io.*;
public class Shot extends ContentProvider {
 static final Uri URI=Uri.parse("content://uk.joseph.popskitchenfamily.shot/dish.jpg");
 public boolean onCreate(){return true;}
 public String getType(Uri uri){return "image/jpeg";}
 public ParcelFileDescriptor openFile(Uri uri,String mode)throws FileNotFoundException{
  if(!URI.equals(uri))throw new FileNotFoundException();
  return ParcelFileDescriptor.open(new File(getContext().getCacheDir(),"dish.jpg"),ParcelFileDescriptor.parseMode(mode));
 }
 public Cursor query(Uri u,String[] p,String s,String[] a,String o){return null;}
 public int delete(Uri u,String s,String[] a){return 0;}
 public Uri insert(Uri u,ContentValues v){return null;}
 public int update(Uri u,ContentValues v,String s,String[] a){return 0;}
}