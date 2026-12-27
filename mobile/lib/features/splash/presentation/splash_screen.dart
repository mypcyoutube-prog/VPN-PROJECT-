import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:package_info_plus/package_info_plus.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../../../core/constants/app_strings.dart';
import '../../../core/constants/storage_keys.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/widgets/loading_view.dart';
import '../../auth/providers/auth_provider.dart';
import '../../config/providers/config_provider.dart';

class SplashScreen extends ConsumerStatefulWidget {
  const SplashScreen({super.key});

  @override
  ConsumerState<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends ConsumerState<SplashScreen> {
  String? _maintenanceMessage;
  bool _updateRequired = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _bootstrap());
  }

  Future<void> _bootstrap() async {
    final config = await ref.read(configProvider.notifier).fetchConfig();
    if (!mounted) return;

    if (config?.app.maintenanceMode == true) {
      setState(() {
        _maintenanceMessage = config!.app.maintenanceMessage ??
            AppStrings.t('maintenance');
      });
      return;
    }

    final info = await PackageInfo.fromPlatform();
    if (_isVersionBelow(info.version, config?.app.minVersion ?? '1.0.0')) {
      setState(() => _updateRequired = true);
      return;
    }

    await ref.read(authProvider.notifier).init();
    final prefs = await SharedPreferences.getInstance();
    final onboarded = prefs.getBool(StorageKeys.onboarded) ?? false;
    if (!mounted) return;
    context.go(onboarded ? '/home' : '/onboarding');
  }

  bool _isVersionBelow(String current, String minimum) {
    List<int> parse(String value) =>
        value.split('.').map((part) => int.tryParse(part) ?? 0).toList();
    final currentParts = parse(current);
    final minimumParts = parse(minimum);
    for (var i = 0; i < 3; i++) {
      final currentPart = i < currentParts.length ? currentParts[i] : 0;
      final minimumPart = i < minimumParts.length ? minimumParts[i] : 0;
      if (currentPart != minimumPart) return currentPart < minimumPart;
    }
    return false;
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Container(
        decoration: const BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: [AppColors.gradientStart, AppColors.gradientEnd],
          ),
        ),
        child: Center(
          child: _maintenanceMessage != null
              ? Padding(
                  padding: const EdgeInsets.all(32),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      const Icon(Icons.build_circle_outlined,
                          size: 64, color: AppColors.connecting),
                      const SizedBox(height: 16),
                      Text(AppStrings.t('maintenance'),
                          style: const TextStyle(
                              fontSize: 20, fontWeight: FontWeight.bold)),
                      const SizedBox(height: 8),
                      Text(_maintenanceMessage!,
                          textAlign: TextAlign.center,
                          style: const TextStyle(color: Colors.white70)),
                    ],
                  ),
                )
              : _updateRequired
                  ? Padding(
                      padding: const EdgeInsets.all(32),
                      child: Text(AppStrings.t('update_required'),
                          style: const TextStyle(fontSize: 20, color: Colors.white)),
                    )
                  : Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const Icon(Icons.shield, size: 80, color: AppColors.primary)
                            .animate(onPlay: (controller) => controller.repeat())
                            .scale(duration: 1200.ms, curve: Curves.easeInOut),
                        const SizedBox(height: 24),
                        Text(AppStrings.t('app_name'),
                            style: const TextStyle(
                                fontSize: 28,
                                fontWeight: FontWeight.bold,
                                color: Colors.white)),
                        const SizedBox(height: 24),
                        const LoadingView(),
                      ],
                    ),
        ),
      ),
    );
  }
}
