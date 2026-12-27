import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'ads_config_model.dart';

class AdService {
  bool get shouldShowAds => false;

  Future<void> initialize(
    AdsConfigModel config, {
    bool isPremium = false,
  }) async {}

  void setPremium(bool value) {}

  String? nativeAdUnitId() => null;

  Future<void> maybeShowInterstitial() async {}

  Future<bool> showRewarded(void Function() onRewarded) async => false;
}

final adServiceProvider = Provider<AdService>((ref) => AdService());
