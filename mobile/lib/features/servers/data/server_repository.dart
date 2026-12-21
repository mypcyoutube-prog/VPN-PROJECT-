import '../../../core/constants/api_endpoints.dart';
import '../../../core/network/api_client.dart';
import 'server_config_model.dart';
import 'server_model.dart';

class ServerRepository {
  ServerRepository(this._api);

  final ApiClient _api;

  Future<List<ServerModel>> listServers({String? search, String? countryCode}) async {
    final data = await _api.get(ApiEndpoints.servers, query: {
      if (search != null && search.isNotEmpty) 'search': search,
      if (countryCode != null && countryCode.isNotEmpty) 'countryCode': countryCode,
    });
    return (data as List)
        .map((item) => ServerModel.fromJson(Map<String, dynamic>.from(item as Map)))
        .toList();
  }

  Future<ServerConfigModel> getServerConfig(String id) async {
    final data = await _api.get(ApiEndpoints.serverConfig(id));
    return ServerConfigModel.fromJson(Map<String, dynamic>.from(data as Map));
  }
}
