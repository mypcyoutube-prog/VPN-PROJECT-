import 'dart:async';
import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_mobile_ads/google_mobile_ads.dart';
import 'ads_config_model.dart';

const _androidTestAdUnitIds = {
  'native': 'ca-app-pub-3940256099942544/2247696110',
  'banner': 'ca-app-pub-3940256099942544/6300978111',
  'interstitial': 'ca-app-pub-3940256099942544/1033173712',
  'rewarded': 'ca-app-pub-3940256099942544/5224354917',
};

const _iosTestAdUnitIds = {
  'native': 'ca-app-pub-3940256099942544/3986624511',
  'banner': 'ca-app-pub-3940256099942544/2934735716',
  'interstitial': 'ca-app-pub-3940256099942544/4411468910',
  'rewarded': 'ca-app-pub-3940256099942544/1712485313',
};

class AdService {
  AdsConfigModel? _config;
  bool _premium = false;
  DateTime? _lastInterstitialAt;

  bool get shouldShowAds =>
      _config != null &&
      _config!.adsEnabled &&
      !_premium &&
      _config!.appId.isNotEmpty &&
      _config!.appId != 'not-set';

  Future<void> initialize(
    AdsConfigModel config, {
    bool isPremium = false,
  }) async {
    _config = config;
    _premium = isPremium;
    if (!shouldShowAds) return;
    await MobileAds.instance.initialize();
  }

  void setPremium(bool value) => _premium = value;

  String _testAdUnitId(String type) =>
      defaultTargetPlatform == TargetPlatform.iOS
          ? _iosTestAdUnitIds[type]!
          : _androidTestAdUnitIds[type]!;

  String _adUnitId(String? id, String testId) {
    // Debug builds and test configs always use Google test IDs.
    if (kDebugMode || _config?.isTestMode == true || id == null || id.isEmpty) {
      return testId;
    }
    return id;
  }

  String? nativeAdUnitId() {
    if (!shouldShowAds) return null;
    return _adUnitId(_config!.nativeId, _testAdUnitId('native'));
  }

  BannerAd? createBannerAd() {
    if (!shouldShowAds) return null;
    final ad = BannerAd(
      adUnitId: _adUnitId(_config!.bannerId, _testAdUnitId('banner')),
      size: AdSize.banner,
      request: const AdRequest(),
      listener: BannerAdListener(
        onAdFailedToLoad: (ad, error) => ad.dispose(),
      ),
    );
    ad.load();
    return ad;
  }

  Future<void> maybeShowInterstitial() async {
    if (!shouldShowAds) return;
    final interval = _config!.interstitialIntervalSec;
    final now = DateTime.now();
    if (_lastInterstitialAt != null &&
        now.difference(_lastInterstitialAt!).inSeconds < interval) {
      return;
    }

    final completer = Completer<void>();
    await InterstitialAd.load(
      adUnitId: _adUnitId(_config!.interstitialId, _testAdUnitId('interstitial')),
      request: const AdRequest(),
      adLoadCallback: InterstitialAdLoadCallback(
        onAdLoaded: (ad) {
          _lastInterstitialAt = now;
          ad.fullScreenContentCallback = FullScreenContentCallback(
            onAdDismissedFullScreenContent: (ad) {
              ad.dispose();
              completer.complete();
            },
          );
          ad.show();
        },
        onAdFailedToLoad: (error) => completer.complete(),
      ),
    );
    return completer.future;
  }

  // Completes true when the user watches to the end and earns the reward.
  Future<bool> showRewarded(void Function() onRewarded) async {
    if (!shouldShowAds) return false;
    final completer = Completer<bool>();

    await RewardedAd.load(
      adUnitId: _adUnitId(_config!.rewardedId, _testAdUnitId('rewarded')),
      request: const AdRequest(),
      rewardedAdLoadCallback: RewardedAdLoadCallback(
        onAdLoaded: (ad) {
          ad.fullScreenContentCallback = FullScreenContentCallback(
            onAdDismissedFullScreenContent: (ad) {
              ad.dispose();
              if (!completer.isCompleted) completer.complete(false);
            },
          );
          ad.show(
            onUserEarnedReward: (ad, reward) {
              onRewarded();
              if (!completer.isCompleted) completer.complete(true);
            },
          );
        },
        onAdFailedToLoad: (error) => completer.complete(false),
      ),
    );
    return completer.future;
  }
}

final adServiceProvider = Provider<AdService>((ref) => AdService());
