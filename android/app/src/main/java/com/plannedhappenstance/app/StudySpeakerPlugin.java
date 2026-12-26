package com.plannedhappenstance.app;

import android.app.AlertDialog;
import android.content.Intent;
import android.media.AudioAttributes;
import android.media.AudioDeviceCallback;
import android.media.AudioDeviceInfo;
import android.media.AudioFormat;
import android.media.AudioManager;
import android.media.AudioTrack;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.view.accessibility.AccessibilityManager;
import androidx.annotation.RequiresApi;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.List;

/** One foreground study session. No volume, audio mode or accessibility setting changes. */
@RequiresApi(31)
@CapacitorPlugin(name = "StudySpeaker")
public final class StudySpeakerPlugin extends Plugin {
    private static final int LIMIT_MS = 10 * 60 * 1000;
    private final Handler main = new Handler(Looper.getMainLooper());
    private AudioManager audio;
    private AccessibilityManager reader;
    private AlertDialog dialog;
    private boolean foreground, requested, active;
    private AudioTrack output;
    private final Runnable firstCheck = () -> confirm(true);
    private final Runnable lastCheck = () -> confirm(false);
    private final Runnable timeout = () -> stop("10분이 지나 기본 소리 출력으로 돌아갔어요.");
    private final AudioManager.OnModeChangedListener mode = value -> {
        if (value != AudioManager.MODE_NORMAL) stop("통화가 시작돼 스피커 듣기를 마쳤어요.");
    };
    private final AudioManager.OnCommunicationDeviceChangedListener route = device -> {
        if (active && !speaker(device)) stop("소리 출력 기기가 바뀌어 스피커 듣기를 마쳤어요.");
    };
    private final AccessibilityManager.TouchExplorationStateChangeListener exploration = enabled -> {
        if (!enabled) stop("화면 읽기가 꺼져 스피커 듣기를 마쳤어요.");
    };
    private final AudioDeviceCallback devices = new AudioDeviceCallback() {
        @Override public void onAudioDevicesAdded(AudioDeviceInfo[] added) {
            if (!requested) return;
            for (AudioDeviceInfo d : added) {
                if (external(d)) {
                    stop("다른 소리 기기가 연결돼 스피커 듣기를 마쳤어요.");
                    return;
                }
            }
        }
    };

    @Override public void load() {
        audio = getContext().getSystemService(AudioManager.class);
        reader = getContext().getSystemService(AccessibilityManager.class);
    }

    private static boolean speaker(AudioDeviceInfo d) {
        return d != null && d.getType() == AudioDeviceInfo.TYPE_BUILTIN_SPEAKER;
    }

    private static boolean external(AudioDeviceInfo d) {
        if (!d.isSink()) return false;
        switch (d.getType()) {
            case AudioDeviceInfo.TYPE_WIRED_HEADPHONES:
            case AudioDeviceInfo.TYPE_WIRED_HEADSET:
            case AudioDeviceInfo.TYPE_USB_HEADSET:
            case AudioDeviceInfo.TYPE_USB_DEVICE:
            case AudioDeviceInfo.TYPE_USB_ACCESSORY:
            case AudioDeviceInfo.TYPE_BLUETOOTH_A2DP:
            case AudioDeviceInfo.TYPE_BLUETOOTH_SCO:
            case AudioDeviceInfo.TYPE_BLE_HEADSET:
            case AudioDeviceInfo.TYPE_BLE_SPEAKER:
            case AudioDeviceInfo.TYPE_HEARING_AID:
            case AudioDeviceInfo.TYPE_HDMI:
            case AudioDeviceInfo.TYPE_LINE_ANALOG:
            case AudioDeviceInfo.TYPE_LINE_DIGITAL:
                return true;
            default: return false;
        }
    }

    private String blocked() {
        if (!foreground || audio == null || reader == null) return "앱을 다시 열고 시도해 주세요.";
        if (!reader.isTouchExplorationEnabled()) return "휴대폰의 접근성 설정에서 TalkBack을 켠 뒤 다시 선택해 주세요. 이 기능은 화면 읽기 안내에 사용해요.";
        if (audio.getMode() != AudioManager.MODE_NORMAL) return "통화가 끝난 뒤 다시 선택해 주세요.";
        for (AudioDeviceInfo device : audio.getDevices(AudioManager.GET_DEVICES_OUTPUTS)) {
            if (external(device)) return "이어폰이나 외부 음향 기기를 분리한 뒤 다시 선택해 주세요.";
        }
        return null;
    }

    private JSObject state(String message) {
        JSObject result = new JSObject();
        result.put("active", active);
        result.put("pending", requested && !active);
        result.put("message", message);
        return result;
    }

    private void report(String message) { notifyListeners("state", state(message)); }

    @PluginMethod public void status(PluginCall call) {
        main.post(() -> call.resolve(state("")));
    }

    @PluginMethod public void request(PluginCall call) {
        main.post(() -> {
            if (foreground && !requested && dialog == null) {
                try { prompt(); }
                catch (RuntimeException error) { stop(""); report("이 기기에서 소리 출력을 변경할 수 없어요."); }
            }
            call.resolve(state(""));
        });
    }

    private void prompt() {
        String reason = blocked();
        AlertDialog.Builder b = new AlertDialog.Builder(getActivity());
        if (reason != null) {
            b.setTitle("TalkBack 스피커 안내").setMessage(reason).setNegativeButton("닫기", null);
            if (reader != null && !reader.isTouchExplorationEnabled()) {
                b.setPositiveButton("접근성 설정 열기", (d, which) -> {
                    try { getActivity().startActivity(new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)); }
                    catch (RuntimeException error) { report("휴대폰 설정에서 접근성을 열어 주세요."); }
                });
            }
        } else {
            b.setTitle("스피커로 들을까요?")
                .setMessage("TalkBack이 읽는 문제와 내 답이 주변에 들릴 수 있어요. 휴대폰의 음량 설정은 그대로예요.\n\n학습 화면에서 최대 10분 동안 사용해요. 앱을 벗어나거나 ‘기본 출력으로’를 누르면 원래 출력으로 돌아가요.")
                .setNegativeButton("취소", null)
                .setPositiveButton("스피커로 듣기", (d, which) -> start());
        }
        dialog = b.create();
        dialog.setOnDismissListener(d -> { if (dialog == d) dialog = null; });
        dialog.show();
        dialog.getButton(AlertDialog.BUTTON_NEGATIVE).requestFocus();
    }

    private void start() {
        if (!foreground || requested) return;
        try {
            String reason = blocked();
            if (reason != null) { report(reason); return; }
            AudioDeviceInfo target = null;
            for (AudioDeviceInfo d : audio.getAvailableCommunicationDevices()) {
                if (speaker(d)) target = d;
            }
            if (target == null) { report("이 기기에서 내장 스피커를 찾지 못했어요."); return; }
            if (Build.VERSION.SDK_INT >= 33 && accessibilityOnSpeaker()) {
                report("이미 휴대폰 스피커로 안내하고 있어요.");
                return;
            }
            if (Build.VERSION.SDK_INT < 33 && speaker(audio.getCommunicationDevice())) {
                report("이미 휴대폰 스피커가 선택돼 있어요.");
                return;
            }
            openOutput();
            requested = audio.setCommunicationDevice(target);
            if (!requested) { release(); report("스피커로 전환할 수 없어요. 잠시 후 다시 시도해 주세요."); return; }
            audio.registerAudioDeviceCallback(devices, main);
            audio.addOnModeChangedListener(getContext().getMainExecutor(), mode);
            audio.addOnCommunicationDeviceChangedListener(getContext().getMainExecutor(), route);
            reader.addTouchExplorationStateChangeListener(exploration, main);
            report("스피커로 전환 중이에요.");
            main.postDelayed(firstCheck, 450);
            main.postDelayed(timeout, LIMIT_MS);
        } catch (RuntimeException unavailable) {
            release();
            report("스피커 연결을 확인하지 못했어요. 기본 출력을 사용해요.");
        }
    }

    @RequiresApi(33)
    private boolean accessibilityOnSpeaker() {
        List<AudioDeviceInfo> outputs = audio.getAudioDevicesForAttributes(new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_ASSISTANCE_ACCESSIBILITY)
                .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
        return outputs.size() == 1 && speaker(outputs.get(0));
    }

    private void confirm(boolean retry) {
        if (!requested) return;
        try {
            if (blocked() == null && speaker(audio.getCommunicationDevice())
                    && (Build.VERSION.SDK_INT < 33 || accessibilityOnSpeaker())) {
                active = true;
                report("스피커로 듣고 있어요. 끄려면 ‘기본 출력으로’를 누르세요.");
                return;
            }
            if (retry) { main.postDelayed(lastCheck, 950); return; }
        } catch (RuntimeException ignored) { /* Do not claim an unverified change. */ }
        stop("스피커 연결을 확인하지 못해 기본 출력으로 돌아갔어요.");
    }

    // On Galaxy the request expires within seconds without an active playback client.
    // Use one zero-filled buffer only while foreground routing is explicitly requested.
    private void openOutput() {
        int rate = 24000;
        output = new AudioTrack.Builder()
                .setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build())
                .setAudioFormat(new AudioFormat.Builder().setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                        .setSampleRate(rate).setChannelMask(AudioFormat.CHANNEL_OUT_MONO).build())
                .setTransferMode(AudioTrack.MODE_STATIC).setBufferSizeInBytes(rate * 2).build();
        if (output.write(new short[rate], 0, rate) != rate ||
                output.setLoopPoints(0, rate, LIMIT_MS / 1000) != AudioTrack.SUCCESS) {
            throw new IllegalStateException("Output unavailable");
        }
        output.play();
    }

    @PluginMethod public void reset(PluginCall call) {
        main.post(() -> {
            closeDialog();
            stop("기본 소리 출력으로 돌아갔어요.");
            call.resolve(state(""));
        });
    }

    private void stop(String message) {
        if (!requested) return;
        release();
        report(message);
    }

    private void release() {
        boolean owned = requested;
        requested = active = false;
        main.removeCallbacks(timeout);
        main.removeCallbacks(firstCheck);
        main.removeCallbacks(lastCheck);
        if (owned) {
            // A partial registration must not prevent cleanup of the other resources.
            safely(() -> audio.unregisterAudioDeviceCallback(devices));
            safely(() -> audio.removeOnModeChangedListener(mode));
            safely(() -> audio.removeOnCommunicationDeviceChangedListener(route));
            safely(() -> reader.removeTouchExplorationStateChangeListener(exploration));
            safely(() -> audio.clearCommunicationDevice());
        }
        if (output != null) { safely(output::release); output = null; }
    }

    private static void safely(Runnable action) {
        try { action.run(); }
        catch (RuntimeException ignored) { android.util.Log.w("StudySpeaker", "Audio cleanup unavailable"); }
    }

    private void closeDialog() {
        if (dialog != null) { dialog.dismiss(); dialog = null; }
    }
    @Override protected void handleOnResume() { foreground = true; }
    @Override protected void handleOnPause() {
        foreground = false;
        closeDialog();
        stop("");
    }
    @Override protected void handleOnDestroy() { handleOnPause(); }
}
