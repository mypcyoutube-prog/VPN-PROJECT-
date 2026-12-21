import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/utils/formatters.dart';
import '../../../vpn/vpn_provider.dart';

class ConnectionTimer extends ConsumerWidget {
  const ConnectionTimer({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final state = ref.watch(vpnProvider);
    return Text(
      Formatters.duration(state.connectedSeconds),
      style: const TextStyle(
        fontSize: 28,
        fontWeight: FontWeight.w600,
        fontFeatures: [FontFeature.tabularFigures()],
      ),
    );
  }
}
