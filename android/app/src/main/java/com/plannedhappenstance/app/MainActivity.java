package com.plannedhappenstance.app;

import android.os.Bundle;
import android.util.Log;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        if (android.os.Build.VERSION.SDK_INT >= 31) registerPlugin(StudySpeakerPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);

        // 웹 화면을 그리는 프로세스가 (메모리 부족 등으로) 죽으면 기본 동작은 앱 전체 종료예요.
        // 앱을 닫지 않고 화면을 새로 만들어 이어서 쓰게 해요.
        getBridge().addWebViewListener(new WebViewListener() {
            @Override
            public boolean onRenderProcessGone(WebView webView, RenderProcessGoneDetail detail) {
                Log.w("AiLecture", "웹 화면 프로세스 종료 didCrash=" + detail.didCrash()
                        + " priority=" + detail.rendererPriorityAtExit());
                runOnUiThread(MainActivity.this::recreate);
                return true;
            }
        });
    }
}
