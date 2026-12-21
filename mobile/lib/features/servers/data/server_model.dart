class ServerModel {
  ServerModel({
    required this.id,
    required this.name,
    required this.country,
    required this.countryCode,
    required this.tier,
    required this.protocol,
    this.ip,
    this.latencyMs,
    this.isActive = true,
    this.source,
  });

  final String id;
  final String name;
  final String country;
  final String countryCode;
  final String tier;
  final String protocol;
  final String? ip;
  final int? latencyMs;
  final bool isActive;
  final String? source;

  factory ServerModel.fromJson(Map<String, dynamic> json) => ServerModel(
        id: json['id']?.toString() ?? '',
        name: json['name']?.toString() ?? '',
        country: json['country']?.toString() ?? '',
        countryCode: json['countryCode']?.toString() ?? '',
        tier: json['tier']?.toString() ?? 'FREE',
        protocol: json['protocol']?.toString() ?? 'OPENVPN',
        ip: json['ip']?.toString(),
        latencyMs: (json['latencyMs'] as num?)?.toInt(),
        isActive: json['isActive'] == true,
        source: json['source']?.toString(),
      );

  bool get isPremium => tier == 'PREMIUM';
}
