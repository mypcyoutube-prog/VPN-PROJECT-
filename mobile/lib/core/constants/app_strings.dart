import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'storage_keys.dart';

// Runtime translations. The same strings live in lib/l10n/*.arb for gen-l10n.
class AppStrings {
  static const Map<String, Map<String, String>> _values = {
    'en': {
      'app_name': 'VPN App',
      'connect': 'Connect',
      'disconnect': 'Disconnect',
      'connecting': 'Connecting…',
      'connected': 'Connected',
      'free': 'Free',
      'premium': 'Premium',
      'settings': 'Settings',
      'servers': 'Servers',
      'search_servers': 'Search servers',
      'no_ads': 'No ads',
      'maintenance': 'Under maintenance',
      'update_required': 'Update required',
      'login_required': 'Sign in to continue',
    },
    'bn': {
      'app_name': 'ভিপিএন অ্যাপ',
      'connect': 'কানেক্ট',
      'disconnect': 'ডিসকানেক্ট',
      'connecting': 'কানেক্ট হচ্ছে…',
      'connected': 'কানেক্টেড',
      'free': 'ফ্রি',
      'premium': 'প্রিমিয়াম',
      'settings': 'সেটিংস',
      'servers': 'সারভার',
      'search_servers': 'সারভার খুঁজুন',
      'no_ads': 'বিজ্ঞাপন নেই',
      'maintenance': 'রক্ষণাবেক্ষণ চলছে',
      'update_required': 'আপডেট প্রয়োজন',
      'login_required': 'চালিয়ে যেতে সাইন ইন করুন',
    },
  };

  static String t(String key) => _values[AppLocale.language]?[key] ??
      _values['en']![key] ??
      key;
}

class AppLocale extends ChangeNotifier {
  AppLocale._();

  static final AppLocale instance = AppLocale._();

  static String get language => _language;
  static String _language = 'en';

  static Future<void> init() async {
    final prefs = await SharedPreferences.getInstance();
    _language = prefs.getString(StorageKeys.language) ?? 'en';
  }

  Future<void> setLanguage(String language) async {
    _language = language;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(StorageKeys.language, language);
    instance.notifyListeners();
  }
}
