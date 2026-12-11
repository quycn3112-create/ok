import 'dart:io';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:sqflite_common_ffi/sqflite_ffi.dart';
import 'providers/app_provider.dart';
import 'screens/home_shell.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  if (Platform.isWindows || Platform.isLinux || Platform.isMacOS) {
    sqfliteFfiInit();
    databaseFactory = databaseFactoryFfi;
  }

  final appProvider = AppProvider();
  await appProvider.initialize();

  runApp(
    ChangeNotifierProvider.value(
      value: appProvider,
      child: const OnLuyenChinhTriApp(),
    ),
  );
}

class OnLuyenChinhTriApp extends StatelessWidget {
  const OnLuyenChinhTriApp({super.key});

  @override
  Widget build(BuildContext context) {
    const armyGreen = Color(0xFF1B3B2B);
    const armyDark = Color(0xFF132A1E);
    const goldAccent = Color(0xFFD9B44A);
    const canvasBg = Color(0xFFF5F6F3);

    return MaterialApp(
      title: 'ÔN LUYỆN HỌC TẬP CHÍNH TRỊ',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        scaffoldBackgroundColor: canvasBg,
        colorScheme: ColorScheme.fromSeed(
          seedColor: armyGreen,
          primary: armyGreen,
          secondary: goldAccent,
          surface: Colors.white,
        ),
        appBarTheme: const AppBarTheme(
          backgroundColor: armyDark,
          foregroundColor: Colors.white,
          elevation: 0,
        ),
      ),
      home: const HomeShell(),
    );
  }
}
