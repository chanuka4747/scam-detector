package lk.ac.ict.scamdetector;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // Capacitor plugins must be registered before super.onCreate(),
        // which creates the bridge; registering afterwards would be too
        // late for the plugin to be exposed to JavaScript.
        registerPlugin(SmsGuardPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }
}
