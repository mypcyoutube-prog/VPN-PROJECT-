class ProductDetails {
  const ProductDetails({
    required this.id,
    required this.title,
    required this.description,
    required this.price,
  });

  final String id;
  final String title;
  final String description;
  final String price;
}

class PurchaseDetails {
  const PurchaseDetails({required this.productID});

  final String productID;
}

class PurchaseService {
  PurchaseService({required this.onVerifiedPurchase});

  final Future<void> Function(PurchaseDetails purchase) onVerifiedPurchase;

  Future<void> init() async {}

  Future<List<ProductDetails>> loadProducts(Set<String> productIds) async => [];

  Future<void> buy(ProductDetails product) async {
    throw UnsupportedError('In-app purchases are not available in the web preview');
  }

  Future<void> restore() async {}

  void dispose() {}
}
