import 'dart:async';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/constants/api_endpoints.dart';
import '../../core/network/api_client.dart';
import '../servers/providers/server_provider.dart';
import 'vpn_service.dart' if (dart.library.html) 'vpn_service_web.dart';
import 'vpn_status.dart';

final vpnServiceProvider = Provider<VpnService>((ref) => VpnPluginService());

class VpnState {
  const VpnState({
    this.status = VpnStatus.disconnected,
    this.connectedSeconds = 0,
    this.downloadSpeed = 0,
    this.uploadSpeed = 0,
    this.error,
  });

  final VpnStatus status;
  final int connectedSeconds;
  final int downloadSpeed;
  final int uploadSpeed;
  final String? error;

  VpnState copyWith({
    VpnStatus? status,
    int? connectedSeconds,
    int? downloadSpeed,
    int? uploadSpeed,
    String? error,
  }) =>
      VpnState(
        status: status ?? this.status,
        connectedSeconds: connectedSeconds ?? this.connectedSeconds,
        downloadSpeed: downloadSpeed ?? this.downloadSpeed,
        uploadSpeed: uploadSpeed ?? this.uploadSpeed,
        error: error,
      );
}

class VpnNotifier extends StateNotifier<VpnState> {
  VpnNotifier(this._vpnService, this._api, this._ref) : super(const VpnState()) {
    _vpnService.statusStream.listen((status) {
      if (mounted) state = state.copyWith(status: status);
    });
  }

  final VpnService _vpnService;
  final ApiClient _api;
  final Ref _ref;
  Timer? _timer;

  Future<void> connect() async {
    final server = _ref.read(serverProvider).selectedServer;
    if (server == null) {
      state = state.copyWith(error: 'No server selected');
      return;
    }

    state = state.copyWith(status: VpnStatus.connecting);
    final loaded = await _ref.read(serverProvider.notifier).loadSelectedConfig();
    final config = _ref.read(serverProvider).selectedConfig;
    if (!loaded || config == null) {
      state = state.copyWith(
          status: VpnStatus.error, error: 'Could not load server config');
      return;
    }

    try {
      await _vpnService.connect(config);
      await _api.post(ApiEndpoints.connections,
          {'action': 'connect', 'serverId': server.id});
      _startTimer();
      state = state.copyWith(status: VpnStatus.connected, connectedSeconds: 0);
    } catch (error) {
      state = state.copyWith(status: VpnStatus.error, error: error.toString());
    }
  }

  Future<void> disconnect() async {
    _timer?.cancel();
    try {
      await _vpnService.disconnect();
    } finally {
      try {
        await _api.post(ApiEndpoints.connections, {'action': 'disconnect'});
      } catch (_) {
        // Connection already closed server-side; nothing else to do.
      }
      state = state.copyWith(status: VpnStatus.disconnected, connectedSeconds: 0);
    }
  }

  void _startTimer() {
    _timer?.cancel();
    _timer = Timer.periodic(const Duration(seconds: 1), (_) {
      if (mounted) state = state.copyWith(connectedSeconds: state.connectedSeconds + 1);
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }
}

final vpnProvider = StateNotifierProvider<VpnNotifier, VpnState>((ref) =>
    VpnNotifier(ref.watch(vpnServiceProvider), ref.watch(apiClientProvider), ref));
