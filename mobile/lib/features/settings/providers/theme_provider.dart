import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../../../core/constants/storage_keys.dart';

class ThemeModeNotifier extends StateNotifier<ThemeMode> {
  ThemeModeNotifier() : super(ThemeMode.dark);

  Future<void> init() async {
    final prefs = await SharedPreferences.getInstance();
    state = prefs.getBool(StorageKeys.themeMode) == false
        ? ThemeMode.light
        : ThemeMode.dark;
  }

  Future<void> setDark(bool dark) async {
    state = dark ? ThemeMode.dark : ThemeMode.light;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(StorageKeys.themeMode, dark);
  }
}

final themeProvider =
    StateNotifierProvider<ThemeModeNotifier, ThemeMode>((ref) =>
        ThemeModeNotifier()..init());
