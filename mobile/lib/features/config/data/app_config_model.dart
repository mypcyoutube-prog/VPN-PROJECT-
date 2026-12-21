import '../../ads/ads_config_model.dart';

class AppConfigModel {
  AppConfigModel({
    required this.minVersion,
    required this.maintenanceMode,
    this.maintenanceMessage,
    this.privacyUrl,
    this.termsUrl,
  });

  final String minVersion;
  final bool maintenanceMode;
  final String? maintenanceMessage;
  final String? privacyUrl;
  final String? termsUrl;

  factory AppConfigModel.fromJson(Map<String, dynamic> json) => AppConfigModel(
        minVersion: json['minVersion']?.toString() ?? '1.0.0',
        maintenanceMode: json['maintenanceMode'] == true,
        maintenanceMessage: json['maintenanceMessage']?.toString(),
        privacyUrl: json['privacyUrl']?.toString(),
        termsUrl: json['termsUrl']?.toString(),
      );
}

class PublicConfigModel {
  PublicConfigModel({required this.app, required this.ads});

  final AppConfigModel app;
  final Map<String, AdsConfigModel?> ads;

  factory PublicConfigModel.fromJson(Map<String, dynamic> json) {
    final adsJson = json['ads'] as Map? ?? {};
    return PublicConfigModel(
      app: AppConfigModel.fromJson(
          Map<String, dynamic>.from(json['app'] as Map? ?? {})),
      ads: adsJson.map((key, value) => MapEntry(
            key.toString(),
            value == null
                ? null
                : AdsConfigModel.fromJson(
                    Map<String, dynamic>.from(value as Map)),
          )),
    );
  }

  AdsConfigModel? adsFor(String platform) => ads[platform];
}
