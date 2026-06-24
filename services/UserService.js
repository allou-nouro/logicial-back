class UserService {
  constructor(userRepo) {
    this.userRepo = userRepo;
  }

  getAll() {
    return this.userRepo.findAll();
  }

  authenticate(username, password) {
    const user = this.userRepo.findByUsername(username);
    if (!user || user.password !== password) return null;
    return user;
  }

  getById(id) {
    return this.userRepo.findById(id);
  }

  create(data) {
    return this.userRepo.create(data);
  }

  update(id, data) {
    return this.userRepo.update(id, data);
  }

  delete(id) {
    this.userRepo.delete(id);
  }

  changePassword(username, newPassword) {
    const user = this.userRepo.findByUsername(username);
    if (!user) return null;
    return this.userRepo.update(user.id, { password: newPassword });
  }
}

module.exports = UserService;
