import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/constants/storage_keys.dart';
import '../../auth/data/secure_token_storage.dart';
import '../../auth/providers/auth_provider.dart';

class PremiumState {
  const PremiumState({this.isPremium = false, this.premiumUntil, this.temporaryUntil});

  final bool isPremium;
  final DateTime? premiumUntil;
  final DateTime? temporaryUntil;

  PremiumState copyWith({bool? isPremium, DateTime? premiumUntil, DateTime? temporaryUntil}) =>
      PremiumState(
        isPremium: isPremium ?? this.isPremium,
        premiumUntil: premiumUntil ?? this.premiumUntil,
        temporaryUntil: temporaryUntil ?? this.temporaryUntil,
      );
}

class PremiumNotifier extends StateNotifier<PremiumState> {
  PremiumNotifier(this._storage) : super(const PremiumState());

  final SecureTokenStorage _storage;

  Future<void> init() async {
    final tier = await _storage.read(StorageKeys.tier);
    final premiumUntil = await _storage.read(StorageKeys.premiumUntil);
    final temporaryUntil = await _storage.read(StorageKeys.temporaryPremiumUntil);
    _refresh(tier: tier, premiumUntil: premiumUntil, temporaryUntil: temporaryUntil);
  }

  void _refresh({String? tier, String? premiumUntil, String? temporaryUntil}) {
    final now = DateTime.now();
    final parsedPremium = premiumUntil != null ? DateTime.tryParse(premiumUntil) : null;
    final parsedTemporary =
        temporaryUntil != null ? DateTime.tryParse(temporaryUntil) : null;

    final paidActive = tier == 'PREMIUM' &&
        (parsedPremium == null || parsedPremium.isAfter(now));
    final temporaryActive = parsedTemporary != null && parsedTemporary.isAfter(now);

    state = PremiumState(
      isPremium: paidActive || temporaryActive,
      premiumUntil: parsedPremium,
      temporaryUntil: parsedTemporary,
    );
  }

  Future<void> grantPremium(int durationDays) async {
    final until = DateTime.now().add(Duration(days: durationDays));
    await _storage.write(StorageKeys.tier, 'PREMIUM');
    await _storage.write(StorageKeys.premiumUntil, until.toIso8601String());
    _refresh(tier: 'PREMIUM', premiumUntil: until.toIso8601String());
  }

  // Rewarded-ad unlock: temporary access without changing the paid tier.
  Future<void> grantTemporaryPremium(int minutes) async {
    final until = DateTime.now().add(Duration(minutes: minutes));
    await _storage.write(
        StorageKeys.temporaryPremiumUntil, until.toIso8601String());
    _refresh(temporaryUntil: until.toIso8601String());
  }
}

final premiumProvider = StateNotifierProvider<PremiumNotifier, PremiumState>(
  (ref) => PremiumNotifier(ref.watch(tokenStorageProvider)),
);
