class Formatters {
  static String duration(int totalSeconds) {
    final hours = totalSeconds ~/ 3600;
    final minutes = (totalSeconds % 3600) ~/ 60;
    final seconds = totalSeconds % 60;
    return '${hours.toString().padLeft(2, '0')}:${minutes.toString().padLeft(2, '0')}:${seconds.toString().padLeft(2, '0')}';
  }

  static String bytes(int count) {
    if (count < 1024) return '$count B';
    if (count < 1024 * 1024) return '${(count / 1024).toStringAsFixed(1)} KB';
    return '${(count / (1024 * 1024)).toStringAsFixed(1)} MB';
  }

  static String countryFlag(String countryCode) {
    if (countryCode.length != 2) return '🌐';
    return String.fromCharCodes(countryCode.codeUnits.map((c) => 0x1F1E6 + c - 65));
  }
}
