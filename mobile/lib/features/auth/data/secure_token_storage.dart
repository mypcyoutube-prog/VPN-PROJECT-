import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import '../../../core/constants/storage_keys.dart';

class SecureTokenStorage {
  const SecureTokenStorage([this._storage = const FlutterSecureStorage()]);

  final FlutterSecureStorage _storage;

  Future<void> saveSession(Map<String, dynamic> data) async {
    final tokens = data['tokens'] as Map;
    await _storage.write(
        key: StorageKeys.accessToken, value: tokens['accessToken']?.toString());
    await _storage.write(
        key: StorageKeys.refreshToken, value: tokens['refreshToken']?.toString());
    final user = data['user'] as Map?;
    if (user != null) {
      await _storage.write(key: StorageKeys.userId, value: user['id']?.toString());
      await _storage.write(key: StorageKeys.tier, value: user['tier']?.toString());
      await _storage.write(
          key: StorageKeys.premiumUntil, value: user['premiumUntil']?.toString());
    }
  }

  Future<String?> read(String key) => _storage.read(key: key);

  Future<void> write(String key, String? value) =>
      value == null
          ? _storage.delete(key: key)
          : _storage.write(key: key, value: value);

  Future<void> clear() => _storage.deleteAll();
}
