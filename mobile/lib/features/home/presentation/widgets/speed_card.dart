import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/utils/formatters.dart';
import '../../../vpn/vpn_provider.dart';

class SpeedCard extends ConsumerWidget {
  const SpeedCard({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final state = ref.watch(vpnProvider);
    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 24),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceAround,
          children: [
            _SpeedItem(
              icon: Icons.arrow_downward,
              label: 'Download',
              value: '${Formatters.bytes(state.downloadSpeed)}/s',
            ),
            _SpeedItem(
              icon: Icons.arrow_upward,
              label: 'Upload',
              value: '${Formatters.bytes(state.uploadSpeed)}/s',
            ),
          ],
        ),
      ),
    );
  }
}

class _SpeedItem extends StatelessWidget {
  const _SpeedItem({required this.icon, required this.label, required this.value});

  final IconData icon;
  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Icon(icon, color: Colors.white70),
        const SizedBox(height: 4),
        Text(label, style: const TextStyle(fontSize: 12, color: Colors.white54)),
        const SizedBox(height: 4),
        Text(value, style: const TextStyle(fontWeight: FontWeight.w600)),
      ],
    );
  }
}
