import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../vpn/vpn_status.dart';

class ConnectButton extends StatelessWidget {
  const ConnectButton({
    super.key,
    required this.status,
    required this.onPressed,
  });

  final VpnStatus status;
  final VoidCallback onPressed;

  Color get _color => switch (status) {
        VpnStatus.connected => AppColors.connected,
        VpnStatus.connecting => AppColors.connecting,
        VpnStatus.error => AppColors.error,
        VpnStatus.disconnected => AppColors.disconnected,
      };

  @override
  Widget build(BuildContext context) {
    final button = AnimatedContainer(
      duration: const Duration(milliseconds: 300),
      width: 180,
      height: 180,
      decoration: BoxDecoration(
        shape: BoxShape.circle,
        color: _color.withOpacity(0.15),
        border: Border.all(color: _color, width: 3),
        boxShadow: [
          BoxShadow(color: _color.withOpacity(0.5), blurRadius: 30, spreadRadius: 4),
        ],
      ),
      child: IconButton(
        onPressed: onPressed,
        icon: Icon(
          status == VpnStatus.connected ? Icons.power_settings_new : Icons.power,
          size: 64,
          color: _color,
        ),
      ),
    );

    if (status == VpnStatus.connected) {
      return button
          .animate(onPlay: (controller) => controller.repeat())
          .shimmer(duration: 2000.ms, color: Colors.white24);
    }
    return button;
  }
}
