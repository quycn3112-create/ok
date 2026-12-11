import 'package:flutter/foundation.dart';
import '../database/database_helper.dart';
import '../models/models.dart';

class AppProvider extends ChangeNotifier {
  List<CategoryModel> categories = [];
  UserProfileModel? activeUser;
  bool isAdminMode = false;
  bool isInitialized = false;

  Future<void> initialize() async {
    await refresh();
    isInitialized = true;
    notifyListeners();
  }

  Future<void> refresh() async {
    categories = await DatabaseHelper.instance.getCategories();
    activeUser = await DatabaseHelper.instance.getActiveUser();
    notifyListeners();
  }

  Future<bool> loginAdmin(String password) async {
    final ok = await DatabaseHelper.instance.verifyAdminPassword(password);
    if (ok) {
      isAdminMode = true;
      notifyListeners();
    }
    return ok;
  }

  void logoutAdmin() {
    isAdminMode = false;
    notifyListeners();
  }
}
