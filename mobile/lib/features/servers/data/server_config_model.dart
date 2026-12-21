class ServerConfigModel {
  ServerConfigModel({
    required this.serverId,
    required this.config,
    required this.protocol,
    this.username,
    this.password,
  });

  final String serverId;
  final String config;
  final String protocol;
  final String? username;
  final String? password;

  factory ServerConfigModel.fromJson(Map<String, dynamic> json) =>
      ServerConfigModel(
        serverId: json['id']?.toString() ?? '',
        config: json['config']?.toString() ?? '',
        protocol: json['protocol']?.toString() ?? 'OPENVPN',
        username: json['username']?.toString(),
        password: json['password']?.toString(),
      );
}
