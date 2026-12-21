import 'package:flutter/material.dart';
import '../../../../core/utils/formatters.dart';

class CountryFlag extends StatelessWidget {
  const CountryFlag(this.countryCode, {super.key, this.size = 24});

  final String countryCode;
  final double size;

  @override
  Widget build(BuildContext context) {
    return Text(
      Formatters.countryFlag(countryCode),
      style: TextStyle(fontSize: size),
    );
  }
}
