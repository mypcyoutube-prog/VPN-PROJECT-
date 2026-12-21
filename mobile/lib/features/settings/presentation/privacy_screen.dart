import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../config/providers/config_provider.dart';

// Play Store VPN policy: we never log browsing activity or user IP addresses.
class PrivacyScreen extends ConsumerWidget {
  const PrivacyScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final privacyUrl = ref.watch(configProvider).config?.app.privacyUrl;
    return Scaffold(
      appBar: AppBar(title: const Text('Privacy Policy')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: const [
          Text(
            'This app does not collect, log or share your browsing activity, '
            'websites you visit, or your IP address.\n\n'
            'We only store minimal connection metadata (server, connect and '
            'disconnect time) to keep the service reliable.\n\n'
            'VPN credentials are stored in encrypted secure storage on your '
            'device and are never written to logs.\n\n'
            'Free users may see ads provided by Google AdMob, subject to '
            'Google\'s privacy policy.',
            style: TextStyle(height: 1.6),
          ),
        ],
      ),
      floatingActionButton: privacyUrl != null
          ? FloatingActionButton.extended(
              onPressed: () => launchUrl(Uri.parse(privacyUrl),
                  mode: LaunchMode.externalApplication),
              icon: const Icon(Icons.open_in_browser),
              label: const Text('Full policy'),
            )
          : null,
    );
  }
}
