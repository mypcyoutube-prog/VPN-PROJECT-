import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/network/api_client.dart';
import '../data/server_config_model.dart';
import '../data/server_repository.dart';
import '../data/server_model.dart';

final serverRepositoryProvider = Provider<ServerRepository>(
  (ref) => ServerRepository(ref.watch(apiClientProvider)),
);

class ServerState {
  const ServerState({
    this.items = const [],
    this.loading = false,
    this.error,
    this.selectedServer,
    this.selectedConfig,
  });

  final List<ServerModel> items;
  final bool loading;
  final String? error;
  final ServerModel? selectedServer;
  final ServerConfigModel? selectedConfig;

  ServerState copyWith({
    List<ServerModel>? items,
    bool? loading,
    String? error,
    ServerConfigModel? selectedConfig,
  }) =>
      ServerState(
        items: items ?? this.items,
        loading: loading ?? this.loading,
        error: error,
        selectedServer: this.selectedServer,
        selectedConfig: selectedConfig ?? this.selectedConfig,
      );
}

class ServerNotifier extends StateNotifier<ServerState> {
  ServerNotifier(this._repository) : super(const ServerState());

  final ServerRepository _repository;

  Future<void> fetchServers({String? search}) async {
    state = state.copyWith(loading: true);
    try {
      final items = await _repository.listServers(search: search);
      state = ServerState(items: items, selectedServer: state.selectedServer);
    } catch (error) {
      state = state.copyWith(loading: false, error: error.toString());
    }
  }

  void selectServer(ServerModel server) {
    state = ServerState(items: state.items, selectedServer: server);
  }

  Future<bool> loadSelectedConfig() async {
    final server = state.selectedServer;
    if (server == null) return false;
    try {
      final config = await _repository.getServerConfig(server.id);
      state = state.copyWith(selectedConfig: config);
      return true;
    } catch (error) {
      state = state.copyWith(error: error.toString());
      return false;
    }
  }
}

final serverProvider = StateNotifierProvider<ServerNotifier, ServerState>(
  (ref) => ServerNotifier(ref.watch(serverRepositoryProvider)),
);
