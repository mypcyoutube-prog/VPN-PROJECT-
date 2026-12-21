import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../config/providers/config_provider.dart';

class TermsScreen extends ConsumerWidget {
  const TermsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final termsUrl = ref.watch(configProvider).config?.app.termsUrl;
    return Scaffold(
      appBar: AppBar(title: const Text('Terms of Service')),
      body: const ListView(
        padding: EdgeInsets.all(16),
        children: [
          Text(
            'By using this app you agree to use it only for lawful purposes.\n\n'
            'Free servers are provided by third parties (VPN Gate) and may be '
            'unreliable. Premium features are billed through the app store and '
            'renew according to the selected plan.\n\n'
            'The service is provided "as is" without guarantees of '
            'uninterrupted availability.',
            style: TextStyle(height: 1.6),
          ),
        ],
      ),
      floatingActionButton: termsUrl != null
          ? FloatingActionButton.extended(
              onPressed: () => launchUrl(Uri.parse(termsUrl),
                  mode: LaunchMode.externalApplication),
              icon: const Icon(Icons.open_in_browser),
              label: const Text('Full terms'),
            )
          : null,
    );
  }
}
