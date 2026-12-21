import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../servers/presentation/widgets/country_flag.dart';
import '../../../servers/providers/server_provider.dart';

class SelectedServerCard extends ConsumerWidget {
  const SelectedServerCard({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final server = ref.watch(serverProvider).selectedServer;
    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 24),
      child: ListTile(
        onTap: () => context.push('/servers'),
        leading: server != null
            ? CountryFlag(server.countryCode, size: 28)
            : const Icon(Icons.dns_outlined),
        title: Text(server?.name ?? 'Select a server'),
        subtitle: Text(
          server != null
              ? '${server.country} • ${server.latencyMs != null ? '${server.latencyMs} ms' : 'ping —'}'
              : 'Tap to browse servers',
        ),
        trailing: const Icon(Icons.chevron_right),
      ),
    );
  }
}
