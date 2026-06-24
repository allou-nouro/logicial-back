class SettingsService {
  constructor(settingsRepo) {
    this.settingsRepo = settingsRepo;
  }

  getAll() {
    return this.settingsRepo.getAll();
  }

  update(data) {
    this.settingsRepo.updateMany(data);
    return this.settingsRepo.getAll();
  }
}

module.exports = SettingsService;
