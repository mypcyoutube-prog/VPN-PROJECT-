import 'dart:async';
import 'package:in_app_purchase/in_app_purchase.dart';

export 'package:in_app_purchase/in_app_purchase.dart'
    show ProductDetails, PurchaseDetails;

// Wraps in_app_purchase. Receipt verification must happen on the backend in
// production (see the security checklist in the README) before premium is
// granted to a user.
class PurchaseService {
  PurchaseService({required this.onVerifiedPurchase});

  final Future<void> Function(PurchaseDetails purchase) onVerifiedPurchase;

  final InAppPurchase _iap = InAppPurchase.instance;
  StreamSubscription<List<PurchaseDetails>>? _subscription;

  Future<void> init() async {
    _subscription = _iap.purchaseStream.listen((purchases) async {
      for (final purchase in purchases) {
        if (purchase.status == PurchaseStatus.purchased ||
            purchase.status == PurchaseStatus.restored) {
          await onVerifiedPurchase(purchase);
          await _iap.completePurchase(purchase);
        } else if (purchase.status == PurchaseStatus.error) {
          // Error is available on the platform transaction when needed.
          continue;
        }
      }
    });
  }

  Future<List<ProductDetails>> loadProducts(Set<String> productIds) async {
    final response = await _iap.queryProductDetails(productIds);
    return response.productDetails;
  }

  Future<void> buy(ProductDetails product) async {
    await _iap.buyNonConsumable(
      purchaseParam: PurchaseParam(product: product),
    );
  }

  Future<void> restore() => _iap.restorePurchases();

  void dispose() => _subscription?.cancel();
}
