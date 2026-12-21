import 'package:flutter/material.dart';
import '../../../../core/theme/app_colors.dart';
import '../../data/server_model.dart';
import 'country_flag.dart';

class ServerTile extends StatelessWidget {
  const ServerTile({
    super.key,
    required this.server,
    required this.onTap,
    this.locked = false,
  });

  final ServerModel server;
  final VoidCallback onTap;
  final bool locked;

  Color get _latencyColor {
    final latency = server.latencyMs;
    if (latency == null) return AppColors.disconnected;
    if (latency < 120) return AppColors.connected;
    if (latency < 250) return AppColors.connecting;
    return AppColors.error;
  }

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
      child: ListTile(
        onTap: onTap,
        leading: CountryFlag(server.countryCode, size: 28),
        title: Row(
          children: [
            Expanded(child: Text(server.name, overflow: TextOverflow.ellipsis)),
            if (server.isPremium)
              const Icon(Icons.lock, size: 16, color: AppColors.primary),
          ],
        ),
        subtitle: Text('${server.country} • ${server.protocol}'),
        trailing: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(Icons.signal_cellular_alt, size: 18, color: _latencyColor),
            const SizedBox(width: 4),
            Text(
              server.latencyMs != null ? '${server.latencyMs} ms' : '—',
              style: const TextStyle(fontSize: 12),
            ),
          ],
        ),
      ),
    );
  }
}
