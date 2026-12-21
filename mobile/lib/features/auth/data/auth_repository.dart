import 'package:uuid/uuid.dart';
import '../../../core/constants/api_endpoints.dart';
import '../../../core/constants/storage_keys.dart';
import '../../../core/network/api_client.dart';
import 'secure_token_storage.dart';

class AuthRepository {
  AuthRepository(this._api, this._storage);

  final ApiClient _api;
  final SecureTokenStorage _storage;
  static const _uuid = Uuid();

  Future<String> ensureDeviceId() async {
    var deviceId = await _storage.read(StorageKeys.deviceId);
    if (deviceId == null) {
      deviceId = _uuid.v4();
      await _storage.write(key: StorageKeys.deviceId, value: deviceId);
    }
    return deviceId;
  }

  Future<Map<String, dynamic>> deviceLogin() async {
    final deviceId = await ensureDeviceId();
    final data = await _api.post(ApiEndpoints.deviceAuth, {'deviceId': deviceId});
    final session = Map<String, dynamic>.from(data as Map);
    await _storage.saveSession(session);
    return session;
  }

  Future<void> logout() => _storage.clear();
}
