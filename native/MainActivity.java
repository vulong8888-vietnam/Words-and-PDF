package vn.docxpdfstudio.app;

import android.content.Intent;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
  @Override
  public void onCreate(Bundle savedInstanceState) {
    registerPlugin(OpenWithPlugin.class);
    super.onCreate(savedInstanceState);
    OpenWithPlugin.collect(getIntent());
  }

  @Override
  protected void onNewIntent(Intent intent) {
    super.onNewIntent(intent);
    setIntent(intent);
    OpenWithPlugin.collect(intent);
    OpenWithPlugin.notifyNew();
  }
}
