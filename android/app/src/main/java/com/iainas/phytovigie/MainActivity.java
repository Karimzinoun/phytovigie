package com.iainas.phytovigie;

import android.os.Bundle;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(AppToolsPlugin.class);
        super.onCreate(savedInstanceState);
        // Bouton retour : ferme d'abord la fenêtre ouverte, puis l'écran précédent, puis quitte.
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView w = getBridge().getWebView();
                w.evaluateJavascript("!!(window.pvBack && window.pvBack())", handled -> {
                    if ("true".equals(handled)) return;
                    if (w.canGoBack()) w.goBack();
                    else moveTaskToBack(true);
                });
            }
        });
    }
}
