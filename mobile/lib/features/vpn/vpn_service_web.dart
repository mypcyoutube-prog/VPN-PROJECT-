import 'dart:async';
import '../servers/data/server_config_model.dart';
import 'vpn_status.dart';

abstract class VpnService {
  VpnStatus get status;
  Stream<VpnStatus> get statusStream;
  Future<void> connect(ServerConfigModel config);
  Future<void> disconnect();
}

class VpnPluginService implements VpnService {
  VpnPluginService();

  final _statusController = StreamController<VpnStatus>.broadcast();

  @override
  VpnStatus get status => VpnStatus.disconnected;

  @override
  Stream<VpnStatus> get statusStream => _statusController.stream;

  @override
  Future<void> connect(ServerConfigModel config) async {
    throw UnsupportedError('VPN is not available in the web preview');
  }

  @override
  Future<void> disconnect() async {}
}
