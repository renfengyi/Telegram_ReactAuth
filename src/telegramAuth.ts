// Telegram 认证工具函数

export interface TelegramAuthData {
	id: number;
	first_name: string;
	last_name?: string;
	username?: string;
	photo_url?: string;
	auth_date: number;
	hash: string;
}

export interface TelegramLoginConfig {
	botUsername: string;
	botId: string;
	origin: string;
	returnTo: string;
	requestAccess?: 'write' | 'read';
}

export class TelegramAuth {
	private config: TelegramLoginConfig;

	constructor(config: TelegramLoginConfig) {
		this.config = config;
	}

	public async login(): Promise<TelegramAuthData> {
		return new Promise((resolve, reject) => {
			try {
				this.openPopupLogin(resolve, reject);
			} catch (error) {
				reject(error instanceof Error ? error : new Error(String(error)));
			}
		});
	}

	private buildOAuthUrl(): string {
		const url = new URL('https://oauth.telegram.org/auth');
		url.searchParams.set('bot_id', this.config.botId);
		
		// Telegram 本地开发只允许 http://127.0.0.1 作为 origin（无端口）
		const host = (typeof window !== 'undefined') ? window.location.hostname : '';
		const originForTelegram = host === '127.0.0.1' ? 'http://127.0.0.1' : this.config.origin;
		url.searchParams.set('origin', originForTelegram);
		
		const callbackUrl = new URL('/telegram-auth-callback.html', this.config.origin).toString();
		url.searchParams.set('return_to', callbackUrl);
		url.searchParams.set('request_access', this.config.requestAccess || 'write');
		
		return url.toString();
	}

	private openPopupLogin(resolve: (data: TelegramAuthData) => void, reject: (error: Error) => void) {
		const oauthUrl = this.buildOAuthUrl();
		const popup = window.open(
			oauthUrl,
			'telegram_oauth',
			'width=520,height=620,menubar=no,location=no,resizable=yes,scrollbars=yes,status=no'
		);

		if (!popup) {
			reject(new Error('请允许弹出窗口以继续登录'));
			return;
		}

		let received = false;
		const expectedOrigin = new URL(this.config.origin).origin;

		const onMessage = (event: MessageEvent) => {
			try {
				// 处理来自 Telegram OAuth 的消息
				if (event.origin === 'https://oauth.telegram.org') {
					const payload = event.data;
					
					// 处理字符串格式的消息
					if (typeof payload === 'string') {
						try {
							const parsed = JSON.parse(payload);
							if (parsed && parsed.event === 'auth_result' && parsed.result) {
								received = true;
								window.removeEventListener('message', onMessage);
								try { popup.close(); } catch {}
								resolve(parsed.result as TelegramAuthData);
								return;
							}
						} catch (e) {
							// 忽略解析失败的消息
						}
					}
					
					// 处理对象格式的消息
					if (payload && typeof payload === 'object') {
						if (payload.event === 'auth_result' && payload.result) {
							received = true;
							window.removeEventListener('message', onMessage);
							try { popup.close(); } catch {}
							resolve(payload.result as TelegramAuthData);
							return;
						}
					}
					
					return;
				}
				
				// 兼容原有的回调页面消息
				if (event.origin !== expectedOrigin) {
					return;
				}
				const payload = event.data;
				if (payload && payload.type === 'telegram_auth_success') {
					received = true;
					window.removeEventListener('message', onMessage);
					try { popup.close(); } catch {}
					resolve(payload.auth_data as TelegramAuthData);
				}
			} catch (err) {
				window.removeEventListener('message', onMessage);
				reject(err instanceof Error ? err : new Error(String(err)));
			}
		};
		
		window.addEventListener('message', onMessage);

		const checkClosed = setInterval(() => {
			if (popup.closed) {
				clearInterval(checkClosed);
				window.removeEventListener('message', onMessage);
				if (!received) {
					// 检查 localStorage 兜底
					try {
						const stored = localStorage.getItem('telegram_auth_result');
						if (stored) {
							const payload = JSON.parse(stored);
							localStorage.removeItem('telegram_auth_result');
							resolve(payload.auth_data as TelegramAuthData);
							return;
						}
					} catch {}
					reject(new Error('登录被取消'));
				}
			}
		}, 500);
	}
} 