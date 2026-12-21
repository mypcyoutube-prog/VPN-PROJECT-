import 'package:flutter/services.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../../core/constants/storage_keys.dart';

// Google UMP consent flow. The native UMP SDK is invoked through a platform
// channel; link the UMP native module as described in the deployment guide.
class ConsentService {
  static const _channel = MethodChannel('vpn_app/ump');

  Future<bool> hasConsent() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getBool(StorageKeys.adsConsent) ?? false;
  }

  Future<void> requestConsentIfNeeded() async {
    if (await hasConsent()) return;
    final prefs = await SharedPreferences.getInstance();
    try {
      final granted = await _channel.invokeMethod<bool>('requestConsent');
      if (granted == true) {
        await prefs.setBool(StorageKeys.adsConsent, true);
      }
    } on MissingPluginException {
      // UMP native module not linked in this build; ads stay disabled until
      // consent is granted on a build that includes it.
    }
  }
}
