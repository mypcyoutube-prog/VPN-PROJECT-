import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:package_info_plus/package_info_plus.dart';
import 'package:share_plus/share_plus.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../../core/constants/app_strings.dart';
import '../../auth/providers/auth_provider.dart';
import '../../config/providers/config_provider.dart';
import '../providers/theme_provider.dart';

class SettingsScreen extends ConsumerWidget {
  const SettingsScreen({super.key});

  Future<void> _rateApp() async {
    final info = await PackageInfo.fromPlatform();
    final uri = Uri.parse(
        'https://play.google.com/store/apps/details?id=${info.packageName}');
    await launchUrl(uri, mode: LaunchMode.externalApplication);
  }

  Future<void> _shareApp() async {
    await Share.share('Try this VPN app: ${AppStrings.t('app_name')}');
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final config = ref.watch(configProvider).config;
    final bn = AppLocale.language == 'bn';

    return Scaffold(
      appBar: AppBar(title: Text(AppStrings.t('settings'))),
      body: ListView(
        children: [
          ListTile(
            leading: const Icon(Icons.language),
            title: const Text('Language / ভাষা'),
            trailing: DropdownButton<String>(
              value: AppLocale.language,
              items: const [
                DropdownMenuItem(value: 'en', child: Text('English')),
                DropdownMenuItem(value: 'bn', child: Text('বাংলা')),
              ],
              onChanged: (value) async {
                if (value == null) return;
                await AppLocale.instance.setLanguage(value);
              },
            ),
          ),
          SwitchListTile(
            secondary: const Icon(Icons.dark_mode_outlined),
            title: Text(bn ? 'ডার্ক থিম' : 'Dark theme'),
            value: ref.watch(themeProvider) == ThemeMode.dark,
            onChanged: (value) => ref.read(themeProvider.notifier).setDark(value),
          ),
          const Divider(),
          ListTile(
            leading: const Icon(Icons.privacy_tip_outlined),
            title: Text(bn ? 'গোপনীয়তা নীতি' : 'Privacy policy'),
            onTap: () => context.push('/privacy'),
          ),
          ListTile(
            leading: const Icon(Icons.description_outlined),
            title: Text(bn ? 'সেবার শর্তাবলী' : 'Terms of service'),
            onTap: () => context.push('/terms'),
          ),
          ListTile(
            leading: const Icon(Icons.info_outline),
            title: Text(bn ? 'অ্যাপ সম্পর্কে' : 'About'),
            onTap: () => context.push('/about'),
          ),
          ListTile(
            leading: const Icon(Icons.star_outline),
            title: Text(bn ? 'অ্যাপ রেটিং করুন' : 'Rate app'),
            onTap: _rateApp,
          ),
          ListTile(
            leading: const Icon(Icons.share_outlined),
            title: Text(bn ? 'অ্যাপ শেয়ার করুন' : 'Share app'),
            onTap: _shareApp,
          ),
          if (config?.app.privacyUrl != null)
            ListTile(
              leading: const Icon(Icons.open_in_browser),
              title: const Text('Full privacy policy'),
              onTap: () => launchUrl(Uri.parse(config!.app.privacyUrl!),
                  mode: LaunchMode.externalApplication),
            ),
          const Divider(),
          ListTile(
            leading: const Icon(Icons.logout, color: Colors.red),
            title: const Text('Log out', style: TextStyle(color: Colors.red)),
            onTap: () async {
              await ref.read(authProvider.notifier).logout();
              if (context.mounted) context.go('/splash');
            },
          ),
        ],
      ),
    );
  }
}
