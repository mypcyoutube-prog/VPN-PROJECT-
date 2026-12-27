import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/constants/app_strings.dart';
import '../../../core/constants/storage_keys.dart';
import '../../../core/theme/app_colors.dart';
import '../../ads/ad_service.dart' if (dart.library.html) '../../ads/ad_service_web.dart';
import '../../ads/consent_service.dart';
import '../../ads/presentation/widgets/banner_ad_widget.dart' if (dart.library.html) '../../ads/presentation/widgets/banner_ad_widget_web.dart';
import '../../auth/providers/auth_provider.dart';
import '../../config/providers/config_provider.dart';
import '../../premium/providers/premium_provider.dart';
import '../../servers/providers/server_provider.dart';
import '../../vpn/vpn_provider.dart';
import '../../vpn/vpn_status.dart';
import 'widgets/connect_button.dart';
import 'widgets/connection_timer.dart';
import 'widgets/selected_server_card.dart';
import 'widgets/speed_card.dart';

class HomeScreen extends ConsumerStatefulWidget {
  const HomeScreen({super.key});

  @override
  ConsumerState<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends ConsumerState<HomeScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _init());
  }

  Future<void> _init() async {
    final storage = ref.read(tokenStorageProvider);
    final token = await storage.read(StorageKeys.accessToken);
    if (token == null) {
      final loggedIn = await ref.read(authProvider.notifier).login();
      if (!loggedIn && mounted) {
        context.go('/splash');
        return;
      }
    }

    await ref.read(premiumProvider.notifier).init();
    await ref.read(serverProvider.notifier).fetchServers();

    final servers = ref.read(serverProvider).items;
    if (servers.isNotEmpty && ref.read(serverProvider).selectedServer == null) {
      ref.read(serverProvider.notifier).selectServer(servers.first);
    }

    final config = ref.read(configProvider).config;
    final platform = Theme.of(context).platform == TargetPlatform.iOS ? 'IOS' : 'ANDROID';
    final adsConfig = config?.adsFor(platform);
    final isPremium = ref.read(premiumProvider).isPremium;
    if (adsConfig != null) {
      await ref.read(adServiceProvider).initialize(adsConfig, isPremium: isPremium);
    }
    await ConsentService().requestConsentIfNeeded();
  }

  Future<void> _toggleConnection() async {
    final vpn = ref.read(vpnProvider.notifier);
    final status = ref.read(vpnProvider).status;
    if (status == VpnStatus.connected) {
      await vpn.disconnect();
      await ref.read(adServiceProvider).maybeShowInterstitial();
    } else if (status != VpnStatus.connecting) {
      await vpn.connect();
    }
  }

  @override
  Widget build(BuildContext context) {
    final vpn = ref.watch(vpnProvider);
    final isPremium = ref.watch(premiumProvider).isPremium;

    return Scaffold(
      appBar: AppBar(
        title: Text(AppStrings.t('app_name')),
        actions: [
          if (isPremium)
            const Padding(
              padding: EdgeInsets.only(right: 12),
              child: Icon(Icons.diamond, color: AppColors.primary),
            ),
          IconButton(
            icon: const Icon(Icons.settings),
            onPressed: () => context.push('/settings'),
          ),
        ],
      ),
      body: Container(
        decoration: const BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
            colors: [AppColors.gradientStart, AppColors.gradientEnd],
          ),
        ),
        child: SafeArea(
          child: SingleChildScrollView(
            padding: const EdgeInsets.symmetric(vertical: 16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.center,
              children: [
                const SelectedServerCard(),
                const SizedBox(height: 24),
                ConnectButton(status: vpn.status, onPressed: _toggleConnection),
                const SizedBox(height: 16),
                Text(
                  vpn.status == VpnStatus.connected
                      ? AppStrings.t('connected')
                      : vpn.status == VpnStatus.connecting
                          ? AppStrings.t('connecting')
                          : AppStrings.t('connect'),
                  style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w600),
                ),
                if (vpn.error != null) ...[
                  const SizedBox(height: 8),
                  Text(vpn.error!, style: const TextStyle(color: AppColors.error)),
                ],
                const SizedBox(height: 8),
                const ConnectionTimer(),
                const SizedBox(height: 16),
                const SpeedCard(),
                const SizedBox(height: 16),
                const BannerAdWidget(),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
