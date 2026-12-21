class ApiEndpoints {
  // Override at build time: --dart-define=API_BASE_URL=https://api.example.com/api/v1
  static const String baseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://localhost:5000/api/v1',
  );

  static const String deviceAuth = '/auth/device';
  static const String refresh = '/auth/refresh';
  static const String servers = '/servers';
  static const String config = '/config';
  static const String plans = '/plans';
  static const String connections = '/connections';

  static String serverConfig(String id) => '/servers/$id/config';
}
