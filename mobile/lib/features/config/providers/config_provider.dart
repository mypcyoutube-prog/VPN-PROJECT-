import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/network/api_client.dart';
import '../data/app_config_model.dart';
import '../data/config_repository.dart';

final configRepositoryProvider = Provider<ConfigRepository>(
  (ref) => ConfigRepository(ref.watch(apiClientProvider)),
);

class ConfigState {
  const ConfigState({this.config, this.loading = false, this.error});

  final PublicConfigModel? config;
  final bool loading;
  final String? error;

  ConfigState copyWith({PublicConfigModel? config, bool? loading, String? error}) =>
      ConfigState(
        config: config ?? this.config,
        loading: loading ?? this.loading,
        error: error,
      );
}

class ConfigNotifier extends StateNotifier<ConfigState> {
  ConfigNotifier(this._repository) : super(const ConfigState());

  final ConfigRepository _repository;

  Future<PublicConfigModel?> fetchConfig() async {
    state = state.copyWith(loading: true);
    try {
      final config = await _repository.fetchConfig();
      state = state.copyWith(config: config, loading: false);
      return config;
    } catch (error) {
      state = state.copyWith(loading: false, error: error.toString());
      return null;
    }
  }
}

final configProvider =
    StateNotifierProvider<ConfigNotifier, ConfigState>(
  (ref) => ConfigNotifier(ref.watch(configRepositoryProvider)),
);
