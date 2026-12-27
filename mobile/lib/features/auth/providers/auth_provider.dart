import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/constants/storage_keys.dart';
import '../../../core/network/api_client.dart';
import '../../config/providers/config_provider.dart';
import '../data/auth_repository.dart';
import '../data/secure_token_storage.dart';

final tokenStorageProvider =
    Provider<SecureTokenStorage>((ref) => const SecureTokenStorage());

final authRepositoryProvider = Provider<AuthRepository>(
  (ref) => AuthRepository(
    ref.watch(apiClientProvider),
    ref.watch(tokenStorageProvider),
  ),
);

class AuthState {
  const AuthState({this.initialized = false, this.userId, this.tier});

  final bool initialized;
  final String? userId;
  final String? tier;

  AuthState copyWith({bool? initialized, String? userId, String? tier}) =>
      AuthState(
        initialized: initialized ?? this.initialized,
        userId: userId ?? this.userId,
        tier: tier ?? this.tier,
      );
}

class AuthNotifier extends StateNotifier<AuthState> {
  AuthNotifier(this._repository, this._storage) : super(const AuthState());

  final AuthRepository _repository;
  final SecureTokenStorage _storage;

  Future<void> init() async {
    final userId = await _storage.read(StorageKeys.userId);
    final tier = await _storage.read(StorageKeys.tier);
    state = state.copyWith(initialized: true, userId: userId, tier: tier);
  }

  Future<bool> login() async {
    try {
      final session = await _repository.deviceLogin();
      final user = session['user'] as Map;
      state = state.copyWith(
        initialized: true,
        userId: user['id']?.toString(),
        tier: user['tier']?.toString(),
      );
      return true;
    } catch (_) {
      return false;
    }
  }

  Future<void> logout() async {
    await _repository.logout();
    state = const AuthState(initialized: true);
  }
}

final authProvider = StateNotifierProvider<AuthNotifier, AuthState>(
  (ref) => AuthNotifier(
    ref.watch(authRepositoryProvider),
    ref.watch(tokenStorageProvider),
  ),
);
