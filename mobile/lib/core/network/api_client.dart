import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import '../constants/api_endpoints.dart';
import '../constants/storage_keys.dart';
import 'api_exception.dart';

class ApiClient {
  ApiClient() {
    _dio = Dio(BaseOptions(
      baseUrl: ApiEndpoints.baseUrl,
      connectTimeout: const Duration(seconds: 15),
      receiveTimeout: const Duration(seconds: 20),
    ));
    _dio.interceptors.add(InterceptorsWrapper(
      onRequest: (options, handler) async {
        final token = await _storage.read(key: StorageKeys.accessToken);
        if (token != null) options.headers['Authorization'] = 'Bearer $token';
        handler.next(options);
      },
      onError: (error, handler) async {
        if (error.response?.statusCode == 401 &&
            !error.requestOptions.path.contains('/auth/')) {
          if (await _refreshTokens()) {
            final token = await _storage.read(key: StorageKeys.accessToken);
            final request = error.requestOptions;
            request.headers['Authorization'] = 'Bearer $token';
            handler.resolve(await _dio.fetch(request));
            return;
          }
        }
        handler.next(error);
      },
    ));
  }

  late final Dio _dio;
  static const _storage = FlutterSecureStorage();

  Future<dynamic> get(String path, {Map<String, dynamic>? query}) async =>
      _unwrap(await _dio.get(path, queryParameters: query));

  Future<dynamic> post(String path, [Map<String, dynamic>? body]) async =>
      _unwrap(await _dio.post(path, data: body));

  dynamic _unwrap(Response response) {
    final payload = response.data;
    if (payload is Map && payload['success'] == true) return payload['data'];
    final message = payload is Map ? payload['message']?.toString() : null;
    throw ApiException(message ?? 'Request failed', statusCode: response.statusCode);
  }

  Future<bool> _refreshTokens() async {
    try {
      final refreshToken = await _storage.read(key: StorageKeys.refreshToken);
      if (refreshToken == null) return false;
      final response =
          await _dio.post(ApiEndpoints.refresh, data: {'refreshToken': refreshToken});
      final tokens = response.data['data']['tokens'] as Map;
      await _storage.write(key: StorageKeys.accessToken, value: tokens['accessToken']);
      await _storage.write(key: StorageKeys.refreshToken, value: tokens['refreshToken']);
      return true;
    } catch (_) {
      return false;
    }
  }

  void dispose() => _dio.close();
}

final apiClientProvider = Provider<ApiClient>((ref) => ApiClient());
