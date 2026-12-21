import 'package:axevpn_flutter/openvpn_flutter.dart';
import '../servers/data/server_config_model.dart';
import 'vpn_status.dart';

// The UI depends only on this interface. Swapping the VPN plugin or protocol
// only requires changing the implementation below, never the screens.
abstract class VpnService {
  VpnStatus get status;
  Stream<VpnStatus> get statusStream;
  Future<void> connect(ServerConfigModel config);
  Future<void> disconnect();
}

// Verified against axevpn_flutter 3.1.0 (OpenVPN engine API).
class VpnPluginService implements VpnService {
  VpnPluginService({
    this.iosProviderBundleIdentifier,
    this.iosLocalizedDescription,
    this.iosGroupIdentifier,
  }) {
    _openVpn = OpenVPN(
      onVpnStageChanged: (stage, raw) => _setStatus(_mapStage(stage)),
    );
  }

  // iOS Network Extension values; ignored on Android.
  final String? iosProviderBundleIdentifier;
  final String? iosLocalizedDescription;
  final String? iosGroupIdentifier;

  late final OpenVPN _openVpn;
  final _statusController = StreamController<VpnStatus>.broadcast();
  VpnStatus _status = VpnStatus.disconnected;

  @override
  VpnStatus get status => _status;

  @override
  Stream<VpnStatus> get statusStream => _statusController.stream;

  void _setStatus(VpnStatus value) {
    _status = value;
    _statusController.add(value);
  }

  VpnStatus _mapStage(VPNStage stage) {
    if (stage == VPNStage.connected) return VpnStatus.connected;
    if (stage == VPNStage.error || stage == VPNStage.denied) {
      return VpnStatus.error;
    }
    if (stage == VPNStage.disconnected || stage == VPNStage.exiting) {
      return VpnStatus.disconnected;
    }
    return VpnStatus.connecting;
  }

  @override
  Future<void> connect(ServerConfigModel config) async {
    _setStatus(VpnStatus.connecting);
    try {
      await _openVpn.initialize(
        providerBundleIdentifier: iosProviderBundleIdentifier,
        localizedDescription: iosLocalizedDescription,
        groupIdentifier: iosGroupIdentifier,
      );
      await _openVpn.connect(
        config.config,
        config.serverId,
        username: config.username,
        password: config.password,
      );
      _setStatus(VpnStatus.connected);
    } catch (error) {
      _setStatus(VpnStatus.error);
      rethrow;
    }
  }

  @override
  Future<void> disconnect() async {
    _openVpn.disconnect();
    _setStatus(VpnStatus.disconnected);
  }
}
