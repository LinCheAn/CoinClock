CoinClock Native 1.2 · Apple Silicon · macOS 14+ · Google Chrome
將 App 放在應用程式後開啟。在 Chrome 的 chrome://extensions 開啟開發人員模式並載入未封裝項目。以 Command Shift G 選擇 ~/Library/Application Support/CoinClockChrome/Extension 。請在同一 Chrome 設定檔登入蝦皮，確認帳號，執行 Chrome 唯讀測試。使用多個設定檔時請確認 Chrome 開啟連結時選到正確設定檔。
程式開啟時會將附帶的擴充功能複製到上方目錄，並註冊 ~/Library/Application Support/Google/Chrome/NativeMessagingHosts/local.coinclock.bridge.json。擴充功能更新後在 Chrome 重新載入。移除時先停用排程、退出、移除 Chrome 擴充功能，再移除上述專用檔案及 CoinClockChrome 目錄與 App。
需保持 App 執行。每 30 秒及喚醒時檢查。自動與立即簽到會計入今日次數。驗證、登入失效或失敗時請手動處理，當日不自動重試。自動操作可能造成帳號限制。頁面顯示已簽到不能保證蝦幣入帳。
建置需 Swift、Python 3。執行 bash build.sh。本機簽名，未公證。測試使用 "CoinClock Native.app/Contents/MacOS/CoinClock" --test 及 node test.cjs。
2026-12-22 16:45 實站唯讀測試收到頁面顯示已簽到，Chrome 顯示明天再回來簽到。點擊僅以模擬網頁驗證，未測試重開機與隔日入帳。
