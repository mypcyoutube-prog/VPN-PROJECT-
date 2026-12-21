import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../../../core/constants/app_strings.dart';
import '../../../core/constants/storage_keys.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/widgets/primary_button.dart';

class OnboardingScreen extends StatefulWidget {
  const OnboardingScreen({super.key});

  @override
  State<OnboardingScreen> createState() => _OnboardingScreenState();
}

class _OnboardingScreenState extends State<OnboardingScreen> {
  final _controller = PageController();
  int _index = 0;

  List<Map<String, dynamic>> get _slides => [
        {
          'icon': Icons.shield_outlined,
          'title': AppLocale.language == 'bn' ? 'নিরাপদ VPN' : 'Secure VPN',
          'body': AppLocale.language == 'bn'
              ? 'এক টাপে দ্রুত ও নিরাপদ কানেকশন।'
              : 'Fast and secure connections in one tap.',
        },
        {
          'icon': Icons.public_outlined,
          'title': AppLocale.language == 'bn' ? 'অনেক দেশ' : 'Many countries',
          'body': AppLocale.language == 'bn'
              ? 'ফ্রি ও প্রিমিয়াম সারভার থেকে বেছে নিন।'
              : 'Pick from free and premium servers worldwide.',
        },
        {
          'icon': Icons.diamond_outlined,
          'title': AppLocale.language == 'bn' ? 'প্রিমিয়াম' : 'Go Premium',
          'body': AppLocale.language == 'bn'
              ? 'বিজ্ঞাপন মুক্ত, বেশি গতি।'
              : 'No ads and faster servers with Premium.',
        },
      ];

  Future<void> _finish() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(StorageKeys.onboarded, true);
    if (mounted) context.go('/home');
  }

  @override
  Widget build(BuildContext context) {
    final slides = _slides;
    return Scaffold(
      body: SafeArea(
        child: Column(
          children: [
            Expanded(
              child: PageView.builder(
                controller: _controller,
                itemCount: slides.length,
                onPageChanged: (index) => setState(() => _index = index),
                itemBuilder: (context, index) {
                  final slide = slides[index];
                  return Padding(
                    padding: const EdgeInsets.all(32),
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(slide['icon'] as IconData,
                            size: 96, color: AppColors.primary),
                        const SizedBox(height: 24),
                        Text(slide['title'] as String,
                            style: const TextStyle(
                                fontSize: 24, fontWeight: FontWeight.bold)),
                        const SizedBox(height: 12),
                        Text(slide['body'] as String,
                            textAlign: TextAlign.center,
                            style: const TextStyle(color: Colors.white70)),
                      ],
                    ),
                  );
                },
              ),
            ),
            Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: List.generate(
                slides.length,
                (index) => AnimatedContainer(
                  duration: const Duration(milliseconds: 200),
                  margin: const EdgeInsets.all(4),
                  width: _index == index ? 24 : 8,
                  height: 8,
                  decoration: BoxDecoration(
                    color: _index == index
                        ? AppColors.primary
                        : AppColors.disconnected,
                    borderRadius: BorderRadius.circular(4),
                  ),
                ),
              ),
            ),
            const SizedBox(height: 24),
            Padding(
              padding: const EdgeInsets.fromLTRB(24, 0, 24, 24),
              child: Row(
                children: [
                  if (_index < slides.length - 1)
                    TextButton(
                      onPressed: _finish,
                      child: Text(AppLocale.language == 'bn' ? 'এড়িয়ে যান' : 'Skip'),
                    )
                  else
                    const SizedBox(width: 64),
                  const Spacer(),
                  Expanded(
                    child: PrimaryButton(
                      label: _index == slides.length - 1
                          ? (AppLocale.language == 'bn' ? 'শুরু করুন' : 'Get started')
                          : (AppLocale.language == 'bn' ? 'পরবর্তী' : 'Next'),
                      onPressed: () {
                        if (_index == slides.length - 1) {
                          _finish();
                        } else {
                          _controller.nextPage(
                            duration: const Duration(milliseconds: 300),
                            curve: Curves.easeInOut,
                          );
                        }
                      },
                    ),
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
