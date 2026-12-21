class AdsConfigModel {
  AdsConfigModel({
    required this.platform,
    required this.adsEnabled,
    required this.appId,
    this.bannerId,
    this.interstitialId,
    this.rewardedId,
    this.nativeId,
    this.appOpenId,
    required this.interstitialIntervalSec,
  });

  final String platform;
  final bool adsEnabled;
  final String appId;
  final String? bannerId;
  final String? interstitialId;
  final String? rewardedId;
  final String? nativeId;
  final String? appOpenId;
  final int interstitialIntervalSec;

  factory AdsConfigModel.fromJson(Map<String, dynamic> json) => AdsConfigModel(
        platform: json['platform']?.toString() ?? 'ANDROID',
        adsEnabled: json['adsEnabled'] == true,
        appId: json['appId']?.toString() ?? '',
        bannerId: json['bannerId']?.toString(),
        interstitialId: json['interstitialId']?.toString(),
        rewardedId: json['rewardedId']?.toString(),
        nativeId: json['nativeId']?.toString(),
        appOpenId: json['appOpenId']?.toString(),
        interstitialIntervalSec:
            (json['interstitialIntervalSec'] as num?)?.toInt() ?? 300,
      );

  // Google's public test ad IDs always contain this publisher prefix.
  bool get isTestMode => appId.contains('ca-app-pub-3940256099942544');
}
