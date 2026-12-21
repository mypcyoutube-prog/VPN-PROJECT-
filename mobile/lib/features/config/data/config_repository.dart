import '../../../core/constants/api_endpoints.dart';
import '../../../core/network/api_client.dart';
import 'app_config_model.dart';

class ConfigRepository {
  ConfigRepository(this._api);

  final ApiClient _api;

  Future<PublicConfigModel> fetchConfig() async {
    final data = await _api.get(ApiEndpoints.config);
    return PublicConfigModel.fromJson(Map<String, dynamic>.from(data as Map));
  }
}
