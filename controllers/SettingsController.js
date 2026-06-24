class SettingsController {
  constructor(settingsService) {
    this.settingsService = settingsService;
  }

  getAll = (req, res) => {
    res.json(this.settingsService.getAll());
  };

  update = (req, res) => {
    const settings = this.settingsService.update(req.body);
    res.json(settings);
  };
}

module.exports = SettingsController;
