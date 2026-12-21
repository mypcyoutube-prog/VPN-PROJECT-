import '../../../core/constants/api_endpoints.dart';
import '../../../core/network/api_client.dart';
import 'plan_model.dart';

class PlanRepository {
  PlanRepository(this._api);

  final ApiClient _api;

  Future<List<PlanModel>> listPlans() async {
    final data = await _api.get(ApiEndpoints.plans);
    return (data as List)
        .map((item) => PlanModel.fromJson(Map<String, dynamic>.from(item as Map)))
        .toList();
  }
}
