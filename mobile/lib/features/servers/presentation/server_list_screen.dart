import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shimmer/shimmer.dart';
import '../../../core/theme/app_colors.dart';
import '../../ads/ad_service.dart' if (dart.library.html) '../../ads/ad_service_web.dart';
import '../../premium/providers/premium_provider.dart';
import '../data/server_model.dart';
import '../providers/server_provider.dart';
import 'widgets/server_tile.dart';

class ServerListScreen extends ConsumerStatefulWidget {
  const ServerListScreen({super.key});

  @override
  ConsumerState<ServerListScreen> createState() => _ServerListScreenState();
}

class _ServerListScreenState extends ConsumerState<ServerListScreen> {
  final _searchController = TextEditingController();
  String _search = '';

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      ref.read(serverProvider.notifier).fetchServers();
    });
  }

  Future<void> _onServerTap(ServerModel server) async {
    final premium = ref.read(premiumProvider);
    if (server.isPremium && !premium.isPremium) {
      // Free users can unlock a premium server temporarily with a rewarded ad.
      final rewarded = await ref
          .read(adServiceProvider)
          .showRewarded(() => ref.read(premiumProvider.notifier).grantTemporaryPremium(60));
      if (!rewarded && mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Premium servers need a plan or a rewarded ad')),
        );
      }
      return;
    }
    ref.read(serverProvider.notifier).selectServer(server);
    if (mounted) Navigator.of(context).pop();
  }

  @override
  Widget build(BuildContext context) {
    final state = ref.watch(serverProvider);
    final premium = ref.watch(premiumProvider);

    final freeServers =
        state.items.where((server) => !server.isPremium).toList();
    final premiumServers =
        state.items.where((server) => server.isPremium).toList();

    return DefaultTabController(
      length: 2,
      child: Scaffold(
        appBar: AppBar(title: const Text('Servers'), bottom: const TabBar(tabs: [
          Tab(text: 'Free'),
          Tab(text: 'Premium'),
        ])),
        body: Column(
          children: [
            Padding(
              padding: const EdgeInsets.all(16),
              child: TextField(
                controller: _searchController,
                decoration: const InputDecoration(
                  hintText: 'Search servers',
                  prefixIcon: Icon(Icons.search),
                ),
                onSubmitted: (value) {
                  setState(() => _search = value);
                  ref.read(serverProvider.notifier).fetchServers(search: value);
                },
              ),
            ),
            Expanded(
              child: TabBarView(
                children: [
                  _ServerList(
                    servers: freeServers,
                    loading: state.loading,
                    error: state.error,
                    onRefresh: () =>
                        ref.read(serverProvider.notifier).fetchServers(search: _search),
                    onTap: _onServerTap,
                    isPremium: premium.isPremium,
                  ),
                  _ServerList(
                    servers: premiumServers,
                    loading: state.loading,
                    error: state.error,
                    onRefresh: () =>
                        ref.read(serverProvider.notifier).fetchServers(search: _search),
                    onTap: _onServerTap,
                    isPremium: premium.isPremium,
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _ServerList extends StatelessWidget {
  const _ServerList({
    required this.servers,
    required this.loading,
    required this.error,
    required this.onRefresh,
    required this.onTap,
    required this.isPremium,
  });

  final List<ServerModel> servers;
  final bool loading;
  final String? error;
  final Future<void> Function() onRefresh;
  final void Function(ServerModel) onTap;
  final bool isPremium;

  @override
  Widget build(BuildContext context) {
    if (loading) {
      return ListView.builder(
        itemCount: 6,
        itemBuilder: (context, index) => Shimmer.fromColors(
          baseColor: AppColors.surfaceLight,
          highlightColor: AppColors.surface,
          child: const Card(
            margin: EdgeInsets.symmetric(horizontal: 16, vertical: 6),
            child: ListTile(
              leading: CircleAvatar(),
              title: Text(' '),
              subtitle: Text(' '),
            ),
          ),
        ),
      );
    }

    if (error != null) {
      return Center(child: Text(error!));
    }

    if (servers.isEmpty) {
      return const Center(child: Text('No servers found'));
    }

    return RefreshIndicator(
      onRefresh: onRefresh,
      child: ListView.builder(
        itemCount: servers.length,
        itemBuilder: (context, index) {
          final server = servers[index];
          return ServerTile(
            server: server,
            locked: server.isPremium && !isPremium,
            onTap: () => onTap(server),
          );
        },
      ),
    );
  }
}
