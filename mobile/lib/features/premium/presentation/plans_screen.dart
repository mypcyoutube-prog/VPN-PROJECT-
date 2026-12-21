import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:in_app_purchase/in_app_purchase.dart';
import '../../../core/network/api_client.dart';
import '../data/plan_model.dart';
import '../data/plan_repository.dart';
import '../purchase_service.dart';
import '../providers/premium_provider.dart';

final planRepositoryProvider = Provider<PlanRepository>(
  (ref) => PlanRepository(ref.watch(apiClientProvider)),
);

class PlansScreen extends ConsumerStatefulWidget {
  const PlansScreen({super.key});

  @override
  ConsumerState<PlansScreen> createState() => _PlansScreenState();
}

class _PlansScreenState extends ConsumerState<PlansScreen> {
  List<PlanModel> _plans = [];
  Map<String, ProductDetails> _products = {};
  bool _loading = true;
  late final PurchaseService _purchaseService;

  @override
  void initState() {
    super.initState();
    _purchaseService = PurchaseService(onVerifiedPurchase: _onVerifiedPurchase);
    _purchaseService.init();
    _load();
  }

  Future<void> _load() async {
    try {
      final plans = await ref.read(planRepositoryProvider).listPlans();
      final products = await _purchaseService.loadProducts(
          plans.map((plan) => plan.id).toSet());
      if (!mounted) return;
      setState(() {
        _plans = plans;
        _products = {for (final product in products) product.id: product};
        _loading = false;
      });
    } catch (error) {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _onVerifiedPurchase(PurchaseDetails purchase) async {
    final plan = _plans.firstWhere(
      (plan) => plan.id == purchase.productID,
      orElse: () => _plans.first,
    );
    await ref.read(premiumProvider.notifier).grantPremium(plan.durationDays);
    if (mounted) {
      ScaffoldMessenger.of(context)
          .showSnackBar(const SnackBar(content: Text('Premium activated')));
    }
  }

  @override
  void dispose() {
    _purchaseService.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final premium = ref.watch(premiumProvider);
    return Scaffold(
      appBar: AppBar(title: const Text('Premium')),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : ListView(
              padding: const EdgeInsets.all(16),
              children: [
                const Text(
                  'No ads • Faster servers • All countries',
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: 16),
                if (premium.isPremium)
                  const Card(
                    child: ListTile(
                      leading: Icon(Icons.diamond),
                      title: Text('You have Premium'),
                    ),
                  ),
                ..._plans.map((plan) {
                  final product = _products[plan.id];
                  return Card(
                    child: ListTile(
                      title: Text(plan.name),
                      subtitle: Text('${plan.durationDays} days • \$${plan.price}'),
                      trailing: ElevatedButton(
                        onPressed: product == null
                            ? null
                            : () => _purchaseService.buy(product),
                        child: Text(product == null ? 'Unavailable' : 'Buy'),
                      ),
                    ),
                  );
                }),
                TextButton(
                  onPressed: () => _purchaseService.restore(),
                  child: const Text('Restore purchases'),
                ),
              ],
            ),
    );
  }
}
