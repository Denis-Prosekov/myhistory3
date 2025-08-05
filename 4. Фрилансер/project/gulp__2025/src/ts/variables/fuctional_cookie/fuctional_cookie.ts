// class AuthService {
//   async register(username: string, password: string) {
//     const response = await fetch('http://127.0.0.1:5000/register', {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify({ username, password }),
//       credentials: 'include', // ⚡ Куки ставятся автоматически
//     });
//     return response.json();
//   }

//   async login(username: string, password: string, rememberMe: boolean) {
//     const response = await fetch('http://127.0.0.1:5000/login', {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json' },
//       credentials: 'include', // ⚡ Куки ставятся автоматически
//       body: JSON.stringify({ username, password, rememberMe }),
//     });
//     return response.json();
//   }

//   async logout() {
//     const response = await fetch('http://127.0.0.1:5000/logout', {
//       method: 'POST',
//       credentials: 'include',
//     });
//     return response.json();
//   }

//   async checkAuth() {
//     const response = await fetch('http://127.0.0.1:5000/check-login', {
//       method: 'GET',
//       credentials: 'include',
//     });
//     return response.json();
//   }
// }

// class UI {
//   private authService = new AuthService();

//   constructor() {
//     this.init();
//   }

//   private init() {
//     document
//       .getElementById('submit-login')
//       ?.addEventListener('click', (e) => this.handleLogin(e));
//     document
//       .getElementById('logout-btn')
//       ?.addEventListener('click', () => this.handleLogout());
//     document
//       .getElementById('register-form')
//       ?.addEventListener('submit', (e) => this.handleRegister(e));
//     this.updateUI();
//   }

//   private toggleLoading(show: boolean) {
//     const loadingSpinner = document.getElementById('loading-spinner')!;
//     loadingSpinner.style.display = show ? 'block' : 'none';
//   }

//   private async handleLogin(e: Event) {
//     e.preventDefault();
//     this.toggleLoading(true);

//     const username = (
//       document.getElementById('username-input') as HTMLInputElement
//     ).value.trim();
//     const password = (
//       document.getElementById('password-input') as HTMLInputElement
//     ).value.trim();
//     const rememberMe = (
//       document.getElementById('remember-me') as HTMLInputElement
//     ).checked;

//     // Сброс ошибок
//     document.getElementById('username-error')!.textContent = '';
//     document.getElementById('password-error')!.textContent = '';

//     if (!username || !password) {
//       if (!username) {
//         document.getElementById('username-error')!.textContent =
//           'Введите логин';
//       }
//       if (!password) {
//         document.getElementById('password-error')!.textContent =
//           'Введите пароль';
//       }
//       this.toggleLoading(false);
//       return;
//     }

//     const result = await this.authService.login(username, password, rememberMe);
//     this.toggleLoading(false);

//     if (result.success) {
//       this.updateUI(true, result.username);
//     } else {
//       alert(result.message || 'Ошибка входа');
//     }
//   }

//   private async handleRegister(e: Event) {
//     e.preventDefault();
//     this.toggleLoading(true);

//     const username = (
//       document.getElementById('register-username') as HTMLInputElement
//     ).value.trim();
//     const password = (
//       document.getElementById('register-password') as HTMLInputElement
//     ).value.trim();

//     // Сброс ошибок
//     document.getElementById('register-username-error')!.textContent = '';
//     document.getElementById('register-password-error')!.textContent = '';

//     if (!username || !password) {
//       if (!username) {
//         document.getElementById('register-username-error')!.textContent =
//           'Введите логин';
//       }
//       if (!password) {
//         document.getElementById('register-password-error')!.textContent =
//           'Введите пароль';
//       }
//       this.toggleLoading(false);
//       return;
//     }

//     const result = await this.authService.register(username, password);
//     this.toggleLoading(false);

//     if (result.success) {
//       alert(`Регистрация успешна! Добро пожаловать, ${result.username}`);
//       this.updateUI(true, result.username);
//     } else {
//       alert(result.message || 'Ошибка регистрации');
//     }
//   }

//   private async handleLogout() {
//     const result = await this.authService.logout();
//     if (result.success) {
//       this.updateUI(false);
//     } else {
//       alert('Ошибка выхода');
//     }
//   }

//   private async updateUI(loggedIn?: boolean, username?: string) {
//     if (loggedIn === undefined) {
//       const status = await this.authService.checkAuth();
//       loggedIn = status.isLoggedIn;
//       username = status.username;
//     }

//     const userInfo = document.getElementById('user-info')!;
//     const loginBtn = document.getElementById('login-btn')!;
//     const logoutBtn = document.getElementById('logout-btn')!;
//     const loginForm = document.getElementById('login-form')!;

//     if (loggedIn) {
//       userInfo.textContent = `Вы вошли как ${username}`;
//       loginBtn.style.display = 'none';
//       logoutBtn.style.display = 'block';
//       loginForm.style.display = 'none';
//     } else {
//       userInfo.textContent = 'Вы не авторизованы';
//       loginBtn.style.display = 'block';
//       logoutBtn.style.display = 'none';
//       loginForm.style.display = 'block';
//     }
//   }
// }

// document.addEventListener('DOMContentLoaded', () => {
//   new UI();
// });
