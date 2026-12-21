class PlanModel {
  PlanModel({
    required this.id,
    required this.name,
    required this.price,
    required this.durationDays,
    required this.isActive,
  });

  final String id;
  final String name;
  final double price;
  final int durationDays;
  final bool isActive;

  factory PlanModel.fromJson(Map<String, dynamic> json) => PlanModel(
        id: json['id']?.toString() ?? '',
        name: json['name']?.toString() ?? '',
        // Prisma Decimal values are serialized as strings.
        price: double.tryParse(json['price']?.toString() ?? '') ?? 0,
        durationDays: (json['durationDays'] as num?)?.toInt() ?? 30,
        isActive: json['isActive'] == true,
      );
}
